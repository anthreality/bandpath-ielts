import { db } from "./supabase.js";
// RLS membatasi setiap pengguna ke barisnya sendiri.
export async function loadProgress() {
  const { data, error } = await db.from("progress").select("xp,done").maybeSingle();
  if (error) throw error;
  return data || { xp: 0, done: {} };
}
export async function saveProgress({ xp, done }) {
  const { data } = await db.auth.getSession();
  const { error } = await db.from("progress").upsert({ user_id: data.session.user.id, xp, done });
  if (error) throw error;
}
