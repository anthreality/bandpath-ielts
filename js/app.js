import { db } from "./supabase.js";
import { loadProgress, saveProgress } from "./store.js";
import { runLesson } from "./lesson.js";
import { stages } from "./stages/index.js";
const $ = (s) => document.querySelector(s);
let p;
const passed = (l) => (p.done[l.id] || 0) >= 70;
function home() {
  $("#stat").textContent = `${p.xp} XP`;
  $("#view").innerHTML = stages.map((s, i) => {
    const open = i === 0 || stages[i - 1].lessons.every(passed);
    return `<section class="stage"><h2>${s.title}</h2><p>Band ${s.band}. ${open ? "" : "Selesaikan tahap sebelumnya (nilai 70+)."}</p><div class="row">${s.lessons.map(l =>
      `<button data-id="${l.id}" ${open ? "" : "disabled"}>${l.title}${l.id in p.done ? ` ${p.done[l.id]}%` : ""}</button>`).join("")}</div></section>`;
  }).join("");
}
$("#view").onclick = (e) => {
  const lesson = stages.flatMap(s => s.lessons).find(l => l.id === e.target.dataset.id);
  if (lesson) runLesson($("#view"), lesson, async (score) => {
    const best = p.done[lesson.id] || 0;
    if (score > best) { p.xp += Math.round((score - best) / 5); p.done[lesson.id] = score; }
    home();
    try { await saveProgress(p); $("#msg").textContent = ""; }
    catch (err) { console.error(err); $("#msg").textContent = "Progres belum tersimpan. Cek koneksi."; }
  });
};
$("#out").onclick = async () => { await db.auth.signOut(); location.replace("/login.html"); };
const { data } = await db.auth.getSession();
if (!data.session) location.replace("/login.html");
else {
  try { p = await loadProgress(); home(); }
  catch (e) { console.error(e); $("#view").textContent = "Progres gagal dimuat. Muat ulang halaman."; }
}
