import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useInvitation } from '../../../shared/hooks/useInvitation.js';
import { useGuests } from '../../../shared/hooks/useGuests.js';
import { buildInvitationEmail } from '../../../shared/utils/emailTemplate.js';
import './EmailInvitePage.css';

const SITE_KEY = 'silver-wedding-site-url';
const defaultSite = () => {
  try { const saved = localStorage.getItem(SITE_KEY); if (saved) return saved; } catch { /* storage blocked */ }
  return `${window.location.origin}${import.meta.env.BASE_URL}`.replace(/\/+$/, '');
};
// Addresses other people cannot open (this computer or the home network).
const isPrivateHost = (url) => {
  try {
    const { hostname } = new URL(url);
    return /^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|\[::1\])/.test(hostname) || hostname.endsWith('.local');
  } catch { return true; }
};

// "Copied!" for two seconds after a copy button is pressed.
function useFlash() {
  const [flash, setFlash] = useState('');
  const timer = useRef(0);
  return [flash, (key) => { setFlash(key); clearTimeout(timer.current); timer.current = setTimeout(() => setFlash(''), 2000); }];
}

export default function EmailInvitePage() {
  const { content } = useInvitation();
  const { guests } = useGuests();
  const [site, setSite] = useState(defaultSite);
  const [flash, flashFor] = useFlash();
  const [error, setError] = useState('');
  const frame = useRef(null);

  const email = useMemo(() => buildInvitationEmail(content, site), [content, site]);
  const addresses = useMemo(() => [...new Set(guests.map((g) => (g.email || '').trim().toLowerCase()).filter(Boolean))], [guests]);
  const privateSite = isPrivateHost(site);

  function changeSite(value) {
    setSite(value);
    try { localStorage.setItem(SITE_KEY, value); } catch { /* storage blocked */ }
  }

  async function copyText(value, key) {
    setError('');
    try { await navigator.clipboard.writeText(value); flashFor(key); } catch { setError('Copy was blocked by the browser. Select the text and copy it by hand.'); }
  }

  // Copies the designed email (not the code), ready to paste into a Gmail message.
  async function copyEmail() {
    setError('');
    try {
      await navigator.clipboard.write([new ClipboardItem({
        'text/html': new Blob([email.html], { type: 'text/html' }),
        'text/plain': new Blob([email.text], { type: 'text/plain' }),
      })]);
      flashFor('email');
    } catch {
      // Older browsers: select the preview and copy it.
      const doc = frame.current?.contentDocument;
      if (!doc) return setError('Copy was blocked by the browser.');
      const range = doc.createRange(); range.selectNodeContents(doc.body);
      const sel = doc.getSelection(); sel.removeAllRanges(); sel.addRange(range);
      const ok = doc.execCommand('copy'); sel.removeAllRanges();
      if (ok) flashFor('email'); else setError('Copy was blocked by the browser.');
    }
  }

  function download() {
    const url = URL.createObjectURL(new Blob([email.html], { type: 'text/html' }));
    const a = document.createElement('a'); a.href = url; a.download = 'invitation-email.html'; a.click(); URL.revokeObjectURL(url);
  }

  const copied = (key, label) => (flash === key ? 'Copied ✓' : label);

  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div>
          <p className="eyebrow">SEND BY EMAIL</p>
          <h1>Invitation email</h1>
          <p className="muted">A ready-made invitation email with a &ldquo;Confirm My RSVP&rdquo; button that opens the RSVP on your website.</p>
        </div>
      </div>

      <div className="em-layout">
        <div className="em-controls">
          <section className="editor-card">
            <h2>1. Your website address</h2>
            <label className="em-field">Public link of the invitation website
              <input value={site} onChange={(e) => changeSite(e.target.value.trim())} placeholder="https://your-site.vercel.app" inputMode="url" />
            </label>
            {privateSite ? (
              <p className="em-warn">This address only works on your own computer, so guests would see broken pictures and a broken RSVP button. Put your website online first, then open this page on the live site (or type its address here).</p>
            ) : (
              <p className="field-hint">The RSVP button opens <b>{email.rsvpUrl}</b></p>
            )}
          </section>

          <section className="editor-card">
            <h2>2. Copy the email</h2>
            <div className="em-copy-row">
              <span className="em-k">Subject</span>
              <span className="em-v">{email.subject}</span>
              <button type="button" className="button button-outline em-small" onClick={() => copyText(email.subject, 'subject')}>{copied('subject', 'Copy')}</button>
            </div>
            <div className="em-buttons">
              <button type="button" className="button button-dark" onClick={copyEmail}>{copied('email', 'Copy email design')}</button>
              <button type="button" className="button button-outline" onClick={download}>Download HTML ↓</button>
            </div>
            {error && <p className="error-text" role="alert">{error}</p>}
          </section>

          <section className="editor-card">
            <h2>3. Who to send it to</h2>
            <p className="field-hint">
              {addresses.length
                ? `${addresses.length} email address${addresses.length === 1 ? '' : 'es'} from your guest list. Paste them into the Bcc box so guests don't see each other's addresses.`
                : 'No guest emails yet. Type the addresses of the people you are inviting into the Bcc box.'}
            </p>
            {addresses.length > 0 && (
              <>
                <textarea className="em-list" readOnly value={addresses.join(', ')} rows={3} aria-label="Guest email addresses" />
                <button type="button" className="button button-outline em-small" onClick={() => copyText(addresses.join(', '), 'list')}>{copied('list', 'Copy all emails')}</button>
              </>
            )}
          </section>

          <section className="editor-card em-steps">
            <h2>How to send it with Gmail</h2>
            <ol>
              <li>Open this dashboard on your <b>live website</b> (not on localhost).</li>
              <li>Press <b>Copy email design</b>.</li>
              <li>In Gmail, press <b>Compose</b>. Paste the subject (<b>Copy</b> next to it) into <b>Subject</b>.</li>
              <li>Click inside the message box and paste (<b>Ctrl + V</b>, or long-press &rarr; Paste on a phone). The flowers, details and button appear.</li>
              <li>Click <b>Bcc</b> and paste the guest emails (or type them). Put your own address in <b>To</b>.</li>
              <li>Send it to yourself first to check it looks right, then send it to your guests.</li>
            </ol>
            <p className="field-hint">Gmail sends up to about 500 emails a day. Fonts may look slightly simpler in some email apps; the layout, pictures and button stay the same.</p>
          </section>
        </div>

        <div className="em-preview">
          <p className="preview-label">EMAIL PREVIEW</p>
          <iframe ref={frame} title="Invitation email preview" srcDoc={email.html} />
        </div>
      </div>
      <Link className="back-inline" to="/dashboard">← Dashboard</Link>
    </div>
  );
}
