/* PENGATURAN SITUS. Isi bagian yang kamu butuhkan, kosongkan yang belum. Lihat PANDUAN.md */
window.KONFIG = {
  /* Akun & peringkat online (Supabase). Jika kosong, situs berjalan dalam MODE LOKAL. */
  supabaseUrl: "https://hgatgjigvqvpijlpjtqs.supabase.co",          // contoh: "https://abcdxyz.supabase.co"
  supabaseKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhnYXRnaWpndnF2cGlqbHBqdHFzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYwMDUwNzcsImV4cCI6MjExMTU4MTA3N30.lUT5-b-rX8c4BCRvYNke_yBE4vR2AjmwlEqxBaaO7JY",          // kunci "publishable" atau "anon". JANGAN pernah isi kunci service_role / secret.

  /* Tombol "Lanjutkan dengan ...". Pilihan: "google", "facebook", "github", "discord". Aktifkan juga di Supabase. */
  loginSosial: ["google"],
  ikonSosial: {},           // opsional, logo resmi penyedia. Contoh: { google: "assets/google.png" }

  /* Monetisasi */
  adsenseClient: "",        // contoh: "ca-pub-1234567890123456"
  adsenseSlot: { beranda: "", belajar: "", peringkat: "" },  // nomor unit iklan
  donasiUrl: "",            // contoh: "https://saweria.co/namakamu" atau "https://trakteer.id/namakamu"
  sponsor: { gambar: "", tautan: "", teks: "" },             // banner sponsor langsung

  /* Lain-lain */
  analyticsId: "",          // Google Analytics 4, contoh: "G-XXXXXXXXXX"
  emailKontak: ""           // ditampilkan di halaman Tentang & Privasi
};
