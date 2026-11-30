"use strict";
/* Akun, progres, dan peringkat.
   ONLINE bila supabaseUrl & supabaseKey diisi; selain itu LOKAL (data hanya di browser ini). */
const AKAR = new URL(".", document.currentScript.src).href;
const baca = (k,d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch(e){ return d; } };
const tulis = (k,v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch(e){ return false; } };
const progresAwal = () => ({posisi:1, bintang:{}, bab:0, pelajaran:{}, xp:0, riwayat:[], sulit:{}, gagal:{}, lencana:[], hari:"", beruntun:0, harian:0, bantuan:true, karakter:null, ubah:0});
const kunciP = id => "ketiklaga-p-" + (id||"tamu");
function muatLokal(id){
  let d = baca(kunciP(id), null);
  if(!d && !id) d = baca("ketiklaga-v1", null); /* progres dari versi pertama */
  return d;
}
let S = Object.assign(progresAwal(), muatLokal(null)||{});
const POLA_USER = /^[a-z0-9_]{3,20}$/;
const NAMA_SOSIAL = {google:"Google", facebook:"Facebook", github:"GitHub", discord:"Discord"};
/* galat dari penyedia login dikirim lewat alamat; simpan sebelum dibersihkan */
const GALAT_SOSIAL = new URLSearchParams(location.search).get("error_description") || new URLSearchParams(location.hash.slice(1)).get("error_description");
const gagal = m => { throw new Error(m); };

