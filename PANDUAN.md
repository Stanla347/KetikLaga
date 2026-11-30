# Panduan KetikLaga

Urutan yang disarankan: **1. Unggah → 2. Akun online → 3. Domain → 4. SEO → 5. Monetisasi.**
Aturan layanan pihak ketiga di bawah dicek pada 30 November 2026 dan bisa berubah.

## 1. Memperbarui situs di GitHub Pages
**Jika `config.js` di repositori sudah kamu isi, jangan unggah `config.js` dari zip.** Cukup tambahkan baris `loginSosial: ["google"],` ke berkasmu (tanpa baris itu pun tombol Google tetap tampil).

1. Ekstrak `ketiklaga-v3.zip`.
2. Buka repositori `KetikLagaa` → **Add file → Upload files**.
3. Seret **isi** folder `ketiklaga` (termasuk folder `assets`, `belajar`, `vendor`, `database`, `alat`), lalu **Commit changes**.
4. Tunggu beberapa menit, buka situs, tekan `Ctrl+F5`.

Jika `.nojekyll` tidak ikut terunggah, situs tetap berjalan.

## 2. Mengaktifkan akun & peringkat online (Supabase)
Sebelum langkah ini situs berjalan dalam **mode lokal**: akun dan peringkat hanya ada di browser masing-masing.

1. Daftar di https://supabase.com → **New project** (pilih region Singapore).
2. Menu **SQL Editor** → tempel seluruh isi `database/supabase.sql` → **Run**.
3. **Authentication → URL Configuration**
   - Site URL: `https://stanla347.github.io/KetikLagaa/`
   - Redirect URLs: tambahkan `https://stanla347.github.io/KetikLagaa/akun.html`
4. Email konfirmasi, pilih salah satu:
   - **Cara cepat:** di pengaturan **Authentication → Sign In / Providers → Email**, matikan **Confirm email**. Pendaftaran langsung jalan, tetapi email tidak diverifikasi.
   - **Cara disarankan untuk publik:** pasang SMTP sendiri di **Authentication → Emails → SMTP Settings** (misalnya Brevo, Resend, atau Amazon SES; biasanya perlu domain sendiri).
   - Penting: email bawaan Supabase hanya terkirim ke anggota tim proyek dan sangat dibatasi (2 per jam). **Reset kata sandi juga membutuhkan SMTP sendiri.**
5. **Project Settings → API Keys**: salin *Project URL* dan kunci **publishable** (atau **anon**).
6. Isi `config.js`:
   ```js
   supabaseUrl: "https://xxxx.supabase.co",
   supabaseKey: "sb_publishable_xxxx",
   ```
   Kunci ini memang boleh terlihat publik. **Jangan pernah** memasukkan kunci `service_role`/`secret`.
7. Unggah `config.js`, lalu uji: daftar dua akun dari dua perangkat dan cek halaman Peringkat.

Akun yang dibuat saat mode lokal **tidak** ikut pindah; pemain perlu mendaftar ulang.

**Perlu diketahui**
- Proyek paket gratis bisa **dijeda** bila sepi sekitar 7 hari. Pulihkan dari dashboard, atau pakai paket berbayar bila situs sudah ramai.
- Skor dikirim dari browser, jadi pemain yang paham teknis masih bisa memalsukannya. Database membatasi KPM maksimal 220, XP maksimal 600 per kiriman, dan jeda 3 detik. Hapus rekor mencurigakan lewat **Table Editor → skor**.
- Moderasi nama atau bio tidak pantas lewat **Table Editor → profiles**.

## 2b. Tombol "Lanjutkan dengan Google"
Butuh bagian 2 (Supabase) sudah selesai. Jika `supabase.sql` versi lama sudah pernah dijalankan, jalankan juga `database/perbarui-login-google.sql`.

1. Di Supabase: **Authentication → Providers → Google**, salin **Callback URL** (bentuknya `https://xxxx.supabase.co/auth/v1/callback`).
2. Buka https://console.cloud.google.com → buat proyek → menu **Google Auth Platform**.
   - **Branding:** nama aplikasi KetikLaga, email dukungan, tautan beranda dan Kebijakan Privasi.
   - **Audience:** pilih **External**. Saat statusnya masih *Testing*, hanya akun uji yang bisa masuk; publikasikan aplikasi agar semua orang bisa.
   - **Data Access:** cukup `openid`, `userinfo.email`, `userinfo.profile`.
3. **Clients → Create client → Web application**
   - Authorized JavaScript origins: `https://stanla347.github.io` (tanpa `/KetikLagaa/`)
   - Authorized redirect URIs: Callback URL dari langkah 1
4. Salin **Client ID** dan **Client Secret** ke Supabase (halaman Google tadi), aktifkan, simpan. Client Secret hanya disimpan di Supabase, **jangan** di `config.js`.
5. Pastikan Redirect URLs di Supabase memuat `https://stanla347.github.io/KetikLagaa/akun.html`.
6. Buka halaman Masuk dan coba tombolnya.

**Logo Google (opsional):** pedoman merek Google meminta tombol masuk memakai logo resminya. Unduh dari https://developers.google.com/identity/branding-guidelines, simpan sebagai `assets/google.png`, lalu isi `ikonSosial: { google: "assets/google.png" }`.

**Penyedia lain:** tambahkan `"facebook"`, `"github"`, atau `"discord"` ke `loginSosial` di `config.js`, lalu aktifkan penyedia yang sama di Supabase dengan Client ID dan Secret dari layanan tersebut.

