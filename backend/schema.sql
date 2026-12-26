-- Live TV FZ backend (Supabase) schema
-- Sir: ye poori file Supabase ke SQL Editor mein paste karke "Run" karna hai.
-- Is se tables banti hain. Koi password is file mein nahi hai.

create table if not exists public.fz_matches (
  id uuid primary key default gen_random_uuid(),
  tournament text not null default '',
  sport text not null default 'cricket',
  home text not null,
  away text not null,
  home_logo text not null default '',
  away_logo text not null default '',
  starts_at timestamptz,
  official_url text not null default '',
  servers jsonb not null default '[]'::jsonb,   -- [{"name":"Server 1 HD","url":"https://..."}]
  enabled boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- iptv-org / custom channels ko on-off aur order karne ke liye override.
-- channel_id wahi id hai jo site par channel ki hoti hai.
create table if not exists public.fz_channel_overrides (
  channel_id text primary key,
  enabled boolean not null default true,
  sort_order integer not null default 0,
  note text not null default '',
  updated_at timestamptz not null default now()
);

-- Site settings (notice, social links, theme waghera) ek jagah.
create table if not exists public.fz_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Channel health check ke results.
create table if not exists public.fz_health_checks (
  id bigint generated always as identity primary key,
  channel_id text not null,
  channel_name text not null default '',
  url text not null default '',
  ok boolean not null default false,
  detail text not null default '',
  checked_at timestamptz not null default now()
);

alter table public.fz_matches enable row level security;
alter table public.fz_channel_overrides enable row level security;
alter table public.fz_settings enable row level security;
alter table public.fz_health_checks enable row level security;

-- Visitors (bina login) sirf enabled matches / overrides / settings parh sakte hain.
drop policy if exists "public read enabled matches" on public.fz_matches;
create policy "public read enabled matches" on public.fz_matches
  for select to anon, authenticated using (enabled = true);

drop policy if exists "public read channel overrides" on public.fz_channel_overrides;
create policy "public read channel overrides" on public.fz_channel_overrides
  for select to anon, authenticated using (true);

drop policy if exists "public read settings" on public.fz_settings;
create policy "public read settings" on public.fz_settings
  for select to anon, authenticated using (true);

-- Sirf login kiya hua admin (Sir) likh sakta hai.
-- Zaroori: Supabase mein public sign-up band rakhein taake sirf Sir ka
-- banaya hua admin user hi login kar sake.
drop policy if exists "admin write matches" on public.fz_matches;
create policy "admin write matches" on public.fz_matches
  for all to authenticated using (true) with check (true);

drop policy if exists "admin write channel overrides" on public.fz_channel_overrides;
create policy "admin write channel overrides" on public.fz_channel_overrides
  for all to authenticated using (true) with check (true);

drop policy if exists "admin write settings" on public.fz_settings;
create policy "admin write settings" on public.fz_settings
  for all to authenticated using (true) with check (true);

drop policy if exists "admin health checks" on public.fz_health_checks;
create policy "admin health checks" on public.fz_health_checks
  for all to authenticated using (true) with check (true);

-- API roles ko ijazat (project banate waqt auto-grant band tha, is liye zaroori).
-- RLS policies upar wali hi asal hifazat hain: visitors sirf parh sakte hain,
-- likhna sirf login kiye admin ke liye hai.
grant select on public.fz_matches, public.fz_channel_overrides, public.fz_settings to anon;
grant select, insert, update, delete on public.fz_matches, public.fz_channel_overrides, public.fz_settings, public.fz_health_checks to authenticated;
