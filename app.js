"use strict";
const tanggal = (d=new Date()) => `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`;
const LENCANA = [
 ["awal","Langkah Pertama","Menangkan 1 duel"],["tepat","Tanpa Cela","Menang tanpa satu kata pun salah"],["kombo","Raja Kombo","Capai kombo 15"],
 ["kilat","Jari Kilat","Capai 70 KPM"],["tangkis","Benteng Kokoh","Tangkis 3 serangan dalam satu duel"],["murid","Lulus Dasar","Selesaikan semua modul belajar"],
 ["cerita","Pahlawan Aksara","Tamatkan mode cerita"],["rajin","Rajin Latihan","Bermain 3 hari berturut-turut"]
];
const simpan = () => Akun.simpan();
let halaman="", G=null, jam=null, tungguHasil=0;
const acak = a => a[Math.floor(Math.random()*a.length)];

function buka(nama){
  halaman=nama; document.body.classList.toggle("sedang-main",nama==="game"); $("#beranda").hidden=nama!=="beranda"; $("#game").hidden=nama!=="game";
  if(nama==="beranda"){ berhenti(); $("#hasil").hidden=true; renderBeranda(); }
}
const slotN = () => innerWidth<560?2:4;
let slot=null;
function renderBeranda(){
  const r=pangkat(S.xp);
  $("#pangkat").textContent=PANGKAT[r]; $("#xp").textContent=S.xp; $("#xpbar").style.width=(r===PANGKAT.length-1?100:(S.xp%800)/8)+"%";
  $("#beruntun").textContent=S.beruntun; const h=S.hari===tanggal()?Math.min(3,S.harian):0;
  $("#harian").textContent=h>=3?"Misi hari ini selesai!":`Misi harian: menangkan 3 duel (${h}/3)`;
  $("#posisi").textContent=S.posisi; $("#targetKini").textContent=LEVEL[S.posisi-1].kpm;
  if(slot===null) slot=Math.floor((S.posisi-1)/slotN())*slotN();
  slot=Math.max(0,Math.min(LEVEL.length-slotN(),slot));
  $("#slot").innerHTML=LEVEL.slice(slot,slot+slotN()).map((l,i)=>{ const n=slot+i+1, b=n<=S.posisi, st=S.bintang[n]||0;
    return `<div class="slot"><b>Level ${n}</b><span>${l.kpm} KPM · ${"♥".repeat(NYAWA_LEVEL(n))}</span><span class="bintang" aria-label="${st} dari 3 bintang">${"★".repeat(st)}${"☆".repeat(3-st)}</span><button class="pil" data-level="${n}" ${b?"":"disabled"}>${b?(n===S.posisi?"Lawan sekarang":"Ulangi"):"Terkunci"}</button></div>`; }).join("");
  $("#peta").innerHTML=LEVEL.map((l,i)=>{ const n=i+1, k=n<S.posisi?"lewat":n===S.posisi?"kini":"kunci"; return `<li class="${k}"><button data-level="${n}" ${n<=S.posisi?"":"disabled"} aria-label="Level ${n}, ${l.kpm} KPM"><b>${n}</b><small>${l.kpm}</small></button></li>`; }).join("");
  $("#bab").innerHTML=CERITA.map((c,i)=>`<li><div><b>Bab ${i+1}. ${c.judul}</b><span>Lawan ${c.lawan} · ${c.kpm} KPM · ${WAKTU[LATAR_CERITA[i][0]]}</span></div><button class="pil gelap" data-bab="${i}" ${i<=S.bab?"":"disabled"}>${i<S.bab?"Baca ulang":i===S.bab?"Mainkan":"Terkunci"}</button></li>`).join("");
  $("#setBantuan").checked=S.bantuan; renderCatatan(); UI.header();
}
let tabAktif="riwayat";
function renderCatatan(){
  $$("[data-tab]").forEach(b=>b.setAttribute("aria-selected",b.dataset.tab===tabAktif));
  let h="";
  if(tabAktif==="riwayat") h=S.riwayat.length?S.riwayat.slice(0,6).map(r=>`<li><span>${esc(r.nama)}</span><b>${+r.kpm} KPM</b><span>${+r.akurasi}%</span><em>${esc(r.hasil)}</em></li>`).join(""):`<li class="kosong">Belum ada duel. Mainkan Level 1, hasilnya akan tercatat di sini.</li>`;
  if(tabAktif==="lencana") h=LENCANA.map(([id,n,d])=>`<li class="${S.lencana.includes(id)?"":"redup"}"><span><b>${n}</b></span><span>${d}</span><em>${S.lencana.includes(id)?"Diraih":"Belum"}</em></li>`).join("");
  if(tabAktif==="sulit"){ const w=Object.entries(S.sulit).sort((a,b)=>b[1]-a[1]).slice(0,8);
    h=w.length?w.map(([k,n])=>`<li><span><b>${esc(k)}</b></span><em>salah ${+n}x</em></li>`).join("")+`<li><button class="pil gelap" data-mulai="sulit">Latih kata ini</button></li>`:`<li class="kosong">Kata yang sering salah akan muncul di sini untuk dilatih.</li>`; }
  $("#catatan").innerHTML=h;
}

