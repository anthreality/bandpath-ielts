import { db } from "./supabase.js";
const form = document.querySelector("form"), msg = document.querySelector("#msg");
const redirect = location.origin + "/app.html";
async function run(task) {
  msg.textContent = "";
  try {
    const { data, error } = await task();
    if (error) throw error;
    return data;
  } catch (e) { console.error("[auth]", e); msg.textContent = "Gagal: " + e.message; }
}
document.querySelector("#google").onclick = () =>
  run(() => db.auth.signInWithOAuth({ provider: "google", options: { redirectTo: redirect } }));
form.onsubmit = async (e) => {
  e.preventDefault();
  const { email, password, name } = Object.fromEntries(new FormData(form));
  const data = await run(() => form.id === "login"
    ? db.auth.signInWithPassword({ email, password })
    : db.auth.signUp({ email, password, options: { data: { name }, emailRedirectTo: redirect } }));
  if (!data) return;
  if (data.session) location.href = redirect;
  else msg.textContent = "Cek email Anda untuk konfirmasi pendaftaran.";
};
