// ---------------------------------------------------------------------------
// The invitation email ("You're Invited: ..."), built from the invitation content.
// Email apps only understand simple HTML: tables, inline styles and normal images
// (no SVG, no positioning), so it is written that way on purpose. Pictures and the
// RSVP button point at the live website, so `siteUrl` must be the public address.
// ---------------------------------------------------------------------------

const esc = (value = '') => String(value)
  .replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');

const SERIF = "Georgia,'Times New Roman',Times,serif";
const SCRIPT = "'Great Vibes','Snell Roundhand','Brush Script MT','Segoe Script',cursive";
const INK = '#3b2a25';
const ACCENT = '#c4664c';
const CARD = '#fdf0e6';

function eventFacts(content) {
  const parsed = new Date(content.scheduleDate || content.dateLabel);
  const date = Number.isNaN(parsed.getTime())
    ? content.dateLabel
    : parsed.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const schedule = content.schedule || [];
  const start = (schedule[0]?.time || '').split(/[–-]/)[0].trim();
  const end = (schedule.at(-1)?.time || '').split(/[–-]/).pop().trim();
  const time = start && end && start !== end ? `${start} – ${end}` : start;
  const venue = content.venue || {};
  return { date, time, venueName: venue.name || '', venueAddress: venue.address || '' };
}

export function invitationEmailSubject(content) {
  const names = content.ticket?.line1 || `${content.nameTwo} & ${content.nameOne}`;
  return `You're Invited: ${names}'s Vow Renewal and Silver Anniversary`;
}

