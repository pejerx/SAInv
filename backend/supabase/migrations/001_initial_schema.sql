-- Silver Wedding Invitation database
-- Run this script in Supabase Dashboard > SQL Editor.

create table if not exists public.invitation_settings (
  id integer primary key default 1 check (id = 1),
  content jsonb not null default '{}'::jsonb,
  rsvp jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.guests (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  email text,
  phone text,
  attending boolean not null default true,
  party_size integer not null default 1 check (party_size >= 0 and party_size <= 20),
  meal text,
  dietary text,
  message text,
  created_at timestamptz not null default now()
);

alter table public.invitation_settings enable row level security;
alter table public.guests enable row level security;

-- Guests can view the published invitation settings.
drop policy if exists "Public can read invitation settings" on public.invitation_settings;
create policy "Public can read invitation settings"
on public.invitation_settings for select to anon, authenticated using (true);

-- Only signed-in dashboard users can change invitation settings.
drop policy if exists "Authenticated users can insert invitation settings" on public.invitation_settings;
create policy "Authenticated users can insert invitation settings"
on public.invitation_settings for insert to authenticated with check (true);
drop policy if exists "Authenticated users can update invitation settings" on public.invitation_settings;
create policy "Authenticated users can update invitation settings"
on public.invitation_settings for update to authenticated using (true) with check (true);

-- Guests can submit an RSVP without creating an account.
drop policy if exists "Anyone can submit an RSVP" on public.guests;
create policy "Anyone can submit an RSVP"
on public.guests for insert to anon, authenticated with check (true);

-- Only signed-in dashboard users can view or manage guest records.
drop policy if exists "Authenticated users can read guests" on public.guests;
create policy "Authenticated users can read guests"
on public.guests for select to authenticated using (true);
drop policy if exists "Authenticated users can update guests" on public.guests;
create policy "Authenticated users can update guests"
on public.guests for update to authenticated using (true) with check (true);
drop policy if exists "Authenticated users can delete guests" on public.guests;
create policy "Authenticated users can delete guests"
on public.guests for delete to authenticated using (true);

-- Enable realtime for live dashboard updates.
alter publication supabase_realtime add table public.invitation_settings;
alter publication supabase_realtime add table public.guests;
