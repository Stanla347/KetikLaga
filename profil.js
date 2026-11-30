"use strict";
(async () => {
  await Akun.siap;
  let k=kostumSaya(), pose="siap", tersimpan=JSON.stringify(k);
  const kv=$("#panggung");
  const nama={warna:"Warna",kepala:"Penutup kepala",aksesori:"Aksesori",senjata:"Senjata"};
  function editor(){
    $("#editor").innerHTML=Object.keys(KOSTUM).map(j=>`<fieldset><legend>${nama[j]}</legend><div class="pilihan">${KOSTUM[j].map(([id,n,xp])=>{ const buka=S.xp>=xp;
      return j==="warna"?`<button type="button" class="bulat" data-j="${j}" data-id="${id}" aria-pressed="${k[j]===id}" aria-label="${n}${buka?"":", terbuka di "+xp+" XP"}" title="${n}${buka?"":" · "+xp+" XP"}" style="background:${id}" ${buka?"":"disabled"}></button>`
      :`<button type="button" data-j="${j}" data-id="${id}" aria-pressed="${k[j]===id}" ${buka?"":"disabled"}>${n}<small>${buka?"Terbuka":"Terkunci · "+xp+" XP"}</small></button>`; }).join("")}</div></fieldset>`).join("");
    $("#simpanK").disabled=JSON.stringify(k)===tersimpan;
  }
  $("#editor").onclick=e=>{ const b=e.target.closest("button[data-j]"); if(!b) return; k[b.dataset.j]=b.dataset.id; pose=b.dataset.j==="senjata"?"jab":"menang"; setTimeout(()=>pose="siap",700); SFX.main(b.dataset.j==="senjata"?"tangkis":"bintang"); editor(); };
  $("#simpanK").onclick=async()=>{ try{ S.karakter=Object.assign({},k); Akun.simpan(); if(Akun.user()) await Akun.simpanProfil({karakter:S.karakter}); tersimpan=JSON.stringify(k); editor(); UI.toast("Karakter disimpan.","baik"); SFX.main("hadiah"); }catch(e){ UI.toast(e.message,"buruk"); } };
  (function anim(t){ potret(kv,k,{pose,t:t||0}); setTimeout(()=>requestAnimationFrame(anim),70); })();
  function info(){
    const u=Akun.user(), r=pangkat(S.xp);
    $("#siapa").textContent=u?(u.nama||u.username):"Tamu";
    $("#xpInfo").textContent=`${PANGKAT[r]} · ${S.xp} XP`+(r<PANGKAT.length-1?` · ${800-S.xp%800} XP lagi ke ${PANGKAT[r+1]}`:"");
    $("#angka").innerHTML=[[S.posisi,"level"],[Object.values(S.bintang).reduce((a,b)=>a+b,0),"bintang"],[`${Object.keys(S.pelajaran).length}/${PELAJARAN.length}`,"modul"],[S.bab,"bab cerita"],[S.lencana.length,"lencana"],[Math.max(0,...S.riwayat.map(x=>x.kpm)),"KPM terbaik*"]].map(a=>`<div><b>${esc(a[0])}</b><span>${a[1]}</span></div>`).join("");
  }
  function akun(){
    const u=Akun.user(), w=$("#akunForm");
    if(!u){ w.innerHTML=`<h2>Biodata</h2><p class="catatanLokal">Kamu bermain sebagai tamu. <a href="akun.html#daftar">Buat akun</a> untuk mengisi biodata dan tampil di peringkat. Karakter yang kamu pilih tetap tersimpan di browser ini.</p>`; return; }
    const f=(id,l,v,a="")=>`<label for="${id}">${l}<input id="${id}" value="${esc(v)}" ${a}></label>`;
    w.innerHTML=`<h2>Biodata</h2><form class="form" id="bio">${f("username","Username",u.username,'required maxlength="20" autocapitalize="off"')}${f("nama","Nama tampilan",u.nama,'required maxlength="40"')}${f("kota","Kota",u.kota,'maxlength="40"')}
      <label for="tentang">Tentang kamu<textarea id="tentang" rows="3" maxlength="160">${esc(u.bio)}</textarea></label>${f("email","Email (tidak ditampilkan ke pengguna lain)",u.email,"readonly")}
      <p class="kecil">Username, nama, kota, tentang kamu, karakter, dan XP terlihat oleh pengguna lain.</p><p id="g1" class="galat" role="alert"></p><button class="tombol">Simpan biodata</button></form>
      <h2>Keamanan</h2><form class="form" id="sandiF"><label for="baru">Kata sandi baru<input id="baru" type="password" minlength="8" required autocomplete="new-password"></label><p id="g2" class="galat" role="alert"></p><button class="tombol putih">Ganti kata sandi</button></form>
      <p style="margin-top:24px"><button class="tombol putih" id="logout">Keluar dari akun</button> <button class="pil gelap" id="hapusAkun">Hapus akun</button></p>`;
    $("#bio").onsubmit=async e=>{ e.preventDefault(); $("#g1").textContent=""; const d={username:$("#username").value.trim().toLowerCase(),nama:$("#nama").value.trim(),kota:$("#kota").value.trim(),bio:$("#tentang").value.trim()};
      if(!POLA_USER.test(d.username)) return $("#g1").textContent="Username harus 3–20 karakter: huruf kecil, angka, atau garis bawah.";
      try{ await Akun.simpanProfil(d); info(); UI.toast("Biodata disimpan.","baik"); SFX.main("hadiah"); }catch(err){ $("#g1").textContent=err.message; } };
    $("#sandiF").onsubmit=async e=>{ e.preventDefault(); try{ await Akun.gantiSandi($("#baru").value); e.target.reset(); $("#g2").textContent=""; UI.toast("Kata sandi diganti.","baik"); }catch(err){ $("#g2").textContent=err.message; } };
    $("#logout").onclick=async()=>{ await Akun.keluar(); location.href="./"; };
    $("#hapusAkun").onclick=()=>{ UI.dialog(`<h3>Hapus akun?</h3><p>Akun, progres, dan rekormu akan hilang permanen.</p><div class="aksi"><button class="tombol putih" id="batal" autofocus>Batal</button><button class="tombol" id="yaHapus">Hapus permanen</button></div>`);
      $("#batal").onclick=UI.tutup; $("#yaHapus").onclick=async()=>{ try{ await Akun.hapusAkun(); location.href="./"; }catch(err){ UI.toast(err.message,"buruk"); } }; };
  }
  $("#reset").onclick=()=>{ UI.dialog(`<h3>Ulang progres dari awal?</h3><p>Level, bintang, XP, dan lencana ${Akun.user()?"di akun ini":"di browser ini"} akan dikosongkan. Rekor yang sudah masuk peringkat tidak berubah.</p><div class="aksi"><button class="tombol putih" id="batal" autofocus>Batal</button><button class="tombol" id="yaReset">Kosongkan progres</button></div>`);
    $("#batal").onclick=UI.tutup; $("#yaReset").onclick=()=>{ S=Object.assign(progresAwal(),{karakter:null}); Akun.simpan(); k=kostumSaya(); tersimpan=JSON.stringify(k); UI.tutup(); editor(); info(); UI.header(); }; };
  info(); editor(); akun();
})();
