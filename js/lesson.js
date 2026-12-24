// Menjalankan satu pelajaran. Tipe soal: pick, order, type, speak.
const clean = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim();
export function runLesson(view, lesson, done) {
  let i = 0, right = 0;
  const next = () => {
    const q = lesson.questions[i];
    if (!q) return done(Math.round(right / lesson.questions.length * 100));
    view.innerHTML = `<p>Soal ${i + 1}/${lesson.questions.length}</p><h2>${q.q}</h2><div class="row" id="opts"></div>
      <input id="ans" aria-label="Jawaban"><div class="row"><button class="btn" id="check">Periksa</button></div><p id="fb" role="status"></p>`;
    const $ = (s) => view.querySelector(s), ans = $("#ans");
    const chip = (text, fn) => { const b = document.createElement("button"); b.textContent = text; b.onclick = () => fn(b); $("#opts").append(b); };
    if (q.type === "pick") { ans.hidden = true; q.options.forEach(o => chip(o, () => ans.value = o) ); $("#opts").onclick = () => $("#fb").textContent = "Dipilih: " + ans.value; }
    if (q.type === "order") [...q.answer.split(" ")].sort(() => Math.random() - .5).forEach(w => chip(w, b => { ans.value = (ans.value + " " + w).trim(); b.disabled = true; }));
    if (q.type === "speak") chip("🎙️ Rekam", () => {
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (!SR) return $("#fb").textContent = "Browser ini tidak mendukung rekam suara. Ketik kalimatnya.";
      const r = new SR(); r.lang = "en-US";
      r.onresult = (e) => ans.value = e.results[0][0].transcript;
      r.onerror = (e) => $("#fb").textContent = "Mikrofon: " + e.error;
      r.start();
    });
    $("#check").onclick = () => {
      if (!ans.value.trim()) return;
      const ok = clean(ans.value) === clean(q.answer);
      if (ok) right++;
      $("#fb").textContent = (ok ? "Benar. " : `Jawaban: ${q.answer}. `) + (q.why || "");
      $("#check").textContent = "Lanjut";
      $("#check").onclick = () => { i++; next(); };
    };
  };
  next();
}