## 3. Domain dan hosting sebelum monetisasi
GitHub menyatakan Pages **bukan** hosting gratis untuk menjalankan bisnis online atau layanan komersial. Untuk situs yang dimonetisasi, saran saya: beli domain sendiri (`.com`, `.id`, atau `.my.id`) dan pindah ke hosting statis yang mengizinkan penggunaan komersial (baca ketentuan Cloudflare Pages, Netlify, atau hosting Indonesia sebelum memilih).

Setelah punya domain:
```
python3 alat/ganti_domain.py https://domainmu.com/
```
Lalu perbarui Site URL dan Redirect URL di Supabase.

## 4. SEO
Sudah disiapkan: judul dan deskripsi tiap halaman, canonical, Open Graph, data terstruktur, `sitemap.xml`, halaman materi yang bisa diindeks, dan tampilan ponsel.

**Tidak ada yang bisa menjamin halaman pertama Google.** Google sendiri menyatakan tidak ada rahasia untuk otomatis peringkat satu, dan dampak perubahan bisa butuh beberapa jam sampai beberapa bulan.

Yang perlu kamu lakukan:
1. Buka https://search.google.com/search-console → tambah properti (**URL prefix**) alamat situsmu.
2. Pilih verifikasi **HTML tag**, tempel tag-nya di `index.html` di bawah komentar `VERIFIKASI`.
3. Menu **Sitemaps** → kirim `sitemap.xml`.
4. **URL Inspection** → *Request indexing* untuk beranda, Belajar, dan Panduan.
5. Daftar juga di Bing Webmaster Tools.
6. `robots.txt` hanya dibaca bila berada di akar domain. Di alamat `/KetikLagaa/` berkas itu diabaikan; sitemap tetap bisa dikirim manual.

**Agar populer (rutin tiap minggu)**
- Tulis 1–2 artikel asli, misalnya "latihan mengetik untuk tes kerja", "arti KPM yang bagus", "cara mengetik angka tanpa melihat".
- Buat video pendek duel stickman di TikTok, Reels, dan Shorts, dengan tautan di profil.
- Adakan tantangan mingguan "kalahkan skor ini" di kelas, komunitas, atau grup guru.
- Minta sekolah, tempat kursus, dan blog pendidikan menautkan situsmu.
- Pantau Search Console: perbaiki judul halaman yang sering tampil tetapi jarang diklik.

## 5. Monetisasi

### Langkah A: Donasi (bisa hari ini)
1. Buat akun di https://saweria.co atau https://trakteer.id.
2. Isi `donasiUrl` di `config.js`. Tombol **Dukung kami** muncul otomatis.
3. Cek potongan terbaru di situs resminya. Sumber pihak ketiga menyebut potongan dasar sekitar 5%, dan Trakteer menambah biaya kanal pembayaran.

### Langkah B: Sponsor langsung
Tawarkan banner ke tempat kursus, toko aksesori komputer, atau sekolah. Isi `sponsor: { gambar, tautan, teks }` dengan alamat `https://`. Sepakati harga per bulan dan tulis kesepakatannya. Pastikan penyedia hostingmu mengizinkan.

### Langkah C: Google AdSense
**Syarat:** usia minimal 18 tahun (di bawah itu didaftarkan orang tua/wali), konten asli, bisa mengedit kode situs, dan patuh kebijakan AdSense.

1. Siapkan domain (bagian 3), isi `emailKontak`, dan baca ulang halaman Privasi, Syarat, Tentang agar sesuai kenyataan.
2. Tambah beberapa artikel asli dan tunggu situs terindeks.
3. Daftar di https://adsense.google.com → **Sites → New site**.
4. Isi `adsenseClient: "ca-pub-..."` di `config.js`. Untuk verifikasi, tempel juga meta tag atau potongan kode dari AdSense di `index.html` di bawah komentar `VERIFIKASI`.
5. Edit `ads.txt` (hapus `#`, ganti nomor pub). Berkas harus bisa dibuka di `https://domainmu.com/ads.txt`.
   - Jika masih di GitHub: AdSense menerima subdomain `stanla347.github.io` (bukan folder `/KetikLagaa/`), dan `ads.txt` harus ada di repositori khusus bernama `stanla347.github.io`.
6. Setelah disetujui, buat unit iklan **Display** dan isi nomornya di `adsenseSlot` (beranda, belajar, peringkat).
7. **Biarkan Auto ads nonaktif** agar iklan tidak muncul di dekat area mengetik dan memicu klik tak sengaja.
8. Di menu **Privacy & messaging**, aktifkan pesan persetujuan untuk Eropa/Inggris/Swiss (wajib memakai CMP tersertifikasi Google).
9. Karena pemainnya bisa anak-anak, tinjau pengaturan iklan untuk situs/pengguna anak di AdSense dan batasi kategori iklan sensitif.
10. Jangan pernah mengklik iklan sendiri atau meminta orang lain mengklik.

### Langkah D: Ukur hasil
Buat properti Google Analytics 4, isi `analyticsId`. Pantau halaman populer dan lama bermain. Penghasilan iklan bergantung pada jumlah kunjungan, jadi di awal fokuslah ke konten dan pemain.

### Nanti, bila sudah ramai
Paket berbayar untuk sekolah (kelas dan laporan guru) atau sertifikat tes mengetik. Keduanya perlu fitur dan server tambahan yang belum ada di versi ini.

## Sumber
- https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits
- https://supabase.com/docs/guides/auth/auth-smtp
- https://supabase.com/docs/guides/deployment/going-into-prod
- https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- https://support.google.com/adsense/answer/9724
- https://support.google.com/adsense/answer/12170421
- https://support.google.com/adsense/answer/13554116
- https://quasa.io/id/media/saweria-atau-trakteer-potongan-sama-biaya-pembayaran-membalik-pilihan
