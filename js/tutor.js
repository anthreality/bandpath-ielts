import { db } from "./supabase.js";
const $ = (s) => document.querySelector(s);
if (!(await db.auth.getSession()).data.session) location.replace("/login.html");
$("#tutor").onsubmit = async (e) => {
  e.preventDefault();
  const btn = e.target.querySelector("button"), out = $("#answer");
  btn.disabled = true; out.textContent = "Menunggu jawaban...";
  try {
    const { data } = await db.auth.getSession();
    const res = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + data.session.access_token },
      body: JSON.stringify({ skill: $("#skill").value, text: $("#text").value })
    });
    const body = await res.json();
    out.textContent = body.answer || body.error;
  } catch (err) { console.error(err); out.textContent = "Gagal terhubung. Coba lagi."; }
  btn.disabled = false;
};
