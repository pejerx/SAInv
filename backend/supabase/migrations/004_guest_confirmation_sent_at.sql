-- When the RSVP confirmation email was sent (by the rsvp-confirmation Edge Function),
-- so each RSVP gets exactly one email.
alter table public.guests add column if not exists confirmation_sent_at timestamptz;
