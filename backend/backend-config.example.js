// Live TV FZ backend config — TEMPLATE (abhi band hai).
//
// Activation ke waqt Sir khud GitHub par is file ki copy "backend-config.js"
// bana kar neeche wali do values apne Supabase project se bharenge:
//   1) Project URL        (Supabase > Settings > API > Project URL)
//   2) anon public key    (Supabase > Settings > API > anon public)
//
// anon key public hoti hai (website mein jati hai) — lekin phir bhi chat mein
// bhejne ki zaroorat nahi, Sir khud file mein daalenge.
// "service_role" key KABHI yahan mat daalna, woh secret hai.
// Jab tak values khaali hain, site purane system (config.json publish) par
// chalti rahegi — kuch nahi tootega.
window.FZ_BACKEND_CONFIG = {
  supabaseUrl: '',
  supabaseAnonKey: ''
};
