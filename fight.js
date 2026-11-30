"use strict";
/* Stickman, kostum, latar, dan arena duel. Koordinat pose: kaki di y=0, menghadap kanan. */
const P = (...a) => a;
const POSE = {
  siap:   P(4,-104, 0,-90, -4,-50, -12,-70, 10,-80, 16,-68, 28,-86, -18,-26, -24,0, 14,-26, 22,0),
  jab:    P(16,-102, 10,-89, -2,-50, -10,-72, 6,-82, 36,-86, 62,-88, -18,-26, -32,0, 20,-26, 28,0),
  hook:   P(18,-100, 10,-87, -2,-49, 34,-84, 60,-78, -4,-68, 12,-80, -18,-24, -30,0, 20,-26, 30,0),
  tendang:P(-14,-101, -12,-87, -2,-50, -30,-72, -20,-90, 10,-70, 20,-90, 28,-56, 62,-64, -8,-26, -12,0),
  terbang:P(-18,-104, -14,-91, 0,-60, -32,-80, -44,-92, -4,-74, 14,-92, 32,-60, 66,-56, -14,-40, -32,-26),
  jurus:  P(12,-98, 6,-86, -6,-48, 24,-72, 44,-70, 26,-66, 46,-64, -26,-26, -38,0, 20,-26, 30,0),
  tangkis:P(-6,-100, -6,-87, -8,-48, 14,-72, 18,-100, 18,-66, 26,-92, -24,-26, -30,0, 10,-26, 16,0),
  sakit:  P(-26,-96, -18,-84, -4,-48, -32,-66, -44,-80, -2,-62, -14,-48, -16,-24, -20,0, 12,-24, 14,0),
  ko:     P(-70,-8, -56,-9, -18,-10, -58,-2, -80,-2, -40,-22, -26,-4, 4,-22, 24,-2, 10,-6, 40,-4),
  menang: P(0,-108, 0,-93, 0,-52, -22,-102, -26,-128, 22,-102, 26,-128, -12,-26, -18,0, 12,-26, 18,0)
};
function rapikanKostum(k){
  const o = Object.assign({}, KOSTUM_AWAL, k||{});
  if(!/^#[0-9a-f]{6}$/i.test(o.warna)) o.warna = KOSTUM_AWAL.warna;
  ["kepala","aksesori","senjata"].forEach(j=>{ if(!KOSTUM[j].some(i=>i[0]===o[j])) o[j]=KOSTUM_AWAL[j]; });
  return o;
}
function gambarOrang(c, x, y, s, dir, p, kostum, t=0, ko=false){
  const k = rapikanKostum(kostum), w = k.warna;
  const q = i => [x + p[i]*s*dir, y + p[i+1]*s];
  c.save(); c.lineCap = c.lineJoin = "round";
  c.fillStyle="rgba(0,0,0,.16)"; c.beginPath(); c.ellipse(x,y+3,38*s,6*s,0,0,6.283); c.fill();
  const line = (warna, tebal, ...pts) => { c.strokeStyle=warna; c.lineWidth=tebal*s; c.beginPath(); pts.forEach(([a,b],n)=>n?c.lineTo(a,b):c.moveTo(a,b)); c.stroke(); };
  const poly = (warna, ...pts) => { c.fillStyle=warna; c.beginPath(); pts.forEach(([a,b],n)=>n?c.lineTo(a,b):c.moveTo(a,b)); c.closePath(); c.fill(); };
  const [hx,hy]=q(0), [nx,ny]=q(2), [px,py]=q(4), r=14*s;
  const h = (dx,dy) => [hx+dx*s*dir, hy+dy*s];
  const goyang = Math.sin(t/110)*4;
  if(k.aksesori==="jubah") poly("#c92a2a",[nx,ny],[nx-(34+goyang)*s*dir,py+6*s],[px-(14-goyang)*s*dir,py+22*s],[px,py]);
  const garis = (a,b) => { line("rgba(255,255,255,.75)",11,...a.map(q)); line(w,b,...a.map(q)); };
  garis([2,4],8); garis([2,6,8],7); garis([4,14,16],7); garis([4,18,20],7); garis([2,10,12],7);
  if(k.aksesori==="sabuk"){ line("#ffc300",8,[px-8*s,py-3*s],[px+8*s,py-3*s]); c.fillStyle="#fff3bf"; c.beginPath(); c.arc(px,py-3*s,4*s,0,6.283); c.fill(); }
  if(k.aksesori==="syal"){ line("#fa5252",7,[nx-7*s,ny+2*s],[nx+7*s,ny+2*s]); line("#fa5252",5,[nx-4*s*dir,ny+2*s],[nx-26*s*dir,ny+(10+goyang)*s]); }
  c.fillStyle="#fff"; c.beginPath(); c.arc(hx,hy,r+2*s,0,6.283); c.fill();
  c.fillStyle=w; c.beginPath(); c.arc(hx,hy,r,0,6.283); c.fill();
  c.fillStyle="#fff"; c.fillRect(hx+(4*dir-2)*s, hy-1*s, 4*s, (ko?1.5:5)*s);
  switch(k.kepala){
    case "ikat": line(dir===1?"#ffc300":"#fff",4,h(-13,-6),h(13,-6)); line(dir===1?"#ffc300":"#fff",4,h(-13,-6),h(-28,-1+goyang)); break;
    case "topi": c.fillStyle="#e03131"; c.beginPath(); c.arc(hx,hy-5*s,13*s,Math.PI,0); c.fill(); line("#e03131",5,h(2,-6),h(24,-5)); break;
    case "caping": poly("#d9a441",h(-27,-6),h(0,-28),h(27,-6)); line("#8d6420",2,h(-27,-6),h(27,-6)); break;
    case "blangkon": c.fillStyle="#6f4518"; c.beginPath(); c.arc(hx,hy-5*s,14*s,Math.PI,0); c.fill(); line("#e9c46a",2,h(-13,-8),h(13,-8)); c.fillStyle="#6f4518"; c.beginPath(); c.arc(...h(-15,-4),6*s,0,6.283); c.fill(); break;
    case "ninja": poly("#212529",h(-15,1),h(15,1),h(11,13),h(-11,13)); line("#212529",5,h(-13,-8),h(13,-8)); line("#212529",4,h(-13,-8),h(-27,-12+goyang)); break;
    case "bajak": poly("#212529",h(-24,-7),h(-12,-24),h(0,-17),h(12,-24),h(24,-7)); c.fillStyle="#fff"; c.beginPath(); c.arc(...h(0,-13),3.5*s,0,6.283); c.fill(); break;
    case "penyihir": poly("#5f3dc4",h(-23,-7),h(-8,-14),h(-6,-40),h(10,-14),h(23,-7)); c.fillStyle="#ffe066"; c.beginPath(); c.arc(...h(-1,-20),3*s,0,6.283); c.fill(); break;
    case "helm": c.fillStyle="#adb5bd"; c.beginPath(); c.arc(hx,hy-2*s,17*s,Math.PI,0); c.fill(); line("#495057",3,h(-17,-2),h(17,-2)); line("#e03131",6,h(0,-19),h(-12,-27)); break;
    case "mahkota": poly("#ffc300",h(-13,-9),h(-15,-26),h(-6,-17),h(0,-29),h(6,-17),h(15,-26),h(13,-9)); break;
  }
  if(k.aksesori==="kacamata"){ c.strokeStyle="#ffd43b"; c.lineWidth=2.5*s; [h(0,1),h(10,1)].forEach(([a,b])=>{c.beginPath();c.arc(a,b,4.5*s,0,6.283);c.stroke();}); }
  if(k.senjata!=="kosong"){
    const [ex,ey]=q(10), [gx,gy]=q(12);
    c.translate(gx,gy); c.scale(dir,1);
    c.rotate(Math.atan2(gy-ey,(gx-ex)*dir) - (ko?0:.55));
    const L=(warna,tebal,x1,x2)=>line(warna,tebal,[x1*s,0],[x2*s,0]);
    if(k.senjata==="tongkat"){ L("#8f6b1f",6,-30,52); [-8,18,40].forEach(i=>line("#5c4310",2,[i*s,-4*s],[i*s,4*s])); }
    if(k.senjata==="pedang"){ L("#6f4518",6,-8,6); line("#6f4518",5,[8*s,-9*s],[8*s,9*s]); poly("#d9b98a",[10*s,-4*s],[48*s,-3*s],[58*s,0],[48*s,3*s],[10*s,4*s]); }
    if(k.senjata==="kuas"){ L("#8d5b3a",5,-10,36); poly("#212529",[36*s,-7*s],[62*s,0],[36*s,7*s]); }
    if(k.senjata==="palu"){ L("#8d5b3a",5,-8,38); c.fillStyle="#868e96"; c.fillRect(34*s,-15*s,18*s,30*s); }
    if(k.senjata==="tombak"){ L("#8d5b3a",4,-36,52); poly("#ced4da",[50*s,-7*s],[70*s,0],[50*s,7*s]); }
    if(k.senjata==="petir"){ line("#ffe066",9,[4*s,0],[24*s,-6*s],[30*s,4*s],[58*s,-3*s]); line("#fff",3,[4*s,0],[24*s,-6*s],[30*s,4*s],[58*s,-3*s]); }
  }
  c.restore();
}
/* potret kecil untuk profil, peringkat, dan pop up */
function potret(cv, kostum, o={}){
  const d=Math.min(devicePixelRatio||1,2), w=o.w||cv.clientWidth||cv.width, h=o.h||cv.clientHeight||cv.height;
  cv.width=w*d; cv.height=h*d; const c=cv.getContext("2d"); c.setTransform(d,0,0,d,0,0); c.clearRect(0,0,w,h);
  if(o.kepala){ const s=h/58; gambarOrang(c, w/2-4*s*(o.dir||1), h*.62+104*s, s, o.dir||1, POSE.siap, kostum, o.t||0); }
  else { const s=Math.min(w/150,h/160); gambarOrang(c, w/2, h-8, s, o.dir||1, POSE[o.pose||"siap"], kostum, o.t||0); }
}

const LANGIT = {pagi:["#ffd9c0","#fff4dd","#9ad59a","#69b97a","#e9c46a"], siang:["#a9e2ff","#eafaff","#8fd18a","#55ad63","#e9c46a"],
  sore:["#ff8f70","#ffd98e","#c07a8e","#8a5578","#d89a5b"], malam:["#0d1840","#2b3d78","#24487a","#18325c","#6d6a75"], hujan:["#6c7f93","#b3c2cf","#5f8b80","#41695f","#b09a68"]};

const Arena = (() => {
  let cv, ctx, W=800, H=240, last=0, shake=0, flash=0, latar=["siang","bukit"];
  let bits=[], texts=[], balls=[], tunda=[];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mk = (dir,kostum) => ({dir, kostum, pose:POSE.siap.slice(), target:"siap", hold:0, lunge:0, lungeT:0, hp:1, ko:false, awas:0});
  let hero=mk(1), foe=mk(-1), pressure=0, names=["Kamu","Lawan"];
  function resize(){ if(!cv) return; const r=cv.getBoundingClientRect(), d=Math.min(devicePixelRatio||1,2); if(!r.width) return;
    W=r.width; H=r.height; cv.width=W*d; cv.height=H*d; ctx.setTransform(d,0,0,d,0,0); }
  const scale = () => Math.min(1.25, Math.max(.6, Math.min(W/620, H/200)));
  const baseX = f => f.dir===1 ? W*.27 : W*.73 - pressure*(W*.46 - 90*scale());
  const act = (f,name,time,lunge) => { if(f.ko) return; f.target=name; f.hold=time; f.lungeT=lunge; };
  const burst = (x,y,color,n) => { for(let i=0;i<n;i++){ const a=Math.random()*6.283, v=60+Math.random()*220; bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-60,l:.5,color}); } };
  const say = (text,color) => { texts=[{text,x:W/2,y:78,l:.9,color}]; };
  const reach = () => Math.max(0, Math.abs(baseX(foe)-baseX(hero)) - 78*scale());
  const dada = f => [baseX(f), H-34-66*scale()];
  let sisi=0;
  function latarGambar(t){
    const [w,tp]=latar, g=LANGIT[w];
    const gr=ctx.createLinearGradient(0,0,0,H); gr.addColorStop(0,g[0]); gr.addColorStop(1,g[1]); ctx.fillStyle=gr; ctx.fillRect(-20,-20,W+40,H+40);
    const bulat=(x,y,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,6.283);ctx.fill();};
    const poli=(c,...p)=>{ctx.fillStyle=c;ctx.beginPath();p.forEach(([a,b],n)=>n?ctx.lineTo(a,b):ctx.moveTo(a,b));ctx.fill();};
    if(w==="malam"){ for(let i=0;i<46;i++){ ctx.globalAlpha=.4+.6*Math.abs(Math.sin(i+(calm?0:t/700))); bulat((i*137.5)%W,(i*53)%(H*.6),1.4,"#fff"); } ctx.globalAlpha=1; bulat(W*.56,66,20,"#fff3bf"); bulat(W*.56+9,60,17,g[0]); }
    if(w==="pagi") bulat(W*.4,H-78,30,"#ffd43b");
    if(w==="siang") bulat(W*.58,60,19,"#ffd43b");
    if(w==="sore") bulat(W*.62,H-80,36,"#ffe066");
    if(w!=="malam"){ const wc=w==="hujan"?"#dbe3ea":"#fff"; for(let i=0;i<(w==="hujan"?6:3);i++){ const x=((i*.37*W+(calm?0:t*.006*(i%3+1)))%(W+120))-60, y=54+(i%3)*17; bulat(x,y,14,wc); bulat(x+16,y-7,17,wc); bulat(x+34,y,13,wc); } }
    const hill=(c,h,off,n,amp=26)=>{ ctx.fillStyle=c; ctx.beginPath(); ctx.moveTo(-20,H); for(let x=-20;x<=W+20;x+=10) ctx.lineTo(x,H-h-Math.sin(x/W*n+off)*amp); ctx.lineTo(W+20,H); ctx.fill(); };
    const y=H-34;
    if(tp==="bukit"){ hill(g[2],68,1,7); hill(g[3],42,3.4,10); }
    if(tp==="hutan"){ hill(g[2],70,2,6,14); for(let i=0;i<W/46+1;i++){ const x=i*46+(i%2)*10, h=62+(i*29)%48; ctx.fillStyle="#6f4a2f"; ctx.fillRect(x-3,y-18,6,20); poli(g[3],[x-24,y-14],[x,y-h],[x+24,y-14]); } }
    if(tp==="pantai"){ ctx.fillStyle=w==="malam"?"#1b4f7a":w==="sore"?"#d9707a":"#2bb3d6"; ctx.fillRect(-20,H-84,W+40,60); ctx.strokeStyle="rgba(255,255,255,.7)"; ctx.lineWidth=2; for(let i=0;i<9;i++){ const x=(i*131+(calm?0:t*.02))%W, yy=H-76+(i%3)*14; ctx.beginPath(); ctx.moveTo(x,yy); ctx.quadraticCurveTo(x+10,yy-6,x+20,yy); ctx.stroke(); }
      [W*.07,W*.93].forEach(x=>{ ctx.strokeStyle="#7a5230"; ctx.lineWidth=7; ctx.beginPath(); ctx.moveTo(x,y); ctx.quadraticCurveTo(x+14,y-50,x+4,y-92); ctx.stroke(); [[-38,10],[-26,-18],[4,-26],[30,-12],[36,12]].forEach(([a,b])=>poli(g[3],[x+4,y-92],[x+4+a*.5,y-102+b*.5],[x+4+a,y-92+b])); }); }
    if(tp==="kota"){ for(let i=0;i<W/52+1;i++){ const x=i*52, h=56+(i*47)%70; ctx.fillStyle=i%2?g[2]:g[3]; ctx.fillRect(x,y-h,44,h); ctx.fillStyle=w==="malam"||w==="sore"?"#ffe066":"rgba(255,255,255,.65)"; for(let a=0;a<3;a++) for(let b=0;b<Math.floor(h/18)-1;b++) if((i+a*3+b*5)%4) ctx.fillRect(x+7+a*12,y-h+8+b*17,6,8); } }
    if(tp==="gunung"){ [[.18,128,.28],[.52,150,.3],[.88,118,.26]].forEach(([c,h,l],i)=>{ const x=W*c, lb=W*l; poli(i%2?g[3]:g[2],[x-lb,y],[x,y-h],[x+lb,y]); poli("#f1f7fb",[x-lb*.2,y-h*.8],[x,y-h],[x+lb*.2,y-h*.8],[x+lb*.06,y-h*.74],[x-lb*.07,y-h*.82]); });
      ctx.fillStyle="rgba(255,255,255,.35)"; ctx.fillRect(-20,y-40,W+40,18); }
    if(tp==="menara"){ hill(g[2],54,.4,8,16); const x=W*.5; ctx.fillStyle=g[3]; ctx.fillRect(x-32,y-120,64,120); for(let i=0;i<3;i++) poli("#a5472f",[x-50+i*8,y-62-i*32],[x,y-86-i*32],[x+50-i*8,y-62-i*32]); ctx.fillStyle="#ffe066"; ctx.fillRect(x-8,y-48,16,20); }
    ctx.fillStyle=g[4]; ctx.fillRect(-20,H-36,W+40,56); ctx.fillStyle="rgba(0,0,0,.12)"; ctx.fillRect(-20,H-36,W+40,4);
    if(w==="hujan"){ ctx.strokeStyle="rgba(230,245,255,.65)"; ctx.lineWidth=1.5; ctx.beginPath(); for(let i=0;i<70;i++){ const x=(i*97+(calm?0:t*.12))%(W+40)-20, yy=(i*61+(calm?0:t*.45))%H; ctx.moveTo(x,yy); ctx.lineTo(x-4,yy+12); } ctx.stroke(); }
  }
  function bar(x,w,v,name,right,color){
    ctx.fillStyle="rgba(255,255,255,.85)"; ctx.fillRect(x,14,w,12); ctx.fillStyle=color; ctx.fillRect(right?x+w*(1-v):x,14,w*Math.max(0,v),12);
    ctx.strokeStyle="#14324a"; ctx.lineWidth=2; ctx.strokeRect(x,14,w,12);
    ctx.font="800 13px 'Baloo 2', sans-serif"; ctx.textAlign=right?"right":"left"; ctx.lineWidth=4; ctx.strokeStyle="#fff";
    ctx.strokeText(name,right?x+w:x,43); ctx.fillStyle="#14324a"; ctx.fillText(name,right?x+w:x,43);
  }
  function loop(t){
    requestAnimationFrame(loop);
    const dt=Math.min(.05,(t-last)/1000||.016); last=t;
    if(!cv.offsetParent) return;
    ctx.save();
    if(shake>.3&&!calm) ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake); shake*=Math.pow(.002,dt);
    latarGambar(t);
    for(const f of [hero,foe]){
      if(f.hold>0){ f.hold-=dt; if(f.hold<=0&&!f.ko){ f.target="siap"; f.lungeT=0; } }
      const k=1-Math.pow(.000001,dt); f.pose=f.pose.map((v,i)=>v+(POSE[f.target][i]-v)*k); f.lunge+=(f.lungeT-f.lunge)*k;
      const bob=(f.target==="siap"&&!calm)?Math.sin(t/190+(f.dir>0?0:2))*2.5:0;
      const p=f.pose.map((v,i)=>i%2&&(i<16||i===19)?v+bob:v);
      gambarOrang(ctx, baseX(f)+f.lunge*f.dir, H-34, scale(), f.dir, p, f.kostum, t, f.ko);
      if(f.awas>0){ f.awas-=dt; const x=baseX(f), y=H-34-150*scale()+Math.sin(t/60)*3; ctx.fillStyle="#ffd43b"; ctx.beginPath(); ctx.arc(x,Math.max(62,y),13,0,6.283); ctx.fill(); ctx.fillStyle="#c92a2a"; ctx.font="800 20px sans-serif"; ctx.textAlign="center"; ctx.fillText("!",x,Math.max(62,y)+7); }
    }
    balls=balls.filter(b=>{ b.x+=W*1.5*dt*b.dir; ctx.fillStyle=b.luar; ctx.beginPath(); ctx.arc(b.x,b.y,20*scale()*b.r,0,6.283); ctx.fill(); ctx.fillStyle="#fff8dc"; ctx.beginPath(); ctx.arc(b.x,b.y,10*scale()*b.r,0,6.283); ctx.fill();
      if((b.x-baseX(b.ke))*b.dir>=0){ b.sampai(); return false; } return true; });
    bits=bits.filter(b=>{ b.l-=dt; b.x+=b.vx*dt; b.y+=b.vy*dt; b.vy+=420*dt; ctx.fillStyle=b.color; ctx.fillRect(b.x-2.5,b.y-2.5,5,5); return b.l>0; });
    texts=texts.filter(o=>{ o.l-=dt; o.y-=22*dt; ctx.globalAlpha=Math.max(0,Math.min(1,o.l*2)); ctx.font="800 21px 'Baloo 2', sans-serif"; ctx.textAlign="center"; ctx.lineWidth=5; ctx.strokeStyle="#fff"; ctx.strokeText(o.text,o.x,o.y); ctx.fillStyle=o.color; ctx.fillText(o.text,o.x,o.y); ctx.globalAlpha=1; return o.l>0; });
    ctx.restore();
    const bw=Math.min(250,W*.38); bar(14,bw,hero.hp,names[0],false,hero.hp>.35?"#12b886":"#f59f00"); bar(W-14-bw,bw,foe.hp,names[1],true,"#fa5252");
    if(flash>0){ flash-=dt; ctx.fillStyle=`rgba(224,49,49,${Math.max(0,flash)})`; ctx.fillRect(0,0,W,H); }
  }
  return {
    init(canvas){ cv=canvas; ctx=cv.getContext("2d"); addEventListener("resize",resize); if(window.ResizeObserver) new ResizeObserver(resize).observe(cv); requestAnimationFrame(loop); },
    reset(o){ tunda.forEach(clearTimeout); tunda=[]; hero=mk(1,o.hero); foe=mk(-1,o.foe); names=[o.nama||"Kamu",o.lawan]; latar=o.latar; pressure=0; bits=[]; texts=[]; balls=[]; shake=flash=0; resize(); },
    key(){ sisi^=1; act(hero,sisi?"jab":"hook",.12,14*scale()); },
    hit(combo,sisaLawan){
      foe.hp=Math.max(0,sisaLawan);
      if(combo&&combo%10===0){ act(hero,"jurus",.45,0); SFX.main("jurus"); say("JURUS KILAT!","#e67700");
        const [x,y]=dada(hero); balls.push({x:x+40*scale(),y,dir:1,r:1.2,ke:foe,luar:"rgba(255,183,3,.6)",sampai:()=>{ burst(...dada(foe),"#ffb703",30); shake=10; act(foe,"sakit",.45,-34); SFX.main("tendang"); }}); return; }
      const m=combo%5===0?"terbang":(combo%2?"tendang":"jab");
      act(hero,m,.24,reach()); act(foe,"sakit",.24,-14); SFX.main(m==="jab"?"pukul":"tendang");
      burst(baseX(foe)-6,H-34-(m==="jab"?86:60)*scale(),"#ffb703",m==="terbang"?22:10); shake=m==="terbang"?7:3;
      if(combo>=3) say(combo+"x KOMBO","#087f5b");
    },
    /* lawan menyerang: beri tanda dulu, lalu panggil sampai() saat mengenai */
    serang(sampai){
      if(foe.ko) return; foe.awas=.55; SFX.main("awas");
      tunda.push(setTimeout(()=>{ if(foe.ko||hero.ko) return;
        if(Math.random()<.4){ act(foe,"jurus",.35,0); const [x,y]=dada(foe); balls.push({x:x-40*scale(),y,dir:-1,r:.7,ke:hero,luar:"rgba(250,82,82,.65)",sampai}); }
        else { act(foe,Math.random()<.5?"jab":"tendang",.32,reach()); tunda.push(setTimeout(sampai,130)); }
      },550));
    },
    terkena(hp,blok){
      if(blok){ act(hero,"tangkis",.35,-6); SFX.main("tangkis"); burst(baseX(hero)+24,H-34-80*scale(),"#4dabf7",14); say("TANGKIS!","#1864ab"); return; }
      hero.hp=Math.max(0,hp); act(hero,"sakit",.3,-18); SFX.main("kena"); burst(baseX(hero)+8,H-34-70*scale(),"#e03131",10); shake=5; flash=.12;
    },
    hurt(teks){ act(foe,"tendang",.3,reach()); act(hero,"sakit",.4,-26); burst(baseX(hero)+8,H-34-70*scale(),"#e03131",16); shake=9; flash=.25; SFX.main("kena"); say(teks||"AWAS, SALAH!","#c92a2a"); },
    nyawa(v){ hero.hp=v; },
    pressure(v){ pressure=Math.max(0,Math.min(1,v)); },
    finish(menang){
      tunda.forEach(clearTimeout); tunda=[]; balls=[]; foe.awas=0;
      const w=menang?hero:foe, l=menang?foe:hero;
      if(!menang) act(foe,"terbang",.4,reach());
      burst(...dada(l),menang?"#ffb703":"#e03131",32); shake=11; l.hp=0; l.ko=true; l.target="ko"; l.lungeT=-30;
      tunda.push(setTimeout(()=>{ w.target="menang"; w.hold=99; w.lungeT=0; },420));
      say(menang?"MENANG!":"K.O.",menang?"#087f5b":"#c92a2a");
    }
  };
})();