/* ---------- mesin duel ---------- */
function kataAcak(n,porsi){ const o=[]; while(o.length<n){ const w=acak(Math.random()<porsi?KATA_LANJUT:KATA_DASAR); if(w!==o[o.length-1]) o.push(w); } return o; }
const pecah = t => t.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/[–—]/g,"-").replace(/…/g,"...").trim().split(/\s+/).filter(Boolean);
let latarLalu="";
function latarAcak(){ let l; do l=[acak(Object.keys(WAKTU)),acak(Object.keys(TEMPAT))]; while(l[0]===latarLalu); latarLalu=l[0]; return l; }
const kostumAcak = () => acak(KOSTUM_LEVEL);

/* susun data duel tanpa memulainya (dipakai juga oleh pop up VS) */
function susun(o){
  const c={nyawa:Infinity,batas:0,target:0,lawan:"Boneka Latih",kostum:K("#e8552f","polos"),judul:"",kata:[],latar:o.latar||latarAcak(),serang:null};
  if(o.jenis==="level"){
    const L=LEVEL[o.n-1];
    Object.assign(c,{kata:kataAcak(L.kata,Math.min(.7,(o.n-1)*.09)),lawan:L.lawan,kostum:KOSTUM_LEVEL[o.n-1],judul:(o.latihan?"Latihan ":"")+`Level ${o.n}`});
    if(!o.latihan) Object.assign(c,{target:L.kpm,nyawa:NYAWA_LEVEL(o.n),serang:{jeda:4.4-o.n*.2,luka:12+o.n}});
  } else if(o.jenis==="cerita"){
    const B=CERITA[o.n]; Object.assign(c,{kata:pecah(B.teks),target:B.kpm,lawan:B.lawan,kostum:KOSTUM_CERITA[o.n],judul:`Bab ${o.n+1}. ${B.judul}`,latar:LATAR_CERITA[o.n],nyawa:NYAWA_BAB(o.n),serang:{jeda:5-o.n*.3,luka:12+o.n*2}});
  } else if(o.jenis==="teks") Object.assign(c,{kata:pecah(o.teks),judul:o.judul,lawan:"Naga Paragraf",kostum:kostumAcak(),serang:{jeda:5,luka:10}});
  else if(o.jenis==="tes") Object.assign(c,{kata:kataAcak(80,o.sulit?.75:0),judul:`Tes ${o.detik} detik`,batas:o.detik,lawan:"Si Waktu",kostum:kostumAcak(),serang:{jeda:5,luka:9}});
  else if(o.jenis==="pelajaran"){ const p=PELAJARAN.find(p=>p.id===o.id); Object.assign(c,{kata:pecah(p.latihan),judul:p.judul,lawan:"Boneka Latih",pelajaran:p}); }
  else { const w=Object.keys(S.sulit).sort((a,b)=>S.sulit[b]-S.sulit[a]).slice(0,8), l=[]; for(let i=0;i<24;i++) l.push(w.length?w[i%w.length]:acak(KATA_DASAR)); Object.assign(c,{kata:l,judul:"Latihan kata sulit"}); }
  if(c.target) c.batas=c.kata.join(" ").length/5/c.target*60;
  return c;
}
function siapkan(o, c){
  berhenti(); o=Object.assign({jenis:"level",latihan:false},o); c=c||susun(o);
  G=Object.assign(c,{o,i:0,benar:0,salah:0,huruf:0,ketuk:0,tepat:0,kombo:0,komboMax:0,mulai:0,usai:false,sisa:c.nyawa,hp:100,tangkis:0,terakhir:0,jeda:0,jedaMulai:0,serangBerikut:2.5});
  clearTimeout(tungguHasil); UI.tutup(); buka("game"); scrollTo(0,0);
  const u=Akun.user();
  Arena.reset({hero:kostumSaya(),foe:G.kostum,nama:u?u.username:"Kamu",lawan:G.lawan,latar:G.latar});
  $("#hasil").hidden=true; $("#tirai").hidden=true; $("#judulGame").textContent=G.judul;
  const tempat=`Arena: ${TEMPAT[G.latar[1]]}, ${WAKTU[G.latar[0]].toLowerCase()}. `;
  $("#aturan").textContent=tempat+(o.jenis==="level"?(o.latihan?"Tanpa waktu dan tanpa hukuman.":`Capai ${G.target} KPM. Hati habis atau waktu habis, ${o.n>1?"kamu turun ke level "+(o.n-1):"level 1 diulang"}.`)
    :o.jenis==="cerita"?`Capai ${G.target} KPM sebelum waktu habis.`:o.jenis==="tes"?"Ketik sebanyak mungkin sebelum waktu habis.":o.jenis==="pelajaran"?`Lulus bila minimal 90% kata benar${G.pelajaran.kpm?` dan ${G.pelajaran.kpm} KPM`:""}. Tidak ada batas waktu.`:"Utamakan ketepatan, lalu kecepatan.");
  $("#tesOpsi").hidden=o.jenis!=="tes"; if(o.jenis==="tes"){ $("#detik").value=o.detik; $("#sulit").value=o.sulit?"1":""; }
  const g=o.jenis==="level"?(S.gagal[o.n]||0):0;
  G.panduan=o.latihan||o.jenis==="pelajaran"||o.jenis==="sulit"||(S.bantuan&&(o.jenis!=="level"||o.n<=3||g>=2));
  G.bayang=!!G.target&&S.bantuan&&(o.jenis!=="level"||o.n<=6||g>=2);
  $("#keyboard").hidden=$("#jari").hidden=!G.panduan;
  $("#baris-angka").hidden=!G.kata.some(w=>/[0-9!]/.test(w));
  $("#pelatih").textContent=o.latihan||o.jenis==="pelajaran"?"Komo: Pelan saja. Mata ke layar, bukan ke keyboard.":g>=2?"Komo: Bantuan aku nyalakan lagi. Ikuti garis biru, itu kecepatan targetmu.":G.serang&&o.jenis==="level"?"Komo: Jaga kombo 6 atau lebih untuk menangkis serangan lawan!":"Komo: Mulai mengetik kapan pun kamu siap.";
  $("#kata").innerHTML=G.kata.map(w=>`<span>${esc(w)}</span>`).join(" ");
  const inp=$("#ketik"); inp.value=""; inp.disabled=false; inp.focus({preventScroll:true});
  tandai(); hud(); jam=setInterval(detak,80);
}
function berhenti(){ clearInterval(jam); jam=null; if(G) G.usai=true; }
const lewat = () => !G.mulai?0:((G.jedaMulai||performance.now())-G.mulai-G.jeda)/1000;
const kpm = () => { const t=lewat(); return t<1?0:Math.round(G.huruf/5/(t/60)); };
const akurasi = () => G.ketuk?Math.round(G.tepat/G.ketuk*100):100;
function hud(){
  $("#hKpm").textContent=kpm(); $("#hTarget").textContent=G.target||(G.pelajaran&&G.pelajaran.kpm)||"-"; $("#hAk").textContent=akurasi()+"%"; $("#hKombo").textContent=G.kombo;
  const t=G.batas?Math.max(0,G.batas-lewat()):lewat(); $("#hWaktu").textContent=`${String(Math.floor(t/60)).padStart(2,"0")}:${String(Math.floor(t%60)).padStart(2,"0")}`;
  const n=$("#hNyawa"); n.textContent=G.nyawa===Infinity?"∞":"♥".repeat(Math.max(0,G.sisa))+"♡".repeat(G.nyawa-Math.max(0,G.sisa)); n.setAttribute("aria-label",G.nyawa===Infinity?"tak terbatas":G.sisa+" hati");
  const p=G.batas?Math.min(1,lewat()/G.batas):G.i/G.kata.length; $("#waktuBar").style.width=(G.batas?1-p:p)*100+"%";
}
function hilangHati(){
  G.sisa--; const n=$("#hNyawa"); n.classList.remove("getar"); void n.offsetWidth; n.classList.add("getar"); if(G.nyawa!==Infinity) SFX.main("hati");
}
function diserang(duel){
  if(G!==duel||G.usai||G.jedaMulai) return;
  if(G.kombo>=6){ G.tangkis++; Arena.terkena(G.hp/100,true); return; }
  G.hp-=G.serang.luka;
  Arena.terkena(Math.max(0,G.hp)/100,false);
  if(G.hp<=0){ G.hp=100; hilangHati(); Arena.nyawa(1); if(G.sisa<=0){ hud(); return selesai(false,`Hatimu habis diserang ${G.lawan}`); } }
  hud();
}
function detak(){
  if(!G||G.usai||G.jedaMulai||!G.mulai) return;
  const t=lewat();
  if(G.batas){ Arena.pressure(t/G.batas); if(t>=G.batas) return selesai(G.o.jenis==="tes","Waktu habis"); }
  if(G.o.jenis==="tes"&&performance.now()-G.terakhir>6000){ UI.toast("Tes diulang karena tidak ada ketikan selama 6 detik."); return siapkan(G.o); }
  if(G.serang&&t>=G.serangBerikut){ G.serangBerikut=t+G.serang.jeda*(.8+Math.random()*.4); const duel=G; Arena.serang(()=>diserang(duel)); }
  if(G.bayang){ const total=G.kata.join(" ").length*Math.min(1,t/G.batas); let n=0,j=0; while(j<G.kata.length-1&&n+G.kata[j].length+1<=total){ n+=G.kata[j].length+1; j++; } $$("#kata span").forEach((s,i)=>s.classList.toggle("bayang",i===j)); }
  hud();
}
function tandai(){
  const els=$$("#kata span"), el=els[G.i], v=$("#ketik").value; els.forEach((s,i)=>s.classList.toggle("kini",i===G.i)); if(!el) return;
  el.classList.toggle("keliru",!G.kata[G.i].startsWith(v)); $("#kata").scrollTop=Math.max(0,el.offsetTop-els[0].offsetTop-el.offsetHeight*.2); petunjuk(v);
}
const BARIS=["1234567890","qwertyuiop","asdfghjkl;'","zxcvbnm,./"];
const JARI={1:0,q:0,a:0,z:0,2:1,w:1,s:1,x:1,3:2,e:2,d:2,c:2,4:3,5:3,r:3,f:3,v:3,t:3,g:3,b:3,6:6,7:6,y:6,h:6,n:6,u:6,j:6,m:6,8:7,i:7,k:7,",":7,9:8,o:8,l:8,".":8,0:9,p:9,";":9,"/":9,"'":9};
const NAMA={0:"kelingking kiri",1:"jari manis kiri",2:"jari tengah kiri",3:"telunjuk kiri",6:"telunjuk kanan",7:"jari tengah kanan",8:"jari manis kanan",9:"kelingking kanan"};
const SHIFT={"!":"1","?":"/",":":";",'"':"'"};
function petunjuk(v){
  if(!G.panduan) return;
  const w=G.kata[G.i]||"", c=!w.startsWith(v)?"hapus":v.length<w.length?w[v.length]:" ";
  const k=c.length===1?(SHIFT[c]||c.toLowerCase()):c, sh=c.length===1&&(c in SHIFT||c!==c.toLowerCase());
  $$("#keyboard [data-k]").forEach(e=>e.classList.toggle("tuju",e.dataset.k===k||(sh&&e.dataset.k==="shift")));
  $("#jari").textContent=c==="hapus"?"Ada huruf keliru. Tekan Backspace untuk memperbaiki.":c===" "?"Tekan Spasi dengan ibu jari.":`Huruf berikutnya: ${c}`+(k in JARI?` (${NAMA[JARI[k]]}${sh?" + Shift":""})`:"");
}
function masuk(){
  if(!G||G.usai) return; const inp=$("#ketik"); let v=inp.value; const now=performance.now();
  if(!G.mulai&&v.trim()) G.mulai=now; G.terakhir=now;
  while(/\s/.test(v)){ const m=v.match(/^(\S*)\s+([\s\S]*)$/); v=m[2]; if(m[1]) kirim(m[1]); if(G.usai) return; }
  inp.value=v; if(G.i===G.kata.length-1&&v===G.kata[G.i]){ kirim(v); inp.value=""; return; }
  tandai(); hud();
}
function ketukan(e){
  if(!G||G.usai||(e.inputType&&!e.inputType.startsWith("insert"))) return; const d=e.data; if(!d||d===" ") return;
  G.ketuk++; if((G.kata[G.i]||"").startsWith($("#ketik").value)){ G.tepat++; Arena.key(); SFX.main("ketik",G.kombo); } else SFX.main("keliru");
}
function kirim(t){
  const w=G.kata[G.i], el=$$("#kata span")[G.i], ok=t===w; el.classList.remove("kini","keliru","bayang"); el.classList.add(ok?"benar":"salah"); G.i++;
  if(ok){ G.benar++; G.huruf+=w.length+(G.i<G.kata.length?1:0); G.kombo++; G.komboMax=Math.max(G.komboMax,G.kombo);
    if(S.sulit[w]&&G.o.jenis==="sulit"&&--S.sulit[w]<=0) delete S.sulit[w];
    Arena.hit(G.kombo,G.o.jenis==="tes"?Math.max(.05,1-lewat()/G.batas):1-G.benar/G.kata.length);
  } else { G.salah++; G.kombo=0; const k=w.toLowerCase().replace(/[^a-z-]/g,""); if(k.length>1&&G.o.jenis!=="pelajaran") S.sulit[k]=(S.sulit[k]||0)+1;
    hilangHati(); Arena.hurt("AWAS, SALAH!"); if(G.sisa<=0){ hud(); return selesai(false,`Hati terakhirmu hilang pada kata “${w}”`); } }
  if(G.o.jenis==="tes"&&G.kata.length-G.i<30){ const m=kataAcak(40,G.o.sulit?.75:0); G.kata.push(...m); $("#kata").insertAdjacentHTML("beforeend"," "+m.map(x=>`<span>${x}</span>`).join(" ")); }
  if(G.i>=G.kata.length){
    if(G.pelajaran){ const p=G.benar/G.kata.length, cukup=p>=.9&&(!G.pelajaran.kpm||kpm()>=G.pelajaran.kpm); return selesai(cukup,cukup?"":p<.9?`Baru ${Math.round(p*100)}% kata benar, targetnya 90%`:`Kecepatan belum mencapai ${G.pelajaran.kpm} KPM`); }
    const cukup=!G.target||(kpm()>=G.target&&lewat()<=G.batas); return selesai(cukup,cukup?"":`Kecepatan belum mencapai ${G.target} KPM`);
  }
  tandai(); hud();
}
function raih(id,baru){ if(!S.lencana.includes(id)){ S.lencana.push(id); baru.push(LENCANA.find(l=>l[0]===id)[1]); } }

