// Supabase Edge Function: rsvp-confirmation
// ---------------------------------------------------------------------------
// Called by the invitation right after a guest sends the RSVP form. It emails the guest
// a confirmation (Gmail, Yahoo, Outlook ... any address) through EmailJS (emailjs.com),
// which sends it from your own Gmail account.
//
// Settings (Supabase Dashboard > Edge Functions > Secrets):
//   EMAILJS_SERVICE_ID   EmailJS > Email Services > your Gmail service > Service ID   required
//   EMAILJS_TEMPLATE_ID  EmailJS > Email Templates > your template > Template ID       required
//   EMAILJS_PUBLIC_KEY   EmailJS > Account > Public Key                               required
//   EMAILJS_PRIVATE_KEY  EmailJS > Account > Private Key                              required
//   SITE_URL             public website address, e.g. https://xyz.vercel.app          optional
//                        (needed for the flower pictures and the "View invitation" button)
// The EmailJS template must use: To Email = {{to_email}}, Subject = {{subject}},
// Content = {{{html}}} (three braces, so the designed email is not shown as code).
// Until the four EMAILJS_ settings are set, the function does nothing and the RSVP
// still works normally.
//
// Safety: it only emails an RSVP that was just sent (last 30 minutes), only once per
// RSVP (guests.confirmation_sent_at), and at most MAX_PER_HOUR emails per hour in total.
// ---------------------------------------------------------------------------
import { createClient } from 'npm:@supabase/supabase-js@2';

const MAX_PER_HOUR = 60;
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });

const esc = (v: unknown = '') => String(v ?? '')
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const EMAIL = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

type Guest = { id: string; full_name: string; email: string | null; attending: boolean; created_at: string };
// deno-lint-ignore no-explicit-any
type Content = Record<string, any>;

const SERIF = "Georgia,'Times New Roman',Times,serif";
const SCRIPT = "'Great Vibes','Snell Roundhand','Brush Script MT','Segoe Script',cursive";
const INK = '#3b2a25';
const ACCENT = '#c4664c';
const CARD = '#fdf0e6';

function eventFacts(c: Content) {
  const parsed = new Date(c.scheduleDate || c.dateLabel || 'December 21, 2026');
  const date = Number.isNaN(parsed.getTime())
    ? String(c.dateLabel || '')
    : parsed.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const schedule = Array.isArray(c.schedule) ? c.schedule : [];
  const start = String(schedule[0]?.time || '').split(/[–-]/)[0].trim();
  const end = String(schedule.at(-1)?.time || '').split(/[–-]/).pop()?.trim() || '';
  // Fall back to the invitation's default details when the dashboard has not saved them.
  const time = (start && end && start !== end ? `${start} – ${end}` : start) || '11:00 AM – 3:00 PM';
  const venue = c.venue || {};
  return {
    date,
    time,
    venueName: venue.name || 'Garden of Envy',
    venueAddress: venue.address || 'The Gallery, Pope John Paul II Avenue, Mabolo, Cebu City',
  };
}

