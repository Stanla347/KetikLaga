"use strict";
/* Bagian bersama semua halaman: header, suara, pop up, toast, konfeti, monetisasi. */
const $ = (s,e=document) => e.querySelector(s), $$ = (s,e=document) => [...e.querySelectorAll(s)];
const esc = t => String(t??"").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const PANGKAT = ["Pemula","Perintis","Pendekar","Jawara","Maestro","Legenda"];
const pangkat = xp => Math.min(PANGKAT.length-1, Math.floor(xp/800));
const kostumSaya = () => rapikanKostum((Akun.user()&&Akun.user().karakter) || S.karakter);

const UI = (() => {
  let sebelum = null;
  function dialog(html, o={}){
    const d=$("#dialog"); if(d.hidden) sebelum=document.activeElement;
    $("#isiDialog").innerHTML=html; d.hidden=false; d.dataset.kunci=o.kunci?"1":""; $("#tutupDialog").hidden=!!o.kunci;
    const k=$(".kotak",d); k.classList.remove("muncul"); void k.offsetWidth; k.classList.add("muncul"); SFX.main("buka");
    const b=$("#isiDialog [autofocus]")||$("#isiDialog button, #isiDialog input, #isiDialog a"); if(b && !o.tanpaFokus) b.focus({preventScroll:true});
  }
  function tutup(){ if($("#dialog").hidden) return; $("#dialog").hidden=true; SFX.main("tutup"); if(sebelum&&sebelum.isConnected) sebelum.focus({preventScroll:true}); }
  function toast(teks, jenis=""){ const t=document.createElement("div"); t.className="toast "+jenis; t.textContent=teks; $("#toasts").appendChild(t); setTimeout(()=>t.remove(),4200); }
  function konfeti(){
    if(matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const c=document.createElement("canvas"); c.className="konfeti"; c.width=innerWidth; c.height=innerHeight; document.body.appendChild(c); const x=c.getContext("2d");
    const w=["#ffc300","#12b886","#ff7f27","#1c7ed6","#e64980"], p=Array.from({length:140},(_,i)=>({x:innerWidth/2,y:innerHeight*.45,vx:(Math.random()-.5)*14,vy:-Math.random()*14-3,w:w[i%5],r:Math.random()*6}));
    let n=0; (function f(){ x.clearRect(0,0,c.width,c.height); p.forEach(q=>{ q.x+=q.vx; q.y+=q.vy; q.vy+=.38; q.vx*=.99; q.r+=.2; x.save(); x.translate(q.x,q.y); x.rotate(q.r); x.fillStyle=q.w; x.fillRect(-5,-3,10,6); x.restore(); }); if(++n<110) requestAnimationFrame(f); else c.remove(); })();
  }
  function header(){
    const homePath=new URL(AKAR).pathname;
    const currentPath=location.pathname.replace(/index\.html$/,"");
    const hash=location.hash;
    $$("#menu a").forEach(a=>{
      const target=new URL(a.getAttribute("href"),location.href);
      if(!target.hash||target.pathname.replace(/index\.html$/,"")!==homePath) return;
      if(currentPath===homePath&&hash===target.hash) a.setAttribute("aria-current","page");
      else a.removeAttribute("aria-current");
    });
    const u=Akun.user(), el=$("#akunNav"); if(!el) return;
    el.innerHTML = u ? `<a class="chip" href="${AKAR}profil.html"><canvas width="34" height="34" aria-hidden="true"></canvas><span>${esc(u.username)}<small>${S.xp} XP</small></span></a>` : `<a class="pil gelap" href="${AKAR}akun.html">Masuk / Daftar</a>`;
    if(u) potret($("canvas",el), kostumSaya(), {w:34,h:34,kepala:true});
  }
  const ikonSuara = on => `<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="${on?"M15.5 9a4.5 4.5 0 0 1 0 6M18.500 6.5a8.500 8.500 0 0 1 0 11":"M16 9.500l5 5M21 9.500l-5 5"}"/></svg>`;
  function tombolSuara(){ $$(".suara").forEach(b=>{ b.innerHTML=ikonSuara(SFX.aktif); b.setAttribute("aria-label",SFX.aktif?"Matikan suara":"Nyalakan suara"); b.setAttribute("aria-pressed",SFX.aktif); }); }
  function skrip(src, attr={}){ const s=document.createElement("script"); s.async=true; s.src=src; Object.entries(attr).forEach(([k,v])=>s.setAttribute(k,v)); document.head.appendChild(s); }
  function monetisasi(){
    const K=window.KONFIG||{}, https=v=>/^https:\/\//.test(v||"");
    if(/^ca-pub-\d+$/.test(K.adsenseClient)){
      const tampilkanIklan=el=>{
        const slot=(K.adsenseSlot||{})[el.dataset.slot];
        el.innerHTML=`<small>Iklan</small><ins class="adsbygoogle" style="display:block" data-ad-client="${esc(K.adsenseClient)}" data-ad-slot="${esc(slot)}" data-ad-format="auto" data-full-width-responsive="true"></ins>`;
        if(!$('script[src*="adsbygoogle.js"]')) skrip("https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client="+K.adsenseClient,{crossorigin:"anonymous"});
        (window.adsbygoogle=window.adsbygoogle||[]).push({});
      };
      const observer="IntersectionObserver" in window ? new IntersectionObserver(entries=>{
        entries.forEach(entry=>{ if(entry.isIntersecting){ observer.unobserve(entry.target); tampilkanIklan(entry.target); } });
      },{rootMargin:"200px 0px"}) : null;
      $$(".iklan").forEach(el=>{ const slot=(K.adsenseSlot||{})[el.dataset.slot]; if(!slot || !el.parentElement.offsetParent) return; el.hidden=false;
        if(observer) observer.observe(el); else tampilkanIklan(el); });
    }
    const sp=K.sponsor||{};
    if(https(sp.gambar)&&https(sp.tautan)) $$(".sponsor").forEach(el=>{ el.hidden=false; el.innerHTML=`<small>Sponsor</small><a href="${esc(sp.tautan)}" target="_blank" rel="sponsored noopener"><img src="${esc(sp.gambar)}" alt="${esc(sp.teks||"Sponsor")}" loading="lazy"></a>`; });
    if(https(K.donasiUrl)) $$(".donasi").forEach(el=>{ el.hidden=false; el.href=K.donasiUrl; });
    if(/^G-[A-Z0-9]+$/.test(K.analyticsId)){ skrip("https://www.googletagmanager.com/gtag/js?id="+K.analyticsId); window.dataLayer=window.dataLayer||[]; const g=function(){dataLayer.push(arguments);}; g("js",new Date()); g("config",K.analyticsId); }
    $$(".kontak").forEach(el=>el.textContent=K.emailKontak||"(email kontak belum diisi pengelola)");
  }
  document.addEventListener("click", e=>{
    const b=e.target.closest("button, a.tombol, a.pil, nav a, summary"); if(!b) return;
    if(b.classList.contains("suara")){ SFX.ganti(); tombolSuara(); return; }
    if(b.id==="tombolMenu") $("#menu").classList.toggle("buka");
    if(b.id==="tutupDialog"){ tutup(); return; }
    if(b.id==="atas") scrollTo({top:0,behavior:"smooth"});
    SFX.main("klik");
  });
  document.addEventListener("keydown", e=>{ if(e.key==="Escape" && !$("#dialog").hidden && !$("#dialog").dataset.kunci){ e.stopImmediatePropagation(); tutup(); } });
  addEventListener("hashchange",header);
  tombolSuara(); monetisasi();
  Akun.onUbah(header); Akun.siap.then(()=>{ if(Akun.galat) toast(Akun.galat,"buruk"); });
  return {dialog,tutup,toast,konfeti,header};
})();