function selesai(menang,alasan){
  const speed=kpm(), ak=akurasi(), o=G.o, duel=G; hud(); G.usai=true; clearInterval(jam); $("#ketik").disabled=true;
  Arena.finish(menang); SFX.main(menang?"menang":"kalah");
  const baru=[]; let bintang=0, xp=0, judul=menang?"Menang!":"Kalah", pesan=alasan, lanjut=null, kategori="latihan", level=0;
  const dinilai=!o.latihan&&o.jenis!=="sulit", xpLama=S.xp;
  if(menang) xp=Math.round(G.benar*(dinilai?4:1)+G.komboMax*2);
  if(o.jenis==="level"&&dinilai){
    if(menang){ bintang=1+(speed>=G.target*1.1)+(G.salah===0); S.bintang[o.n]=Math.max(S.bintang[o.n]||0,bintang); S.gagal[o.n]=0; if(o.n===S.posisi&&o.n<LEVEL.length) S.posisi++;
      kategori="level"; level=o.n;
      if(o.n<LEVEL.length){ pesan=`Level ${o.n+1} terbuka. Target naik menjadi ${LEVEL[o.n].kpm} KPM.`; lanjut={teks:`Lanjut ke Level ${o.n+1}`,level:o.n+1}; } else pesan="Kamu menaklukkan semua level. Raja Ketik sejati!";
    } else { S.gagal[o.n]=(S.gagal[o.n]||0)+1; const turun=Math.max(1,o.n-1); S.posisi=Math.min(S.posisi,turun); pesan=`${alasan}. `+(o.n>1?`Kamu kembali ke Level ${turun}.`:"Level 1 diulang."); lanjut={teks:o.n>1?`Bangkit di Level ${turun}`:"Coba lagi",level:turun}; }
  } else if(o.jenis==="cerita"){
    if(menang){ bintang=1+(speed>=G.target*1.1)+(G.salah===0); S.bab=Math.max(S.bab,o.n+1); pesan=CERITA[o.n].akhir; if(o.n+1<CERITA.length) lanjut={teks:"Bab berikutnya",bab:o.n+1}; else raih("cerita",baru); } else lanjut={teks:"Ulangi bab ini",bab:o.n};
  } else if(o.jenis==="pelajaran"){
    const i=PELAJARAN.findIndex(p=>p.id===o.id);
    if(menang){ const p=G.benar/G.kata.length; bintang=1+(p>=.95)+(p===1); S.pelajaran[o.id]=Math.max(S.pelajaran[o.id]||0,bintang); judul="Lulus!"; xp=30+bintang*10;
      pesan=PELAJARAN[i+1]?`Modul berikutnya: ${PELAJARAN[i+1].judul}.`:"Kamu menyelesaikan modul terakhir.";
      if(PELAJARAN[i+1]) lanjut={teks:"Baca modul berikutnya",url:`belajar/${PELAJARAN[i+1].id}.html`};
      if(PELAJARAN.every(p=>S.pelajaran[p.id])) raih("murid",baru);
    } else { judul="Belum lulus"; lanjut={teks:"Coba lagi",o}; }
  } else if(o.jenis==="tes"){ judul="Waktu habis"; pesan=`${G.benar} kata benar, ${G.salah} kata salah.`; lanjut={teks:"Tes lagi",o};
    if(!o.sulit&&ak>=80&&G.benar>=5) kategori="tes"+o.detik; else pesan+=o.sulit?" Peringkat hanya mencatat tingkat Normal.":" Perlu akurasi 80% agar masuk peringkat."; }
  else { judul="Selesai"; pesan=o.latihan?"Latihan beres. Sekarang coba tantangannya.":`${G.benar} kata benar, ${G.salah} kata salah.`; lanjut=o.latihan?{teks:"Mulai tantangan",level:o.n}:{teks:"Ulangi",o}; }
  if(menang&&dinilai) raih("awal",baru);
  if(menang&&dinilai&&G.salah===0&&G.benar>=5) raih("tepat",baru);
  if(G.komboMax>=15) raih("kombo",baru); if(speed>=70&&G.benar>=10) raih("kilat",baru); if(G.tangkis>=3) raih("tangkis",baru);
  const h=tanggal(); if(S.hari!==h){ const k=new Date(); k.setDate(k.getDate()-1); S.beruntun=S.hari===tanggal(k)?S.beruntun+1:1; S.hari=h; S.harian=0; }
  if(menang&&dinilai){ S.harian++; if(S.harian===3){ xp+=100; baru.push("Misi harian +100 XP"); } }
  if(S.beruntun>=3) raih("rajin",baru);
  S.xp+=xp;
  Object.values(KOSTUM).flat().forEach(i=>{ if(i[2]>xpLama&&i[2]<=S.xp) baru.push("Kostum: "+i[1]); });
  S.riwayat.unshift({nama:G.judul,kpm:speed,akurasi:ak,hasil:o.jenis==="tes"||!dinilai?"Selesai":menang?"Menang":"Kalah"}); S.riwayat=S.riwayat.slice(0,20); simpan();
  if(speed>220) kategori="latihan"; /* tidak wajar untuk peringkat, XP tetap dicatat */
  const kirimAn = xp>0||kategori!=="latihan" ? Akun.kirimSkor({kategori,kpm:speed,akurasi:ak,level,xp:Math.min(xp,600)}) : Promise.resolve(false);
  duel.lanjut=lanjut;
  tungguHasil=setTimeout(()=>{ if(G!==duel||halaman!=="game") return; tampilHasil({menang,judul,pesan,bintang,speed,ak,xp,baru,lanjut,latihanBtn:o.jenis==="level"&&!menang&&!o.latihan,kategori,kirimAn}); },1100);
}
function tampilHasil(r){
  const el=$("#hasil"), duel=G; el.hidden=false; const kotak=$(".kotak",el); kotak.classList.remove("muncul"); void kotak.offsetWidth; kotak.classList.add("muncul");
  $("#rMaskot").setAttribute("class",r.menang?"senang":"sedih");
  $("#rJudul").textContent=r.judul; $("#rJudul").className=r.menang?"menang":"kalah"; $("#rPesan").textContent=r.pesan;
  $("#rBintang").hidden=!r.bintang; $("#rBintang").innerHTML=[0,1,2].map(i=>`<span class="${i<r.bintang?"isiB":""}" style="animation-delay:${.25+i*.3}s">★</span>`).join("");
  for(let i=0;i<r.bintang;i++) setTimeout(()=>SFX.main("bintang",i),300+i*300);
  const angka=[[r.speed,"","KPM"],[r.ak,"%","akurasi"],[duel.komboMax,"","kombo"],[r.xp,"","XP"]];
  $("#rAngka").innerHTML=angka.map(a=>`<div><b>0</b><span>${a[2]}</span></div>`).join("");
  const mulai=performance.now(); (function hitung(t){ const p=Math.min(1,((t||mulai)-mulai)/700); $$("#rAngka b").forEach((b,i)=>b.textContent=(i===3?"+":"")+Math.round(angka[i][0]*Math.max(0,p))+angka[i][1]); if(p<1) requestAnimationFrame(hitung); })();
  $("#rLencana").innerHTML=r.baru.map((b,i)=>`<span style="animation-delay:${1+i*.2}s">${esc(b)}</span>`).join(""); if(r.baru.length) setTimeout(()=>SFX.main("hadiah"),1100);
  const info=$("#rAkun"); info.innerHTML="";
  if(!Akun.user()) info.innerHTML=`<a href="akun.html">Daftar atau masuk</a> agar rekormu tampil di peringkat.`;
  else r.kirimAn.then(ok=>{ if(G===duel) info.innerHTML=r.kategori==="latihan"?"":ok?`Rekor tercatat. <a href="peringkat.html#${r.kategori}">Lihat peringkat</a>`:"Rekor belum terkirim. Periksa koneksimu."; });
  const L=$("#rLanjut"); L.hidden=!r.lanjut; if(r.lanjut) L.textContent=r.lanjut.teks; $("#rLatih").hidden=!r.latihanBtn;
  /* tombol baru aktif sebentar kemudian, agar Spasi/Enter yang masih diketik tidak menekannya */
  const tombol=$$(".aksi button",el); tombol.forEach(b=>b.disabled=true);
  setTimeout(()=>{ tombol.forEach(b=>b.disabled=false); if(G===duel&&!el.hidden) (r.lanjut?L:$("#rKeluar")).focus({preventScroll:true}); },900);
  if(r.menang) UI.konfeti();
}

