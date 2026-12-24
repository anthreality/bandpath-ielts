const { system } = require("./_skills.js");
module.exports = async (req, res) => {
  const reply = (status, body) => res.status(status).json(body);
  const { GEMINI_API_KEY, GEMINI_MODEL = "gemini-3.5-flash-lite", SUPABASE_URL, SUPABASE_KEY } = process.env;
  if (req.method !== "POST") return reply(405, { error: "Metode tidak didukung." });
  try {
    const auth = { apikey: SUPABASE_KEY, Authorization: req.headers.authorization || "" };
    const user = await fetch(`${SUPABASE_URL}/auth/v1/user`, { headers: auth });
    if (!user.ok) return reply(401, { error: "Silakan masuk ulang." });

    let input;
    try { input = typeof req.body === "string" ? JSON.parse(req.body) : req.body; } catch { return reply(400, { error: "Format salah." }); }
    const instruction = system(input?.skill);
    const text = typeof input?.text === "string" ? input.text.trim() : "";
    if (!instruction || !text || text.length > 2500) return reply(400, { error: "Pesan harus 1 sampai 2500 karakter." });

    // Kuota dihitung di database, jadi tidak bisa direset dari browser.
    const quota = await fetch(`${SUPABASE_URL}/rest/v1/rpc/use_ai_quota`, { method: "POST", headers: { ...auth, "Content-Type": "application/json" }, body: "{}" });
    if (!quota.ok) throw new Error("quota: " + await quota.text());
    if (!(await quota.json())) return reply(429, { error: "Kuota hari ini habis atau kirim terlalu cepat." });

    const ai = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": GEMINI_API_KEY },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instruction }] },
        contents: [{ role: "user", parts: [{ text }] }],
        generationConfig: { maxOutputTokens: 2000 }
      })
    });
    const data = await ai.json();
    if (!ai.ok) throw new Error(`gemini ${ai.status}: ${data.error?.message}`);
    const answer = data.candidates?.[0]?.content?.parts?.map(p => p.text || "").join("");
    return reply(200, { answer: answer || "AI tidak bisa menjawab pesan ini. Coba ubah kalimatnya." });
  } catch (e) {
    console.error("[ai]", e.message);
    return reply(500, { error: "AI sedang bermasalah. Cek log Vercel." });
  }
};