const Akun = (() => {
  const K = window.KONFIG || {};
  const online = !!(K.supabaseUrl && K.supabaseKey);
  let saya = null, db = null, tunggu = null; const pendengar = [];
  const kabari = () => pendengar.forEach(f=>f(saya));
  function pakaiProgres(id, awan){
    let d = muatLokal(id);
    if(awan && (!d || (awan.ubah||0) > (d.ubah||0))) d = awan;
    S = Object.assign(progresAwal(), d||{});
    if(id) tulis(kunciP(id), S);
  }
  function simpan(){
    S.ubah = Date.now(); tulis(kunciP(saya&&saya.id), S);
    if(online && saya){ clearTimeout(tunggu); tunggu = setTimeout(kirimProgres, 1200); }
  }
  async function kirimProgres(){ clearTimeout(tunggu); tunggu=null; if(online&&saya) await db.from("progres").upsert({user_id:saya.id, data:S, diubah:new Date().toISOString()}); }
  addEventListener("pagehide", ()=>{ if(tunggu) kirimProgres(); });

  /* ================= MODE LOKAL ================= */
  const gudang = () => baca("ketiklaga-akun", {users:[], sesi:null, skor:[]});
  const simpanG = g => { if(!tulis("ketiklaga-akun", g)) gagal("Browser menolak menyimpan data. Matikan mode privat lalu coba lagi."); };
  async function sidik(sandi, garam){
    const e=new TextEncoder(), k=await crypto.subtle.importKey("raw",e.encode(sandi),"PBKDF2",false,["deriveBits"]);
    const b=await crypto.subtle.deriveBits({name:"PBKDF2",salt:e.encode(garam),iterations:100000,hash:"SHA-256"},k,256);
    return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  }
  const publik = u => ({id:u.id,email:u.email,username:u.username,nama:u.nama,bio:u.bio||"",kota:u.kota||"",karakter:u.karakter||null,xp:u.xp||0,dibuat:u.dibuat});
  const lokal = {
    async awal(){ const g=gudang(), u=g.users.find(u=>u.id===g.sesi); if(u){ saya=publik(u); pakaiProgres(u.id); } },
    async daftar({email,sandi,username,nama}){
      const g=gudang(); if(g.users.some(u=>u.email===email)) gagal("Email ini sudah terdaftar di browser ini. Silakan masuk.");
      if(g.users.some(u=>u.username===username)) gagal("Username sudah dipakai. Pilih yang lain.");
      const id="l"+Date.now().toString(36)+Math.random().toString(36).slice(2,7), garam=Math.random().toString(36).slice(2);
      const tamu = Object.assign({}, S);
      g.users.push({id,email,username,nama,garam,hash:await sidik(sandi,garam),xp:tamu.xp,karakter:tamu.karakter,dibuat:new Date().toISOString()}); g.sesi=id; simpanG(g);
      tulis(kunciP(id), tamu); hapusTamu(); await this.awal(); return {};
    },
    async masuk(email,sandi){ const g=gudang(), u=g.users.find(u=>u.email===email); if(!u || u.hash!==await sidik(sandi,u.garam)) gagal("Email atau kata sandi salah."); g.sesi=u.id; simpanG(g); await this.awal(); },
    async keluar(){ const g=gudang(); g.sesi=null; simpanG(g); },
    async simpanProfil(f){ const g=gudang(), u=g.users.find(u=>u.id===saya.id); if(f.username && g.users.some(x=>x.username===f.username&&x.id!==u.id)) gagal("Username sudah dipakai."); Object.assign(u,f); simpanG(g); saya=publik(u); },
    async gantiSandi(baru){ const g=gudang(), u=g.users.find(u=>u.id===saya.id); u.hash=await sidik(baru,u.garam); simpanG(g); },
    async lupaSandi(){ gagal("Reset kata sandi lewat email hanya tersedia di mode online."); },
    async sosial(p){ gagal(`Masuk dengan ${NAMA_SOSIAL[p]} belum aktif. Pengelola situs perlu menghubungkan server akun terlebih dahulu. Sementara itu, gunakan email.`); },
    async hapusAkun(){ const g=gudang(); g.users=g.users.filter(u=>u.id!==saya.id); g.skor=g.skor.filter(s=>s.user_id!==saya.id); g.sesi=null; simpanG(g); try{localStorage.removeItem(kunciP(saya.id));}catch(e){} },
    async kirimSkor(s){ const g=gudang(), u=g.users.find(u=>u.id===saya.id); u.xp=(u.xp||0)+s.xp; saya.xp=u.xp; if(s.kategori!=="latihan") g.skor.push(Object.assign({user_id:saya.id,dibuat:new Date().toISOString()},s)); g.skor=g.skor.slice(-500); simpanG(g); },
    async peringkat(kat){
      const g=gudang();
      if(kat==="xp") return g.users.map(publik).sort((a,b)=>b.xp-a.xp);
      const terbaik={}; g.skor.filter(s=>s.kategori===kat).forEach(s=>{ const b=terbaik[s.user_id]; if(!b || s.level>b.level || (s.level===b.level&&s.kpm>b.kpm)) terbaik[s.user_id]=s; });
      return Object.values(terbaik).sort((a,b)=>b.level-a.level||b.kpm-a.kpm).map(s=>{ const u=g.users.find(u=>u.id===s.user_id); return Object.assign(publik(u),s); });
    }
  };
  function hapusTamu(){ try{ localStorage.removeItem(kunciP()); localStorage.removeItem("ketiklaga-v1"); }catch(e){} }

  /* ================= MODE ONLINE (Supabase) ================= */
  const terjemah = e => {
    const m=(e&&e.message)||String(e);
    if(/Invalid login/i.test(m)) return "Email atau kata sandi salah.";
    if(/already registered|already been registered/i.test(m)) return "Email ini sudah terdaftar. Silakan masuk.";
    if(/not confirmed/i.test(m)) return "Email belum dikonfirmasi. Cek kotak masuk atau folder spam.";
    if(/rate limit|too many/i.test(m)) return "Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.";
    if(/not authorized/i.test(m)) return "Server email belum diatur. Admin perlu mengatur SMTP atau mematikan konfirmasi email.";
    if(/duplicate|unique/i.test(m)) return "Username sudah dipakai.";
    if(/fetch|network/i.test(m)) return "Server akun tidak dapat dihubungi. Periksa koneksi lalu coba lagi.";
    return m;
  };
  const cek = r => { if(r.error) gagal(terjemah(r.error)); return r.data; };
  const muatPustaka = () => new Promise((ok,no)=>{ if(window.supabase) return ok(); const s=document.createElement("script"); s.src=AKAR+"vendor/supabase.js"; s.onload=ok; s.onerror=()=>no(new Error("Pustaka akun gagal dimuat.")); document.head.appendChild(s); });
  async function muatSaya(user){
    if(!user){ saya=null; pakaiProgres(null); return; }
    const p = cek(await db.from("profiles").select("*").eq("id",user.id).single());
    saya = Object.assign({email:user.email}, p);
    const aw = cek(await db.from("progres").select("data").eq("user_id",user.id).maybeSingle());
    const adaTamu = muatLokal(null);
    if(!aw && !muatLokal(user.id) && adaTamu){ /* akun baru: bawa progres tamu */
      tulis(kunciP(user.id), adaTamu); pakaiProgres(user.id); hapusTamu();
      if(S.xp) { const r = await db.rpc("klaim_xp_tamu",{p_xp:Math.round(S.xp)}); if(!r.error) saya.xp = r.data; }
      await kirimProgres();
    } else pakaiProgres(user.id, aw && aw.data);
    S.xp = Math.max(S.xp, saya.xp);
    if(!saya.karakter && S.karakter){ const r = await db.from("profiles").update({karakter:S.karakter}).eq("id",user.id); if(!r.error) saya.karakter = S.karakter; }
  }
  const awan = {
    async awal(){
      await muatPustaka(); db = window.supabase.createClient(K.supabaseUrl, K.supabaseKey);
      db.auth.onAuthStateChange((ev)=>{ if(ev==="PASSWORD_RECOVERY"){ Akun.pemulihan=true; setTimeout(()=>dispatchEvent(new Event("pemulihan")),0); } });
      const {data} = await db.auth.getSession(); if(data.session) await muatSaya(data.session.user);
    },
    async daftar({email,sandi,username,nama}){
      const ada = cek(await db.from("profiles").select("id").eq("username",username).maybeSingle()); if(ada) gagal("Username sudah dipakai. Pilih yang lain.");
      const d = cek(await db.auth.signUp({email,password:sandi,options:{data:{username,nama},emailRedirectTo:AKAR+"akun.html"}}));
      if(!d.session) return {konfirmasi:true}; await muatSaya(d.user); return {};
    },
    async masuk(email,sandi){ const d=cek(await db.auth.signInWithPassword({email,password:sandi})); await muatSaya(d.user); },
    async keluar(){ await kirimProgres(); await db.auth.signOut(); pakaiProgres(null); },
    async simpanProfil(f){ const p=cek(await db.from("profiles").update(f).eq("id",saya.id).select().single()); saya=Object.assign({email:saya.email},p); },
    async gantiSandi(baru){ cek(await db.auth.updateUser({password:baru})); },
    async lupaSandi(email){ cek(await db.auth.resetPasswordForEmail(email,{redirectTo:AKAR+"akun.html"})); },
    async sosial(p){
      /* cek dulu apakah penyedia sudah diaktifkan, agar pengguna tidak terlempar ke halaman galat */
      let aktif=null; try{ const r=await fetch(K.supabaseUrl+"/auth/v1/settings",{headers:{apikey:K.supabaseKey}}); if(r.ok) aktif=(await r.json()).external; }catch(e){}
      if(aktif && !aktif[p]) gagal(`Masuk dengan ${NAMA_SOSIAL[p]} belum diaktifkan oleh pengelola situs.`);
      cek(await db.auth.signInWithOAuth({provider:p, options:{redirectTo:AKAR+"akun.html"}}));
    },
    async hapusAkun(){ cek(await db.rpc("hapus_akun")); try{localStorage.removeItem(kunciP(saya.id));}catch(e){} await db.auth.signOut({scope:"local"}); pakaiProgres(null); },
    async kirimSkor(s){ saya.xp = cek(await db.rpc("kirim_skor",{p_kategori:s.kategori,p_kpm:s.kpm,p_akurasi:s.akurasi,p_level:s.level,p_xp:s.xp})); },
    async peringkat(kat){
      if(kat==="xp") return cek(await db.from("profiles").select("*").order("xp",{ascending:false}).limit(50));
      return cek(await db.from("peringkat").select("*").eq("kategori",kat).order("level",{ascending:false}).order("kpm",{ascending:false}).limit(50));
    }
  };

  const B = online ? awan : lokal;
  const A = {
    online, pemulihan:false, galat:"",
    user: () => saya,
    onUbah: f => pendengar.push(f),
    simpan,
    async daftar(f){ const r=await B.daftar(f); kabari(); return r; },
    async masuk(e,s){ await B.masuk(e,s); kabari(); },
    async keluar(){ await B.keluar(); saya=null; pakaiProgres(null); kabari(); },
    async simpanProfil(f){ await B.simpanProfil(f); kabari(); },
    gantiSandi: s => B.gantiSandi(s), lupaSandi: e => B.lupaSandi(e), sosial: p => B.sosial(p),
    async hapusAkun(){ await B.hapusAkun(); saya=null; pakaiProgres(null); kabari(); },
    async kirimSkor(s){ if(!saya) return false; try{ await B.kirimSkor(s); return true; }catch(e){ console.warn(e); return false; } },
    peringkat: k => B.peringkat(k)
  };
  A.siap = B.awal().catch(e=>{ A.galat=terjemah(e); console.warn(e); }).then(kabari);
  return A;
})();