/* ---------- pop up ---------- */
function popDuel(judul, o, keterangan, tombol){
  const c=susun(Object.assign({latihan:false},o));
  UI.dialog(`<p class="stiker">${TEMPAT[c.latar[1]]} · ${WAKTU[c.latar[0]]}</p><h3>${judul}</h3>
    <div class="vs"><figure><canvas id="vsKamu"></canvas><figcaption>${esc(Akun.user()?Akun.user().username:"Kamu")}</figcaption></figure><b>VS</b><figure><canvas id="vsLawan"></canvas><figcaption>${esc(c.lawan)}</figcaption></figure></div>
    ${keterangan}<p class="hati" aria-label="${c.nyawa} hati">${"♥".repeat(c.nyawa)}</p><div class="aksi">${tombol}</div>`);
  const mine=kostumSaya(); const mulai=performance.now();
  (function anim(t){ const a=$("#vsKamu"); if(!a||$("#dialog").hidden) return; const f=Math.floor(((t||mulai)-mulai)/900)%3;
    potret(a,mine,{pose:["siap","jab","siap"][f],t}); potret($("#vsLawan"),c.kostum,{dir:-1,pose:["siap","siap","tendang"][f],t}); setTimeout(()=>requestAnimationFrame(anim),90); })();
  $$("#isiDialog [data-go]").forEach(b=>b.onclick=()=>{ if(b.dataset.go==="latih") siapkan(Object.assign({},o,{latihan:true,latar:c.latar})); else siapkan(Object.assign({},o,{latar:c.latar}),c); });
}
function mulaiLevel(n){ const L=LEVEL[n-1];
  popDuel(`Level ${n}: lawan ${L.lawan}`,{jenis:"level",n},`<p>Ketik ${L.kata} kata dengan minimal <b>${L.kpm} KPM</b>. Salah kata menghilangkan 1 hati, dan lawan ikut menyerang.</p><p class="kecil">Kombo 6 atau lebih menangkis serangan. Kalah berarti ${n>1?"turun satu level":"mengulang level ini"}.</p>`,
    `<button class="tombol" data-go="duel" autofocus>Mulai duel</button><button class="tombol putih" data-go="latih">Latihan dulu</button>`); }
