-- Jalankan HANYA jika supabase.sql versi lama sudah pernah dijalankan.
-- Membuat nama tampilan terisi dari akun Google/Facebook/dll.
create or replace function public.buat_profil() returns trigger language plpgsql security definer set search_path = '' as $$
declare u text := lower(coalesce(new.raw_user_meta_data->>'username', ''));
begin
  if u !~ '^[a-z0-9_]{3,20}$' or exists (select 1 from public.profiles where username = u) then
    u := 'pemain_' || substr(replace(new.id::text, '-', ''), 1, 12);
  end if;
  insert into public.profiles (id, username, nama) values (new.id, u, left(coalesce(new.raw_user_meta_data->>'nama', new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', u), 40));
  return new;
end $$;
