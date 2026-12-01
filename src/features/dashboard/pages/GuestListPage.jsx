import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useGuests } from '../../../shared/hooks/useGuests.js';
import { useInvitation } from '../../../shared/hooks/useInvitation.js';
import { groupParties, headsOf, newPartyId } from '../../../shared/utils/parties.js';
import { database } from '../../../../backend/services/database.js';
import './GuestListPage.css';

const dateOf = (row) => new Date(row.created_at).toLocaleDateString();
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

// Small pop-up box used for "Are you sure?" and for the edit form.
function Modal({ title, onClose, children, wide = false }) {
  const box = useRef(null);
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    box.current?.querySelector('input, select, textarea, button')?.focus();
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="gl-overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className={`gl-modal${wide ? ' wide' : ''}`} role="dialog" aria-modal="true" aria-labelledby="gl-modal-title" ref={box}>
        <h2 id="gl-modal-title">{title}</h2>
        {children}
      </div>
    </div>
  );
}

function ConfirmDelete({ target, onCancel, onConfirm }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  async function confirm() {
    setBusy(true); setError('');
    try { await onConfirm(); } catch (e) { setError(e.message || 'Could not delete. Please try again.'); setBusy(false); }
  }
  return (
    <Modal title="Are you sure you want to delete this?" onClose={busy ? () => {} : onCancel}>
      <p className="gl-warn-text">{target.text}</p>
      <p className="gl-warn-small">This permanently removes it from your website and from the database. It can&rsquo;t be undone.</p>
      {error && <p className="error-text" role="alert">{error}</p>}
      <div className="gl-modal-actions">
        <button type="button" className="button button-outline" onClick={onCancel} disabled={busy}>Cancel</button>
        <button type="button" className="button gl-danger" onClick={confirm} disabled={busy}>
          {busy ? <><span className="gl-spin" aria-hidden="true" /> Deleting…</> : 'Yes, delete'}
        </button>
      </div>
    </Modal>
  );
}