function mulaiBab(i){ const B=CERITA[i]; popDuel(`Bab ${i+1}. ${B.judul}`,{jenis:"cerita",n:i},`<p>${B.intro}</p>`,`<button class="tombol" data-go="duel" autofocus>Hadapi ${B.lawan}</button>`); }
function modeTeks(){
  UI.dialog(`<h3>Mode teks</h3><p>Pilih bacaan atau tempel teksmu sendiri.</p><div class="daftar">${TEKS.map((t,i)=>`<button class="pil gelap" data-teks="${i}">${t.judul}</button>`).join("")}</div>
   <label for="sendiri">Teks sendiri (maksimal 2000 karakter)</label><textarea id="sendiri" rows="4" maxlength="2000" placeholder="Tempel paragraf di sini"></textarea><p id="galat" class="galat" role="alert"></p><div class="aksi"><button class="tombol" data-sendiri>Ketik teks ini</button></div>`);
}
function konfirmasiKeluar(aksi){
  const berisiko=G&&!G.usai&&G.mulai&&G.o.jenis==="level"&&!G.o.latihan;
  if(!berisiko) return aksi();
  const duel=G; jeda();
  UI.dialog(`<h3>Yakin mundur?</h3><p>Duel sedang berjalan. Mundur sekarang dihitung kalah${duel.o.n>1?" dan kamu turun satu level":""}.</p><div class="aksi"><button class="tombol" id="tetap" autofocus>Lanjut bertarung</button><button class="tombol putih" id="mundur">Mundur</button></div>`,{kunci:true});
  $("#tetap").onclick=()=>{ UI.tutup(); $("#ketik").focus(); };
  $("#mundur").onclick=()=>{ UI.tutup(); const n=duel.o.n; S.gagal[n]=(S.gagal[n]||0)+1; S.posisi=Math.min(S.posisi,Math.max(1,n-1)); simpan(); aksi(); };
}
function jeda(){ if(G&&!G.usai&&G.mulai&&G.o.jenis!=="tes"){ if(!G.jedaMulai) G.jedaMulai=performance.now(); $("#tirai").hidden=false; } }

