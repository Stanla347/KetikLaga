"use strict";
(async () => {
  await Akun.siap;
  const w=$("#wadah"); let tab=location.hash==="#daftar"?"daftar":"masuk";
  const K=window.KONFIG||{}, sosial=(K.loginSosial||["google"]).filter(p=>NAMA_SOSIAL[p]), ikon=K.ikonSosial||{};
  let galatSosial=GALAT_SOSIAL?"Masuk lewat akun luar gagal: "+GALAT_SOSIAL:"";
  const kolom=(id,label,tipe,attr="")=>`<label for="${id}">${label}<input id="${id}" type="${tipe}" required ${attr}></label>`;
  function gambar(){
    const u=Akun.user();
    if(Akun.pemulihan){ w.innerHTML=`<h2>Buat kata sandi baru</h2><form class="form" id="f">${kolom("sandi","Kata sandi baru (minimal 8 karakter)","password",'minlength="8" autocomplete="new-password"')}<p id="pesan" class="galat" role="alert"></p><button class="tombol">Simpan kata sandi</button></form>`; return kirim(async()=>{ await Akun.gantiSandi($("#sandi").value); Akun.pemulihan=false; UI.toast("Kata sandi diperbarui.","baik"); gambar(); }); }
    if(u&&/^pemain_[0-9a-f]{12}$/.test(u.username)) return pilihUsername(u);
    if(u){ w.innerHTML=`<h2>Kamu sudah masuk</h2><p>Halo, <b>${esc(u.nama||u.username)}</b>.</p><p><a class="tombol" href="profil.html">Buka profil</a> <a class="tombol putih" href="./">Mulai bermain</a></p>`; return; }
    w.innerHTML=`<div class="tab2" role="tablist">${[["masuk","Masuk"],["daftar","Daftar"],["lupa","Lupa kata sandi"]].map(([k,n])=>`<button role="tab" data-t="${k}" aria-selected="${tab===k}">${n}</button>`).join("")}</div>
    ${tab!=="lupa"&&sosial.length?`<div class="sosial">${sosial.map(p=>`<button type="button" class="tombol putih" data-sosial="${p}">${ikon[p]?`<img src="${esc(ikon[p])}" alt="" width="20" height="20">`:""}Lanjutkan dengan ${NAMA_SOSIAL[p]}</button>`).join("")}<p id="pesanSosial" class="galat" role="alert">${esc(galatSosial)}</p><p class="kecil">Dengan melanjutkan, kamu menyetujui <a href="privasi.html">Kebijakan Privasi</a> dan <a href="syarat.html">Syarat Layanan</a>. Di bawah 18 tahun perlu izin orang tua atau wali.</p></div><div class="atau"><span>atau pakai email</span></div>`:""}
    <form class="form" id="f">${tab==="daftar"?kolom("username","Username (3–20 huruf kecil, angka, atau _)","text",'maxlength="20" autocomplete="username" autocapitalize="off"')+kolom("nama","Nama tampilan","text",'maxlength="40" autocomplete="name"'):""}
    ${kolom("email","Email","email",'autocomplete="email"')}${tab!=="lupa"?kolom("sandi",tab==="daftar"?"Kata sandi (minimal 8 karakter)":"Kata sandi","password",tab==="daftar"?'minlength="8" autocomplete="new-password"':'autocomplete="current-password"'):""}
    ${tab==="daftar"?`<label style="display:flex;gap:8px;font-weight:400"><input type="checkbox" required style="width:auto"><span>Saya setuju dengan <a href="privasi.html">Kebijakan Privasi</a> dan <a href="syarat.html">Syarat Layanan</a>. Jika di bawah 18 tahun, saya sudah izin orang tua atau wali.</span></label>`:""}
    <p id="pesan" class="galat" role="alert"></p><button class="tombol">${tab==="masuk"?"Masuk":tab==="daftar"?"Buat akun":"Kirim tautan reset"}</button></form>`;
    $$("[data-t]").forEach(b=>b.onclick=()=>{ tab=b.dataset.t; galatSosial=""; gambar(); });
    $$("[data-sosial]").forEach(b=>b.onclick=async()=>{ const semua=$$("[data-sosial]"), p=$("#pesanSosial"); semua.forEach(x=>x.disabled=true); p.textContent="";
      try{ await Akun.sosial(b.dataset.sosial); }catch(err){ p.textContent=err.message; SFX.main("keliru"); }
      semua.forEach(x=>x.disabled=false); });
    kirim(async()=>{
      const email=$("#email").value.trim().toLowerCase();
      if(tab==="lupa"){ await Akun.lupaSandi(email); $("#pesan").textContent="Jika email terdaftar, tautan reset sudah dikirim."; return; }
      const sandi=$("#sandi").value;
      if(tab==="masuk"){ await Akun.masuk(email,sandi); sukses("Selamat datang kembali!"); return; }
      const username=$("#username").value.trim().toLowerCase(), nama=$("#nama").value.trim();
      if(!POLA_USER.test(username)) throw new Error("Username harus 3–20 karakter: huruf kecil, angka, atau garis bawah.");
      const r=await Akun.daftar({email,sandi,username,nama});
      if(r.konfirmasi){ UI.dialog(`<h3>Cek emailmu</h3><p>Kami mengirim tautan konfirmasi ke <b>${esc(email)}</b>. Klik tautan itu, lalu masuk.</p>`); return; }
      if(S.karakter&&!Akun.user().karakter) await Akun.simpanProfil({karakter:S.karakter});
      sukses("Akun berhasil dibuat!");
    });
  }
  /* pengguna baru dari Google dkk. belum punya username pilihan sendiri */
  function pilihUsername(u){
    w.innerHTML=`<h2>Satu langkah lagi</h2><p>Pilih username yang akan tampil di peringkat.</p><form class="form" id="f">${kolom("username","Username (3–20 huruf kecil, angka, atau _)","text",'maxlength="20" autocapitalize="off"')}<p id="pesan" class="galat" role="alert"></p><button class="tombol">Simpan username</button></form><p><a href="./">Lewati, atur nanti di Profil</a></p>`;
    kirim(async()=>{ const username=$("#username").value.trim().toLowerCase(); if(!POLA_USER.test(username)) throw new Error("Username harus 3–20 karakter: huruf kecil, angka, atau garis bawah.");
      await Akun.simpanProfil({username}); sukses("Akun siap dipakai!"); });
  }
  function sukses(judul){
    const u=Akun.user(); gambar(); SFX.main("menang"); UI.konfeti();
    UI.dialog(`<canvas id="pk" style="width:100%;height:150px"></canvas><h3>${judul}</h3><p>Halo, <b>${esc(u.nama||u.username)}</b>. Rekormu sekarang bisa tampil di peringkat.</p><div class="aksi"><a class="tombol" href="./">Mulai bertarung</a><a class="tombol putih" href="profil.html">Atur karakter</a></div>`);
    potret($("#pk"),kostumSaya(),{pose:"menang"});
  }
  function kirim(aksi){ $("#f").onsubmit=async e=>{ e.preventDefault(); const b=$("#f button.tombol"), p=$("#pesan"); b.disabled=true; p.textContent="";
    try{ await aksi(); }catch(err){ const q=$("#pesan"); if(q) q.textContent=err.message; SFX.main("keliru"); } finally{ if(b.isConnected) b.disabled=false; } }; }
  addEventListener("pemulihan",gambar); gambar();
})();
