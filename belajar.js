"use strict";
(async () => { await Akun.siap;
  $$("[data-modul]").forEach(a=>{ const n=S.pelajaran[a.dataset.modul]||0; $("em",a).textContent=n?"★".repeat(n)+"☆".repeat(3-n):""; });
  const j=PELAJARAN.filter(p=>S.pelajaran[p.id]).length, b=PELAJARAN.find(p=>!S.pelajaran[p.id]);
  $("#kemajuan").innerHTML=`${j} dari ${PELAJARAN.length} modul selesai. `+(b?`<a href="belajar/${b.id}.html">Lanjutkan: ${esc(b.judul)}</a>`:"Semua modul tuntas!");
})();
