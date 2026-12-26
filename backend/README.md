# Live TV FZ — Backend (2nd Step) Tayyari

## Haal abhi
Backend 2026-12-26 ko **live site/admin se jud gaya hai** (Sir ne Supabase
project bana kar schema chala diya tha). Agar tables par GRANT wali ijazat
na lagi ho to schema.sql ke aakhir wali grant lines SQL Editor mein chalani
hain, warna database parhne se rok dega. Activation se ye hua:

- Asal admin login (email + password, Supabase Auth)
- Save seedha sab visitors tak — copy-config / GitHub-commit publish khatam
- Match aur channel on/off + order
- Channel health check (results database mein save)

## Files
- `schema.sql` — database tables + security rules (Supabase SQL Editor mein chalana hai)
- `backend-config.example.js` — config template (Sir khud values bharenge)
- `live-tv-backend.js` — site/admin ke liye backend client (config khaali ho to band rehta hai)

## Sir ke steps (mobile par, ek ek karke)
1. Browser mein **supabase.com** kholein → **Start your project** → GitHub ya
   email se free account banayein. (Password sirf Sir ke paas rahega, chat mein kabhi nahi bhejna.)
2. **New project** dabayein → naam `live-tv-fz` rakhein → ek mazboot database
   password rakhein aur apne paas mehfooz likh lein → region qareebi wala chunein → **Create new project**.
3. Project ban jaye to left menu mein **SQL Editor** kholein → **New query** →
   is repo ki `backend/schema.sql` ka poora text paste karein → **Run** dabayein.
   "Success" aana chahiye.
4. Left menu **Authentication** → **Users** → **Add user** → apna email aur ek
   mazboot password rakhein (yehi admin login hoga). Phir
   **Authentication → Sign In / Providers → Email** mein **Allow new users to
   sign up** band (off) kar dein, taake koi aur account na bana sake.
5. **Settings → API** kholein. Wahan do cheezein hain: **Project URL** aur
   **anon public** key. Ye dono Sir khud GitHub par `backend/backend-config.js`
   file bana kar `backend-config.example.js` ki tarah bharenge (Muse step by
   step batayega). **service_role** key kabhi kahin nahi daalni, chat mein bhi nahi.
6. Sir bas Muse ko itna batayein: **"Supabase ho gaya"** — phir Muse site aur
   admin ko backend se jod kar test karke live karega. Tab tak purana system
   waisa hi chalta rahega.

## Security note
Visitors sirf enabled matches/settings parh sakte hain; likhna sirf login
kiye hue admin ke liye hai (schema.sql ki policies). Admin password ab
public code mein nahi rahega — woh Supabase ke paas mehfooz hoga.
