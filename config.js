/* PENGATURAN SITUS. Isi bagian yang kamu butuhkan, kosongkan yang belum. Lihat PANDUAN.md */
window.KONFIG = {
  /* Akun & peringkat online (Supabase). Jika kosong, situs berjalan dalam MODE LOKAL. */
  supabaseUrl: "https://hgatgijgvqvpijlpjtqs.supabase.co",          // contoh: "https://abcdxyz.supabase.co"
  supabaseKey: "sb_publishable_kxFu6B3Rq_s2_g49687awg_EksO_53l",          // kunci "publishable" atau "anon". JANGAN pernah isi kunci service_role / secret.

  /* Tombol "Lanjutkan dengan ...". Pilihan: "google", "facebook", "github", "discord". Aktifkan juga di Supabase. */
  loginSosial: ["google"],
  ikonSosial: {},           // opsional, logo penyedia selain Google (Google memakai SVG bawaan)

  /* Monetisasi */
  adsenseClient: "ca-pub-6443649352469064", // kode AdSense dimuat otomatis dari ID ini
  adsenseSlot: { beranda: "6169306495", belajar: "1672813236", peringkat: "6733568220" },
  donasiUrl: "https://saweria.co/KetikLaga",            // contoh: "https://saweria.co/namakamu" atau "https://trakteer.id/namakamu"
  sponsor: { gambar: "", tautan: "", teks: "" },             // banner sponsor langsung

  /* Lain-lain */
  analyticsId: "",          // Google Analytics 4, contoh: "G-XXXXXXXXXX"
  emailKontak: "ketiklaga@gmail.com"           // ditampilkan di halaman Tentang & Privasi
};