export function buildInvitationEmail(content, siteUrl) {
  const site = String(siteUrl || '').replace(/\/+$/, '');
  const img = (file) => `${site}/email/${file}`;
  const rsvpUrl = `${site}/invitation#rsvp`;
  const names = content.ticket?.line1 || `${content.nameTwo} & ${content.nameOne}`;
  const { date, time, venueName, venueAddress } = eventFacts(content);

  const fact = (icon, alt, lines) => `
              <tr>
                <td width="40" valign="top" style="padding:7px 0 7px 0;width:40px;">
                  <img src="${img(icon)}" width="24" height="24" alt="${alt}" style="display:block;width:24px;height:24px;border:0;" />
                </td>
                <td valign="top" style="padding:7px 0;font-family:${SERIF};font-size:18px;line-height:24px;color:${INK};">${esc(lines[0])}${lines.slice(1).filter(Boolean).map((line) => `<br /><span style="font-size:15px;line-height:22px;color:#6b574e;">${esc(line)}</span>`).join('')}</td>
              </tr>`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta name="x-apple-disable-message-reformatting" />
<title>${esc(invitationEmailSubject(content))}</title>
<link href="https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap" rel="stylesheet" />
<style>
  body{margin:0;padding:0;background:#f3e4d9;}
  a{color:${ACCENT};}
  @media (max-width:480px){
    .names{font-size:40px !important;line-height:44px !important;}
    .pad{padding-left:20px !important;padding-right:20px !important;}
    .lead{font-size:16px !important;line-height:25px !important;}
  }
</style>
</head>
<body style="margin:0;padding:0;background:#f3e4d9;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">Join us on ${esc(date)} at ${esc(venueName)} as we celebrate 25 years of love.</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#f3e4d9" style="background:#f3e4d9;">
  <tr>
    <td align="center" style="padding:24px 10px;">
      <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" bgcolor="${CARD}" style="width:100%;max-width:600px;background:${CARD};border-radius:18px;overflow:hidden;">

        <!-- flowers + names -->
        <tr>
          <td style="padding:0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td width="36%" valign="top" style="width:36%;padding:0;">
                  <img src="${img('flower-left.png')}" width="216" alt="" style="display:block;width:100%;max-width:216px;height:auto;border:0;" />
                </td>
                <td width="64%" valign="middle" align="center" style="width:64%;padding:26px 24px 0 6px;text-align:center;">
                  <div style="font-family:${SERIF};font-size:13px;letter-spacing:5px;text-transform:uppercase;color:${ACCENT};">You&rsquo;re Invited</div>
                  <div class="names" style="font-family:${SCRIPT};font-size:52px;line-height:58px;color:#b4573b;padding-top:10px;">${esc(names)}&rsquo;s</div>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- ribbon -->
        <tr>
          <td class="pad" style="padding:6px 36px 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td align="center" bgcolor="#f8d8c5" style="background:#f8d8c5;border-radius:4px;padding:11px 14px;font-family:${SERIF};font-size:13px;line-height:19px;letter-spacing:2px;text-transform:uppercase;color:#a4543b;text-align:center;">
                  Wedding Vow Renewal &amp; Silver Wedding Anniversary
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- letter -->
        <tr>
          <td class="pad" align="center" style="padding:28px 44px 0;text-align:center;">
            <div style="font-family:${SERIF};font-size:23px;line-height:30px;color:${INK};">Dear Guest,</div>
            <p class="lead" style="margin:14px 0 0;font-family:${SERIF};font-size:17px;line-height:27px;color:#4a3a33;">
              We are delighted to invite you to join us as we celebrate 25 years of love, partnership, and shared life&rsquo;s journey through our Wedding Vow Renewal and Silver Wedding Anniversary.
            </p>
          </td>
        </tr>

        <!-- date, time, venue -->
        <tr>
          <td align="center" style="padding:20px 24px 0;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;">${fact('icon-calendar.png', 'Date', [date])}${time ? fact('icon-clock.png', 'Time', [time]) : ''}${fact('icon-pin.png', 'Venue', [venueName, venueAddress])}
            </table>
          </td>
        </tr>

        <!-- divider -->
        <tr>
          <td align="center" style="padding:26px 24px 0;">
            <table role="presentation" width="60%" cellpadding="0" cellspacing="0" border="0" align="center" style="width:60%;margin:0 auto;">
              <tr>
                <td style="border-top:1px solid #dfae99;font-size:0;line-height:0;">&nbsp;</td>
                <td width="30" align="center" style="width:30px;font-size:13px;line-height:13px;color:${ACCENT};padding:0 6px;">&#9670;</td>
                <td style="border-top:1px solid #dfae99;font-size:0;line-height:0;">&nbsp;</td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- call to action -->
        <tr>
          <td class="pad" align="center" style="padding:22px 44px 0;text-align:center;">
            <p class="lead" style="margin:0;font-family:${SERIF};font-size:17px;line-height:27px;color:#4a3a33;">
              Please let us know if you&rsquo;ll be joining us by confirming your attendance through the RSVP link below.
            </p>
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:22px 24px 0;">
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:0 auto;">
              <tr>
                <td align="center" bgcolor="${ACCENT}" style="background:${ACCENT};border-radius:30px;">
                  <a href="${esc(rsvpUrl)}" target="_blank" style="display:inline-block;padding:15px 46px;font-family:${SERIF};font-size:20px;line-height:24px;color:#ffffff;text-decoration:none;border-radius:30px;">Confirm My RSVP</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- closing + flowers -->
        <tr>
          <td style="padding:14px 0 0;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td width="64%" valign="middle" align="center" style="width:64%;padding:8px 4px 20px 24px;text-align:center;">
                  <p style="margin:0;font-family:${SERIF};font-style:italic;font-size:17px;line-height:26px;color:#4a3a33;">We look forward to celebrating this special milestone with you!</p>
                  <img src="${img('sprig.png')}" width="96" alt="" style="display:block;width:96px;height:auto;border:0;margin:14px auto 0;" />
                </td>
                <td width="36%" valign="bottom" align="right" style="width:36%;padding:0;">
                  <img src="${img('flower-right.png')}" width="216" alt="" style="display:block;width:100%;max-width:216px;height:auto;border:0;margin-left:auto;" />
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>

      <p style="margin:16px 0 0;font-family:${SERIF};font-size:12px;line-height:18px;color:#9a7f72;">
        Can&rsquo;t see the button? Open this link: <a href="${esc(rsvpUrl)}" style="color:#9a7f72;">${esc(rsvpUrl)}</a>
      </p>
    </td>
  </tr>
</table>
</body>
</html>`;

  const text = [
    "YOU'RE INVITED",
    `${names}'s Wedding Vow Renewal & Silver Wedding Anniversary`,
    '',
    'Dear Guest,',
    "We are delighted to invite you to join us as we celebrate 25 years of love, partnership, and shared life's journey through our Wedding Vow Renewal and Silver Wedding Anniversary.",
    '',
    date, time, [venueName, venueAddress].filter(Boolean).join(', '),
    '',
    "Please let us know if you'll be joining us by confirming your attendance here:",
    rsvpUrl,
    '',
    'We look forward to celebrating this special milestone with you!',
  ].filter((line) => line !== undefined).join('\n');

  return { subject: invitationEmailSubject(content), html, text, rsvpUrl };
}