/* ---------- kejadian ---------- */
const MULAI={petualangan:()=>mulaiLevel(S.posisi),cerita:()=>mulaiBab(Math.min(S.bab,CERITA.length-1)),teks:modeTeks,tes:()=>siapkan({jenis:"tes",detik:60}),sulit:()=>siapkan({jenis:"sulit"})};
document.addEventListener("click",e=>{
  const b=e.target.closest("button"); if(!b) return; const d=b.dataset;
  if(d.level) mulaiLevel(+d.level); else if(d.bab) mulaiBab(+d.bab); else if(d.mulai) MULAI[d.mulai]();
  else if(d.teks){ const t=TEKS[+d.teks]; siapkan({jenis:"teks",teks:t.teks,judul:t.judul}); }
  else if("sendiri" in d){ const v=$("#sendiri").value.trim(); if(pecah(v).length<3){ $("#galat").textContent="Tulis minimal 3 kata."; return; } siapkan({jenis:"teks",teks:v,judul:"Teks pilihanmu"}); }
  else if(d.tab){ tabAktif=d.tab; renderCatatan(); }
});
$("#prev").onclick=()=>{ slot-=slotN(); renderBeranda(); }; $("#next").onclick=()=>{ slot+=slotN(); renderBeranda(); };
$("#setBantuan").onchange=e=>{ S.bantuan=e.target.checked; simpan(); };
const inp=$("#ketik");
inp.addEventListener("input",e=>{ ketukan(e); masuk(); });
["paste","drop"].forEach(n=>inp.addEventListener(n,e=>e.preventDefault()));
inp.addEventListener("blur",jeda);
inp.addEventListener("focus",()=>{ if(G&&G.jedaMulai){ G.jeda+=performance.now()-G.jedaMulai; G.jedaMulai=0; } $("#tirai").hidden=true; });
$("#tirai").onclick=()=>inp.focus();
$("#ulang").onclick=()=>{ if(G) konfirmasiKeluar(()=>siapkan(G.o)); };
const pulang=()=>{ buka("beranda"); scrollTo(0,0); };
$("#keluar").onclick=()=>konfirmasiKeluar(pulang); $("#rKeluar").onclick=pulang;
$("#rLanjut").onclick=()=>{ const l=G.lanjut; if(l.url) location.href=l.url; else if(l.level){ pulang(); mulaiLevel(l.level); } else if(l.bab!==undefined){ pulang(); mulaiBab(l.bab); } else siapkan(l.o); };
$("#rLatih").onclick=()=>siapkan({jenis:"level",n:G.o.n,latihan:true});
const ubahTes=()=>siapkan({jenis:"tes",detik:+$("#detik").value,sulit:!!$("#sulit").value});
$("#detik").onchange=ubahTes; $("#sulit").onchange=ubahTes;
document.addEventListener("keydown",e=>{ if(e.key==="Escape"&&halaman==="game"&&$("#dialog").hidden) $("#ulang").click(); });
$("#keyboard").innerHTML=BARIS.map((r,i)=>`<div ${i===0?'id="baris-angka"':""}>${i===3?'<kbd data-k="shift" class="lebar">Shift</kbd>':""}${[...r].map(c=>`<kbd data-k="${c==="'"?"&#39;":c}" class="j${JARI[c]}">${c}</kbd>`).join("")}${i===1?'<kbd data-k="hapus" class="lebar">⌫</kbd>':""}</div>`).join("")+'<div><kbd data-k=" " class="spasi">Spasi</kbd></div>';

/* tautan seperti index.html#main=tes atau #pelajaran=f-dan-j */
function rute(){
  const m=location.hash.match(/^#(pelajaran|main)=([\w-]+)$/); if(!m) return;
  history.replaceState(null,"",location.pathname);
  if(m[1]==="pelajaran"&&PELAJARAN.some(p=>p.id===m[2])) siapkan({jenis:"pelajaran",id:m[2]}); else if(m[1]==="main"&&MULAI[m[2]]){ buka("beranda"); MULAI[m[2]](); }
}
Arena.init($("#arena"));
buka("beranda");
Akun.onUbah(()=>{ if(halaman==="beranda"){ slot=null; renderBeranda(); } });
addEventListener("hashchange",rute);
Akun.siap.then(rute);