// Edit one RSVP: every guest's name (add or remove guests) plus the answers they share.
function EditParty({ party, mealOptions, onClose, onSaved }) {
  const lead = party.lead;
  const [names, setNames] = useState(party.members.map((m) => ({ id: m.id, name: m.full_name })));
  const [form, setForm] = useState({
    email: lead.email || '', phone: lead.phone || '', attending: lead.attending ? 'yes' : 'no',
    meal: lead.meal || '', dietary: lead.dietary || '', message: lead.message || '',
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [askRemove, setAskRemove] = useState(false);
  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const removed = party.members.filter((m) => !names.some((n) => n.id === m.id));
  const meals = [...new Set([...(mealOptions || []), form.meal].filter(Boolean))];

  function submit(e) {
    e.preventDefault();
    if (!names.some((n) => n.name.trim())) return setError('Please keep at least one guest name.');
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) return setError('Please enter a valid email address.');
    if (removed.length && !askRemove) return setAskRemove(true);
    save();
  }

  async function save() {
    setAskRemove(false); setBusy(true); setError('');
    const attending = form.attending === 'yes';
    const shared = {
      email: form.email.trim() || null, phone: form.phone.trim() || null, attending,
      meal: attending ? form.meal || null : null, dietary: attending ? form.dietary.trim() || null : null,
    };
    try {
      const kept = names.filter((n) => n.name.trim());
      const partyId = lead.party_id || (kept.length > 1 ? newPartyId() : null);
      if (removed.length) await database.deleteGuests(removed.map((m) => m.id));
      for (let i = 0; i < kept.length; i += 1) {
        const entry = kept[i];
        const row = { ...shared, full_name: entry.name.trim(), message: i === 0 ? form.message.trim() || null : null };
        const old = party.members.find((m) => m.id === entry.id);
        if (old) {
          const patch = { ...row, party_size: headsOf({ ...old, attending }) };
          if (partyId && old.party_id !== partyId) patch.party_id = partyId;
          await database.updateGuest(old.id, patch);
        } else {
          await database.addGuest({ ...row, party_size: attending ? 1 : 0, party_id: partyId });
        }
      }
      await onSaved();
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save the changes. Please try again.');
      setBusy(false);
    }
  }

  return (
    <Modal title="Edit RSVP" onClose={busy ? () => {} : onClose} wide>
      <form onSubmit={submit} className="gl-form">
        <fieldset disabled={busy}>
          <label className="gl-label">Attendance
            <select value={form.attending} onChange={(e) => set('attending', e.target.value)}>
              <option value="yes">Attending</option>
              <option value="no">Declined</option>
            </select>
          </label>

          <div className="gl-label">Guests in this RSVP <small>({plural(names.filter((n) => n.name.trim()).length, 'guest')})</small></div>
          {names.map((entry, i) => (
            <div className="gl-name-row" key={entry.id || `new-${i}`}>
              <input
                value={entry.name}
                onChange={(e) => setNames((list) => list.map((n, j) => (j === i ? { ...n, name: e.target.value } : n)))}
                placeholder="Guest full name"
                aria-label={`Guest ${i + 1} full name`}
              />
              {names.length > 1 && (
                <button type="button" className="gl-icon-btn" onClick={() => setNames((list) => list.filter((_, j) => j !== i))} aria-label={`Remove ${entry.name || 'this guest'}`}>✕</button>
              )}
            </div>
          ))}
          <button type="button" className="gl-add" onClick={() => setNames((list) => [...list, { id: null, name: '' }])}>+ Add a guest</button>

          <div className="gl-grid">
            <label className="gl-label">Email<input type="email" value={form.email} onChange={(e) => set('email', e.target.value)} /></label>
            <label className="gl-label">Phone<input value={form.phone} onChange={(e) => set('phone', e.target.value)} /></label>
          </div>
          {form.attending === 'yes' && (
            <div className="gl-grid">
              <label className="gl-label">Meal
                <select value={form.meal} onChange={(e) => set('meal', e.target.value)}>
                  <option value="">—</option>
                  {meals.map((m) => <option key={m}>{m}</option>)}
                </select>
              </label>
              <label className="gl-label">Dietary needs<input value={form.dietary} onChange={(e) => set('dietary', e.target.value)} /></label>
            </div>
          )}
          <label className="gl-label">Message<textarea value={form.message} onChange={(e) => set('message', e.target.value)} rows={3} /></label>

          {askRemove && (
            <div className="gl-inline-warn" role="alert">
              <b>Are you sure you want to delete this?</b>
              <p>{removed.map((m) => m.full_name).join(', ')} will be permanently removed from your guest list and database.</p>
              <div className="gl-modal-actions">
                <button type="button" className="button button-outline" onClick={() => setAskRemove(false)}>Go back</button>
                <button type="button" className="button gl-danger" onClick={save}>Yes, delete and save</button>
              </div>
            </div>
          )}
          {error && <p className="error-text" role="alert">{error}</p>}
          {!askRemove && (
            <div className="gl-modal-actions">
              <button type="button" className="button button-outline" onClick={onClose}>Cancel</button>
              <button type="submit" className="button button-dark">
                {busy ? <><span className="gl-spin" aria-hidden="true" /> Saving…</> : 'Save changes'}
              </button>
            </div>
          )}
        </fieldset>
      </form>
    </Modal>
  );
}

export default function GuestListPage() {
  const { guests, loading, error, reload } = useGuests();
  const { rsvp } = useInvitation();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [open, setOpen] = useState(() => new Set());
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const parties = useMemo(() => groupParties(guests), [guests]);
  const rows = useMemo(() => parties.filter((p) => {
    const text = p.members.map((g) => `${g.full_name} ${g.email || ''} ${g.phone || ''}`).join(' ').toLowerCase();
    return text.includes(query.toLowerCase()) && (filter === 'all' || (filter === 'yes' && p.attending) || (filter === 'no' && !p.attending));
  }), [parties, query, filter]);
  const heads = rows.reduce((sum, p) => sum + p.size, 0);

  const toggle = (key) => setOpen((s) => { const next = new Set(s); if (next.has(key)) next.delete(key); else next.add(key); return next; });

  function askDeleteParty(p) {
    const others = p.extras.length;
    setDeleting({
      text: others
        ? `${p.lead.full_name}'s RSVP and the ${plural(others, 'other guest')} in it (${p.extras.map((g) => g.full_name).join(', ')}).`
        : `${p.lead.full_name}'s RSVP.`,
      ids: p.members.map((g) => g.id),
    });
  }
  const askDeleteGuest = (g, p) => setDeleting({ text: `${g.full_name}, from ${p.lead.full_name}'s RSVP.`, ids: [g.id] });

  function exportCsv() {
    const cols = ['full_name', 'email', 'phone', 'attending', 'party_size', 'meal', 'dietary', 'message', 'created_at'];
    const lines = rows.flatMap((p) => p.members.map((r) => [...cols.map((k) => r[k]), p.lead.full_name]));
    const csv = [[...cols, 'rsvp_by'].join(','), ...lines.map((r) => r.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(','))].join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'sherry-and-rexie-guests.csv'; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div className="page-wrap">
      <div className="page-heading">
        <div><p className="eyebrow">RESPONSES</p><h1>Guest list</h1><p className="muted">All submitted RSVP responses in one place. Open an RSVP to see everyone in that party.</p></div>
        <button className="button button-dark" onClick={exportCsv} disabled={!guests.length}>Export CSV ↓</button>
      </div>
      <div className="table-toolbar">
        <input placeholder="Search guests…" value={query} onChange={(e) => setQuery(e.target.value)} />
        <select value={filter} onChange={(e) => setFilter(e.target.value)}>
          <option value="all">All responses</option><option value="yes">Attending</option><option value="no">Declined</option>
        </select>
        <span>{plural(rows.length, 'response')} · {plural(heads, 'guest')} attending</span>
      </div>
      {error && <p className="error-text">{error}</p>}
      <div className="table-wrap gl-table">
        <table>
          <thead><tr><th className="gl-col-toggle"><span className="sr-only">Show guests</span></th><th>Guest</th><th>Contact</th><th>Attendance</th><th>Party size</th><th>Meal</th><th>Message</th><th className="gl-col-actions">Actions</th></tr></thead>
          <tbody>
            {loading ? <tr><td colSpan="8">Loading guest responses…</td></tr>
              : rows.length === 0 ? <tr><td colSpan="8" className="empty-cell">No RSVP responses found.</td></tr>
                : rows.map((p) => {
                  const g = p.lead; const isOpen = open.has(p.key); const many = p.extras.length > 0;
                  return (
                    <Fragment key={p.key}>
                      <tr className={`gl-party${isOpen ? ' open' : ''}`}>
                        <td className="gl-col-toggle">
                          {many && (
                            <button type="button" className="gl-chev" onClick={() => toggle(p.key)} aria-expanded={isOpen} aria-label={`${isOpen ? 'Hide' : 'Show'} the guests in ${g.full_name}'s RSVP`}>
                              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            </button>
                          )}
                        </td>
                        <td data-label="Guest">
                          <div className="gl-cell">
                            <b>{g.full_name}</b>
                            {many && <button type="button" className="gl-more" onClick={() => toggle(p.key)}>+ {plural(p.extras.length, 'guest')}</button>}
                            <small>{dateOf(g)}</small>
                          </div>
                        </td>
                        <td data-label="Contact"><div className="gl-cell">{g.email || '—'}<small>{g.phone || ''}</small></div></td>
                        <td data-label="Attendance"><div className="gl-cell"><span className={`pill ${p.attending ? 'pill-yes' : 'pill-no'}`}>{p.attending ? 'Attending' : 'Declined'}</span></div></td>
                        <td data-label="Party size"><div className="gl-cell"><span className="gl-size">{p.size}</span></div></td>
                        <td data-label="Meal"><div className="gl-cell">{g.meal || '—'}{g.dietary && <small>{g.dietary}</small>}</div></td>
                        <td data-label="Message" className="gl-msg"><div className="gl-cell">{g.message || '—'}</div></td>
                        <td className="gl-col-actions">
                          <div className="gl-actions">
                            <button type="button" className="gl-btn" onClick={() => setEditing(p)}>Edit</button>
                            <button type="button" className="gl-btn gl-btn-del" onClick={() => askDeleteParty(p)}>Delete</button>
                          </div>
                        </td>
                      </tr>
                      {isOpen && p.extras.map((m, i) => (
                        <tr className="gl-sub" key={m.id}>
                          <td className="gl-col-toggle" />
                          <td data-label={`Guest ${i + 2}`}><div className="gl-cell"><b>{m.full_name}</b><small>Guest {i + 2} of {p.members.length}</small></div></td>
                          <td data-label="Contact"><div className="gl-cell">{m.email || '—'}</div></td>
                          <td data-label="Attendance"><div className="gl-cell"><span className={`pill ${m.attending ? 'pill-yes' : 'pill-no'}`}>{m.attending ? 'Attending' : 'Declined'}</span></div></td>
                          <td data-label="Party size" className="gl-empty" />
                          <td data-label="Meal"><div className="gl-cell">{m.meal || '—'}{m.dietary && <small>{m.dietary}</small>}</div></td>
                          <td data-label="Message" className="gl-msg"><div className="gl-cell">{m.message || ''}</div></td>
                          <td className="gl-col-actions">
                            <div className="gl-actions">
                              <button type="button" className="gl-btn gl-btn-del" onClick={() => askDeleteGuest(m, p)}>Delete</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </Fragment>
                  );
                })}
          </tbody>
        </table>
      </div>
      <Link className="back-inline" to="/dashboard">← Dashboard</Link>

      {editing && (
        <EditParty party={editing} mealOptions={rsvp.mealOptions} onClose={() => setEditing(null)} onSaved={reload} />
      )}
      {deleting && (
        <ConfirmDelete
          target={deleting}
          onCancel={() => setDeleting(null)}
          onConfirm={async () => { await database.deleteGuests(deleting.ids); await reload(); setDeleting(null); }}
        />
      )}
    </div>
  );
}
