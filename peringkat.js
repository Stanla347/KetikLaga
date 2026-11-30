"use strict";
(async () => {
  await Akun.siap;
  const KAT={level:"Petualangan",tes60:"Tes 60 detik",tes30:"Tes 30 detik",tes120:"Tes 120 detik",xp:"XP"};
  let urutan=0;
  async function tampil(){
    const kat=KAT[location.hash.slice(1)]?location.hash.slice(1):"level", n=++urutan, w=$("#papanRekor");
    $("#tabs").innerHTML=Object.entries(KAT).map(([k,v])=>`<button role="tab" data-k="${k}" aria-selected="${k===kat}">${v}</button>`).join("");
    w.innerHTML="<p>Memuat peringkat…</p>";
    let d; try{ d=await Akun.peringkat(kat); }catch(e){ if(n===urutan) w.innerHTML=`<p class="galat">Peringkat gagal dimuat: ${esc(e.message)}</p>`; return; }
    if(n!==urutan) return;
    if(!d.length){ w.innerHTML=`<p>Belum ada rekor di kategori ini. Masuk ke akunmu, <a href="./#mode">selesaikan satu duel</a>, dan jadilah yang pertama.</p>`; return; }
    const saya=Akun.user();
    const kepala=kat==="xp"?["XP","Pangkat"]:kat==="level"?["Level","KPM","Akurasi"]:["KPM","Akurasi"];
    w.innerHTML=`<div class="tabel"><table><thead><tr><th>#</th><th>Pemain</th>${kepala.map(h=>`<th>${h}</th>`).join("")}</tr></thead><tbody>${d.map((r,i)=>{ const id=r.user_id||r.id;
      const isi=kat==="xp"?[+r.xp,PANGKAT[pangkat(r.xp)]]:kat==="level"?[+r.level,+r.kpm,+r.akurasi+"%"]:[+r.kpm,+r.akurasi+"%"];
      return `<tr class="${saya&&saya.id===id?"saya":""}"><td><span class="urut u${i+1}">${i+1}</span></td><td><canvas aria-hidden="true"></canvas><button data-i="${i}">${esc(r.username)}</button></td>${isi.map(v=>`<td>${v}</td>`).join("")}</tr>`; }).join("")}</tbody></table></div>`;
    $$("canvas",w).forEach((c,i)=>potret(c,d[i].karakter,{w:36,h:36,kepala:true}));
    $$("[data-i]",w).forEach(b=>b.onclick=()=>{ const r=d[+b.dataset.i];
      UI.dialog(`<canvas id="pk" style="width:100%;height:170px"></canvas><h3>${esc(r.nama||r.username)}</h3><p class="kecil">@${esc(r.username)}${r.kota?" · "+esc(r.kota):""}</p><p>${esc(r.bio||"")}</p><p><b>${PANGKAT[pangkat(r.xp||0)]}</b> · ${+r.xp||0} XP</p>`); potret($("#pk"),r.karakter,{pose:"menang"}); });
  }
  $("#tabs").onclick=e=>{ const b=e.target.closest("[data-k]"); if(b) location.hash=b.dataset.k; };
  $("#modeInfo").hidden=Akun.online;
  addEventListener("hashchange",tampil); tampil();
})();
