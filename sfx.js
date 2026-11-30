"use strict";
/* Efek suara dibuat langsung dengan WebAudio, tanpa file audio. */
const SFX = (() => {
  let ac, bising, aktif = true;
  try { aktif = localStorage.getItem("ketiklaga-suara") !== "0"; } catch(e){}
  function ctx(){ ac = ac || new (window.AudioContext||window.webkitAudioContext)(); if(ac.state==="suspended") ac.resume(); return ac; }
  function nada(f, d=.08, o={}){
    const a=ctx(), t=a.currentTime+(o.t||0), os=a.createOscillator(), g=a.createGain();
    os.type=o.tipe||"triangle"; os.frequency.setValueAtTime(f,t); if(o.ke) os.frequency.exponentialRampToValueAtTime(o.ke,t+d);
    g.gain.setValueAtTime(o.v||.07,t); g.gain.exponentialRampToValueAtTime(.0001,t+d); os.connect(g).connect(a.destination); os.start(t); os.stop(t+d+.02);
  }
  function desis(d=.12, o={}){
    const a=ctx(), t=a.currentTime+(o.t||0);
    if(!bising){ bising=a.createBuffer(1,a.sampleRate,a.sampleRate); const x=bising.getChannelData(0); for(let i=0;i<x.length;i++) x[i]=Math.random()*2-1; }
    const s=a.createBufferSource(), f=a.createBiquadFilter(), g=a.createGain(); s.buffer=bising;
    f.type=o.tipe||"lowpass"; f.frequency.setValueAtTime(o.f||900,t); if(o.ke) f.frequency.exponentialRampToValueAtTime(o.ke,t+d);
    g.gain.setValueAtTime(o.v||.18,t); g.gain.exponentialRampToValueAtTime(.0001,t+d); s.connect(f).connect(g).connect(a.destination); s.start(t); s.stop(t+d+.02);
  }
  const urut = (arr, jeda, o) => arr.forEach((f,i)=>nada(f,.16,Object.assign({t:i*jeda},o)));
  const S = {
    klik: () => nada(520,.05,{ke:760}),
    buka: () => { nada(330,.12,{ke:660}); nada(880,.08,{t:.08,v:.05}); },
    tutup: () => nada(520,.1,{ke:260,v:.05}),
    ketik: (n=0) => nada(360+Math.min(n,20)*20,.035,{tipe:"square",v:.025}),
    keliru: () => nada(140,.09,{tipe:"sawtooth",v:.05}),
    pukul: () => { desis(.09,{f:1400,ke:200}); nada(180,.09,{ke:70,v:.12}); },
    tendang: () => { desis(.14,{tipe:"bandpass",f:400,ke:2400,v:.14}); nada(130,.14,{t:.06,ke:50,v:.16}); },
    jurus: () => { nada(220,.5,{tipe:"sawtooth",ke:1400,v:.06}); desis(.45,{tipe:"bandpass",f:300,ke:3000,v:.12}); },
    awas: () => urut([740,740],.12,{tipe:"square",v:.025}),
    kena: () => { desis(.16,{f:700,ke:100,v:.22}); nada(110,.2,{tipe:"sawtooth",ke:55,v:.08}); },
    tangkis: () => { nada(1500,.12,{tipe:"square",v:.04}); nada(2200,.16,{t:.02,v:.05}); },
    hati: () => urut([400,300,200],.1,{tipe:"square",v:.05}),
    menang: () => { urut([523,659,784,1047,784,1047],.12,{tipe:"square",v:.045}); desis(.5,{t:.6,tipe:"highpass",f:3000,v:.06}); },
    kalah: () => urut([392,330,262,196],.18,{tipe:"sawtooth",v:.05}),
    bintang: (i=0) => { nada(880*Math.pow(1.26,i),.22,{v:.08}); nada(1760*Math.pow(1.26,i),.18,{t:.04,v:.04}); },
    hadiah: () => urut([784,988,1175,1568],.07,{v:.06})
  };
  return {
    main(n, arg){ if(!aktif) return; try{ S[n] && S[n](arg); }catch(e){} },
    get aktif(){ return aktif; },
    ganti(){ aktif=!aktif; try{ localStorage.setItem("ketiklaga-suara", aktif?"1":"0"); }catch(e){} if(aktif) this.main("klik"); return aktif; }
  };
})();