function buildEmail(c: Content, guests: Guest[], site: string) {
  const lead = guests[0];
  const attending = lead.attending;
  const names = c.ticket?.line1 || `${c.nameTwo || 'Rexie'} & ${c.nameOne || 'Sherry'}`;
  const first = lead.full_name.trim().split(/\s+/)[0].slice(0, 40);
  const { date, time, venueName, venueAddress } = eventFacts(c);
  const img = (file: string) => `${site}/email/${file}`;
  const people = guests.map((g) => g.full_name.trim().slice(0, 80));

  const subject = attending
    ? `Your RSVP is confirmed: ${names}'s Vow Renewal & Silver Anniversary`
    : `We received your RSVP: ${names}'s Vow Renewal & Silver Anniversary`;

  // One centred line per detail (icon in front when the pictures are available).
  const fact = (icon: string, alt: string, main: string, sub = '') => `
      <tr>
        <td align="center" style="padding:6px 0;text-align:center;font-family:${SERIF};font-size:18px;line-height:24px;color:${INK};">${site ? `<img src="${img(icon)}" width="20" height="20" alt="${alt}" style="display:inline-block;width:20px;height:20px;border:0;vertical-align:-3px;margin-right:8px;" />` : ''}${esc(main)}${sub ? `<br /><span style="font-size:15px;line-height:22px;color:#6b574e;">${esc(sub)}</span>` : ''}</td>
      </tr>`;

  const letter = attending
    ? `Thank you for confirming! We are so happy you&rsquo;ll be celebrating our 25 years of love with us. Here is the reply we received:`
    : `Thank you for letting us know. We&rsquo;ll truly miss you, but we completely understand. You&rsquo;ll be in our hearts on our special day.`;

  // "Attending · Party of N" card: thin border, sprig on top, heading between two lines,
  // a ticked circle before every name and a leafy branch in the bottom-right corner.
  const line = '<div style="border-top:1px solid #c98a6f;height:1px;line-height:1px;font-size:1px;">&nbsp;</div>';
  const partyBox = attending ? `
  <tr>
    <td class="pad" style="padding:22px 36px 0;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#fbe8df" style="width:100%;background:#fbe8df;border:1px solid #efcbb9;border-radius:16px;">
        <tr>
          <td align="center" style="padding:${site ? '14px' : '20px'} 18px 0;text-align:center;">
            ${site ? `<img src="${img('leaf-sprig.png')}" width="40" height="26" alt="" style="display:block;width:40px;height:26px;border:0;margin:0 auto 6px;" />` : ''}
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="ln" width="16%" valign="middle" style="width:16%;">${line}</td>
                <td class="ph" align="center" valign="middle" style="padding:0 12px;font-family:${SERIF};font-size:15px;line-height:22px;font-weight:bold;letter-spacing:4px;text-transform:uppercase;color:#b4573b;text-align:center;">Attending &middot; Party&nbsp;of&nbsp;${people.length}</td>
                <td class="ln" width="16%" valign="middle" style="width:16%;">${line}</td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:12px 0 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td class="sp" width="20%" style="width:20%;">&nbsp;</td>
                <td valign="top" style="padding:0 0 20px;">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;">
                    ${people.map((p) => `
                    <tr>
                      <td width="30" valign="middle" style="width:30px;padding:5px 0;">
                        <div style="width:30px;height:30px;line-height:30px;border-radius:15px;background:#f8d3c2;text-align:center;font-family:Arial,sans-serif;font-size:15px;font-weight:bold;color:#b4573b;">&#10003;</div>
                      </td>
                      <td valign="middle" style="padding:5px 0 5px 14px;font-family:${SERIF};font-size:20px;line-height:26px;color:${INK};text-align:left;">${esc(p)}</td>
                    </tr>`).join('')}
                  </table>
                </td>
                <td width="20%" valign="bottom" align="right" style="width:20%;padding:0 8px 6px 0;">
                  ${site ? `<img src="${img('leaf-branch.png')}" width="96" alt="" style="display:block;width:100%;max-width:96px;height:auto;border:0;margin-left:auto;" />` : '&nbsp;'}
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </td>
  </tr>` : '';

  const button = site ? `
  <tr>
    <td align="center" style="padding:24px 24px 0;">
      <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;">
        <tr><td align="center" bgcolor="${ACCENT}" style="background:${ACCENT};border-radius:30px;">
          <a href="${esc(site)}/invitation" target="_blank" style="display:inline-block;padding:14px 40px;font-family:${SERIF};font-size:19px;line-height:24px;color:#ffffff;text-decoration:none;border-radius:30px;">View the Invitation</a>
        </td></tr>
      </table>
    </td>
  </tr>` : '';

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${esc(subject)}</title>
<link href="https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap" rel="stylesheet" />
<style>@media (max-width:480px){.names{font-size:40px !important;line-height:44px !important;}.pad{padding-left:20px !important;padding-right:20px !important;}.ph{font-size:12px !important;letter-spacing:2px !important;padding:0 6px !important;}.ln{display:none !important;}.sp{width:6% !important;}}</style>
</head>
<body style="margin:0;padding:0;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${attending ? 'See you on' : 'We will miss you on'} ${esc(date)}.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" style="padding:24px 10px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="${CARD}" style="width:100%;max-width:600px;background:${CARD};border-radius:18px;overflow:hidden;">
  <tr><td style="padding:0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      ${site ? `<td width="36%" valign="top" style="width:36%;padding:0;"><img src="${img('flower-left.png')}" width="216" alt="" style="display:block;width:100%;max-width:216px;height:auto;border:0;" /></td>` : ''}
      <td valign="middle" align="center" style="padding:${site ? '26px 24px 0 6px' : '36px 24px 0'};text-align:center;">
        <div style="font-family:${SERIF};font-size:13px;letter-spacing:5px;text-transform:uppercase;color:${ACCENT};">${attending ? 'RSVP Confirmed' : 'RSVP Received'}</div>
        <div class="names" style="font-family:${SCRIPT};font-size:52px;line-height:58px;color:#b4573b;padding-top:10px;">${esc(names)}&rsquo;s</div>
      </td>
    </tr></table>
  </td></tr>
  <tr><td class="pad" style="padding:6px 36px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td align="center" bgcolor="#f8d8c5" style="background:#f8d8c5;border-radius:4px;padding:11px 14px;font-family:${SERIF};font-size:13px;line-height:19px;letter-spacing:2px;text-transform:uppercase;color:#a4543b;text-align:center;">Wedding Vow Renewal &amp; Silver Wedding Anniversary</td>
    </tr></table>
  </td></tr>
  <tr><td class="pad" align="center" style="padding:28px 44px 0;text-align:center;">
    <div style="font-family:${SERIF};font-size:23px;line-height:30px;color:${INK};">Dear ${esc(first)},</div>
    <p style="margin:14px 0 0;font-family:${SERIF};font-size:17px;line-height:27px;color:#4a3a33;">${letter}</p>
  </td></tr>
  ${partyBox}
  <tr><td align="center" style="padding:22px 24px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" align="center" style="width:100%;margin:0 auto;">
      ${fact('icon-calendar.png', 'Date', date)}${time ? fact('icon-clock.png', 'Time', time) : ''}${fact('icon-pin.png', 'Venue', venueName, venueAddress)}
    </table>
  </td></tr>
  ${button}
  <tr><td class="pad" align="center" style="padding:22px 44px 0;text-align:center;">
    <p style="margin:0;font-family:${SERIF};font-size:15px;line-height:24px;color:#6b574e;">Need to change your reply? Simply reply to this email and let us know.</p>
  </td></tr>
  <tr><td style="padding:14px 0 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td valign="middle" align="center" style="padding:8px 4px 24px 24px;text-align:center;">
        <p style="margin:0;font-family:${SERIF};font-style:italic;font-size:17px;line-height:26px;color:#4a3a33;">With love and gratitude,<br />${esc(names)}</p>
        ${site ? `<img src="${img('sprig.png')}" width="96" alt="" style="display:block;width:96px;height:auto;border:0;margin:14px auto 0;" />` : ''}
      </td>
      ${site ? `<td width="36%" valign="bottom" align="right" style="width:36%;padding:0;"><img src="${img('flower-right.png')}" width="216" alt="" style="display:block;width:100%;max-width:216px;height:auto;border:0;margin-left:auto;" /></td>` : ''}
    </tr></table>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;

  const text = [
    attending ? 'RSVP CONFIRMED' : 'RSVP RECEIVED',
    `${names}'s Wedding Vow Renewal & Silver Wedding Anniversary`,
    '',
    `Dear ${first},`,
    attending
      ? "Thank you for confirming! We are so happy you'll be celebrating our 25 years of love with us."
      : "Thank you for letting us know. We'll truly miss you, but we completely understand.",
    ...(attending ? ['', `Attending (party of ${people.length}):`, ...people.map((p) => `- ${p}`)] : []),
    '',
    date, time, [venueName, venueAddress].filter(Boolean).join(', '),
    ...(site ? ['', `Invitation: ${site}/invitation`] : []),
    '',
    'Need to change your reply? Simply reply to this email.',
    '',
    `With love and gratitude, ${names}`,
  ].join('\n');

  return { subject, html, text };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ sent: false, reason: 'method' }, 405);

  let partyId = '';
  try { partyId = String((await req.json())?.party_id || ''); } catch { /* bad body */ }
  if (!UUID.test(partyId)) return json({ sent: false, reason: 'bad request' }, 400);

  const emailjs = {
    service_id: Deno.env.get('EMAILJS_SERVICE_ID'),
    template_id: Deno.env.get('EMAILJS_TEMPLATE_ID'),
    user_id: Deno.env.get('EMAILJS_PUBLIC_KEY'),
    accessToken: Deno.env.get('EMAILJS_PRIVATE_KEY'),
  };
  if (Object.values(emailjs).some((v) => !v)) return json({ sent: false, reason: 'email sending is not set up yet' });
  const site = (Deno.env.get('SITE_URL') || '').replace(/\/+$/, '');

  const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, {
    auth: { persistSession: false },
  });

  // Overall limit, so the form can't be used to send lots of email.
  const hourAgo = new Date(Date.now() - 60 * 60 * 1000).toISOString();
  const { count } = await db.from('guests').select('party_id', { count: 'exact', head: true }).gte('confirmation_sent_at', hourAgo);
  if ((count || 0) >= MAX_PER_HOUR * 4) return json({ sent: false, reason: 'busy, try later' }, 429);

  // Claim the RSVP: mark its rows as emailed. A second call finds nothing left to claim.
  const now = new Date().toISOString();
  // (created_at comes from the guest's phone, whose clock may be a few minutes off)
  const recent = new Date(Date.now() - 30 * 60 * 1000).toISOString();
  const soon = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const { data: claimed, error } = await db.from('guests')
    .update({ confirmation_sent_at: now })
    .eq('party_id', partyId).is('confirmation_sent_at', null).gte('created_at', recent).lte('created_at', soon)
    .select('id, full_name, email, attending, created_at');
  if (error) return json({ sent: false, reason: 'database error' }, 500);
  const guests = ((claimed || []) as Guest[]).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const to = guests.map((g) => (g.email || '').trim()).find((e) => EMAIL.test(e));
  if (!guests.length || !to) return json({ sent: false, reason: 'nothing to send' });

  const release = () => db.from('guests').update({ confirmation_sent_at: null }).in('id', guests.map((g) => g.id));

  const { data: settings } = await db.from('invitation_settings').select('content').eq('id', 1).maybeSingle();
  const { subject, html, text } = buildEmail((settings?.content || {}) as Content, guests, site);

  const res = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...emailjs,
      template_params: { to_email: to, to_name: guests[0].full_name.slice(0, 80), subject, html, text },
    }),
  });
  if (!res.ok) {
    await release(); // allow a retry
    console.error('EmailJS error', res.status, await res.text());
    return json({ sent: false, reason: 'the email service refused the message' }, 502);
  }
  return json({ sent: true });
});
