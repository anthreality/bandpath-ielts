# BandPath (Supabase + Vercel)
1. Supabase: buat project, jalankan supabase.sql di SQL Editor.
2. Isi js/config.js dengan Project URL dan publishable (anon) key.
3. Vercel: push ke GitHub, Add New > Project, Framework Preset "Other", tanpa build command.
4. Supabase > Authentication > URL Configuration: Site URL = domain Vercel, Redirect URLs = domain-anda/app.html.
5. Google Cloud: buat OAuth Client ID (Web). Authorized redirect URI = callback URL dari Supabase > Authentication > Providers > Google. Tempel Client ID dan Secret di sana, lalu aktifkan.

## Cari bug
Login: js/auth.js. Simpan progres: js/store.js. Soal: js/stages/stageN.js. Mesin kuis: js/lesson.js.

## AI Tutor
1. Buat API key di https://aistudio.google.com (Get API key).
2. Vercel > Environment variables: GEMINI_API_KEY, SUPABASE_URL, SUPABASE_KEY (publishable/anon), opsional GEMINI_MODEL. Lalu deploy ulang.
3. Jalankan supabase.sql. Jika tabel progress sudah ada, jalankan hanya bagian "Kuota AI".
Skill dan batasan: api/_skills.js. Error AI: Logs di Vercel.
Paket gratis Gemini dapat memakai prompt untuk memperbaiki produk Google, jadi beri tahu pengguna agar tidak mengirim data pribadi.
