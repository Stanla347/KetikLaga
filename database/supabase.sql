-- KetikLaga: skema Supabase. Tempel seluruh isi berkas ini di SQL Editor lalu klik Run (cukup sekali).
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (username ~ '^[a-z0-9_]{3,20}$'),
  nama text not null default '' check (char_length(nama) <= 40),
  bio text not null default '' check (char_length(bio) <= 160),
  kota text not null default '' check (char_length(kota) <= 40),
  karakter jsonb check (karakter is null or pg_column_size(karakter) < 600),
  xp integer not null default 0 check (xp >= 0),
  klaim boolean not null default false,
  terakhir_kirim timestamptz,
  dibuat timestamptz not null default now()
);
create table public.progres (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null check (pg_column_size(data) < 60000),
  diubah timestamptz not null default now()
);
create table public.skor (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  kategori text not null check (kategori in ('level','tes30','tes60','tes120')),
  kpm integer not null check (kpm between 1 and 220),
  akurasi integer not null check (akurasi between 0 and 100),
  level integer not null default 0 check (level between 0 and 10),
  dibuat timestamptz not null default now()
);
create index skor_kategori on public.skor (kategori, user_id, level desc, kpm desc);

-- Hak akses: pengunjung hanya boleh membaca yang publik; XP dan skor hanya diubah lewat fungsi.
alter table public.profiles enable row level security;
alter table public.progres enable row level security;
alter table public.skor enable row level security;
revoke all on public.profiles, public.progres, public.skor from anon, authenticated;
grant select on public.profiles, public.skor to anon, authenticated;
grant update (username, nama, bio, kota, karakter) on public.profiles to authenticated;
grant select, insert, update on public.progres to authenticated;
create policy "profil terbaca" on public.profiles for select using (true);
create policy "ubah profil sendiri" on public.profiles for update to authenticated using (id = auth.uid()) with check (id = auth.uid());
create policy "skor terbaca" on public.skor for select using (true);
create policy "progres sendiri" on public.progres for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Profil dibuat otomatis saat pengguna mendaftar.
create function public.buat_profil() returns trigger language plpgsql security definer set search_path = '' as $$
declare u text := lower(coalesce(new.raw_user_meta_data->>'username', ''));
begin
  if u !~ '^[a-z0-9_]{3,20}$' or exists (select 1 from public.profiles where username = u) then
    u := 'pemain_' || substr(replace(new.id::text, '-', ''), 1, 12);
  end if;
  insert into public.profiles (id, username, nama) values (new.id, u, left(coalesce(new.raw_user_meta_data->>'nama', new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', u), 40));
  return new;
end $$;
create trigger saat_daftar after insert on auth.users for each row execute function public.buat_profil();

-- Catat hasil duel: XP dibatasi dan ada jeda minimal antar kiriman.
create function public.kirim_skor(p_kategori text, p_kpm int, p_akurasi int, p_level int, p_xp int) returns int
language plpgsql security definer set search_path = '' as $$
declare saya uuid := auth.uid(); hasil int;
begin
  if saya is null then raise exception 'Harus masuk'; end if;
  update public.profiles set xp = xp + least(greatest(p_xp, 0), 600), terakhir_kirim = now()
   where id = saya and (terakhir_kirim is null or terakhir_kirim < now() - interval '3 seconds') returning xp into hasil;
  if hasil is null then raise exception 'Terlalu cepat mengirim skor'; end if;
  if p_kategori <> 'latihan' then
    insert into public.skor (user_id, kategori, kpm, akurasi, level) values (saya, p_kategori, p_kpm, p_akurasi, p_level);
  end if;
  return hasil;
end $$;

-- XP yang dikumpulkan sebagai tamu, hanya bisa diklaim satu kali.
create function public.klaim_xp_tamu(p_xp int) returns int language plpgsql security definer set search_path = '' as $$
declare hasil int;
begin
  update public.profiles set xp = xp + least(greatest(p_xp, 0), 3000), klaim = true where id = auth.uid() and not klaim returning xp into hasil;
  if hasil is null then select xp into hasil from public.profiles where id = auth.uid(); end if;
  return hasil;
end $$;

create function public.hapus_akun() returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Harus masuk'; end if;
  delete from auth.users where id = auth.uid();
end $$;

revoke execute on function public.buat_profil(), public.kirim_skor(text,int,int,int,int), public.klaim_xp_tamu(int), public.hapus_akun() from public, anon;
grant execute on function public.kirim_skor(text,int,int,int,int), public.klaim_xp_tamu(int), public.hapus_akun() to authenticated;

-- Rekor terbaik tiap pemain per kategori.
create view public.peringkat with (security_invoker = true) as
  select distinct on (s.user_id, s.kategori) s.user_id, s.kategori, s.level, s.kpm, s.akurasi, s.dibuat,
         p.username, p.nama, p.bio, p.kota, p.karakter, p.xp
  from public.skor s join public.profiles p on p.id = s.user_id
  order by s.user_id, s.kategori, s.level desc, s.kpm desc, s.akurasi desc;
revoke all on public.peringkat from anon, authenticated;
grant select on public.peringkat to anon, authenticated;
