-- Guests sent in one RSVP share a party_id, so the dashboard can show them as one
-- response (with a drop-down of everyone in the party). Older rows keep party_id = null
-- and are shown on their own.
alter table public.guests add column if not exists party_id uuid;
create index if not exists guests_party_id_idx on public.guests (party_id);
