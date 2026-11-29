-- Run this in Supabase Dashboard > SQL Editor (after 001_initial_schema.sql).
-- Safe to run more than once.

-- 1) The single settings row the app reads and updates (id = 1).
--    Empty content/rsvp simply fall back to the defaults in src/shared/utils/defaults.js.
insert into public.invitation_settings (id, content, rsvp)
values (1, '{}'::jsonb, '{}'::jsonb)
on conflict (id) do nothing;

-- 2) Public storage bucket for the moving-gallery photos.
insert into storage.buckets (id, name, public)
values ('invitation-photos', 'invitation-photos', true)
on conflict (id) do update set public = true;

-- Anyone can open a photo by its public URL. Only signed-in dashboard users can manage files.
drop policy if exists "Authenticated users can view invitation photos" on storage.objects;
create policy "Authenticated users can view invitation photos"
on storage.objects for select to authenticated using (bucket_id = 'invitation-photos');

drop policy if exists "Authenticated users can upload invitation photos" on storage.objects;
create policy "Authenticated users can upload invitation photos"
on storage.objects for insert to authenticated with check (bucket_id = 'invitation-photos');

drop policy if exists "Authenticated users can update invitation photos" on storage.objects;
create policy "Authenticated users can update invitation photos"
on storage.objects for update to authenticated
using (bucket_id = 'invitation-photos') with check (bucket_id = 'invitation-photos');

drop policy if exists "Authenticated users can delete invitation photos" on storage.objects;
create policy "Authenticated users can delete invitation photos"
on storage.objects for delete to authenticated using (bucket_id = 'invitation-photos');
