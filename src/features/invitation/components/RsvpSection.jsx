import { useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import Reveal from './Reveal.jsx';
import {
  IconUser, IconPlus, IconClose, IconMail, IconCalendarCheck, IconUsers, IconUtensils, IconMessage, IconSend,
} from './InvitationParts.jsx';
import { useInvitation } from '../../../shared/hooks/useInvitation.js';
import { database } from '../../../../backend/services/database.js';

// One question of the form: round icon, label (+ small help text), then the answer fields.
function Row({ icon, title, help, children }) {
  return (
    <div className="rv-row">
      <span className="rv-icon" aria-hidden="true">{icon}</span>
      <div className="rv-label">
        <b>{title}</b>
        {help && <span>{help}</span>}
      </div>
      <div className="rv-field">{children}</div>
    </div>
  );
}

// RSVP form shown inside the invitation. It follows the wording and the questions
// chosen in Dashboard > RSVP customization, and saves guests the same way /rsvp does
// (one guest row per name, so the guest list and head count stay correct).
export default function RsvpSection({ tone }) {
  const { rsvp: config } = useInvitation();
  const { pathname } = useLocation();
  const preview = pathname.startsWith('/dashboard'); // the editor's live preview must not save real RSVPs

  const [attending, setAttending] = useState(true);
  const [guests, setGuests] = useState(['']);
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [meal, setMeal] = useState('');
  const [dietary, setDietary] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [error, setError] = useState('');
  const savedCount = useRef(0); // guests already saved, so a retry never creates duplicates

  const maxGuests = config.askPartySize ? Math.max(1, Number(config.maxPartySize) || 1) : 1;
  const visibleGuests = attending ? guests : guests.slice(0, 1);

  const setGuest = (index, value) => setGuests((list) => list.map((g, i) => (i === index ? value : g)));
  const removeGuest = (index) => setGuests((list) => list.filter((_, i) => i !== index));

  async function submit(event) {
    event.preventDefault();
    if (preview) return;
    setError('');

    const names = guests.map((g) => g.trim()).filter(Boolean);
    if (!names.length) return setError('Please enter your name.');
    if (config.askEmail && config.requireEmail && !email.trim()) return setError('Please enter your email.');
    if (config.askEmail && email && !/^\S+@\S+\.\S+$/.test(email)) return setError('Please enter a valid email address.');
    if (config.askPhone && config.requirePhone && !phone.trim()) return setError('Please enter your phone number.');

    const people = attending ? names.slice(0, maxGuests) : names.slice(0, 1);
    setStatus('sending');
    try {
      for (let i = savedCount.current; i < people.length; i += 1) {
        await database.addGuest({
          full_name: people[i],
          email: config.askEmail ? email.trim() || null : null,
          phone: config.askPhone ? phone.trim() || null : null,
          attending,
          party_size: attending ? 1 : 0,
          meal: attending && config.askMeal ? meal || null : null,
          dietary: attending && config.askDietary ? dietary || null : null,
          message: config.askMessage && i === 0 ? message || null : null,
        });
        savedCount.current = i + 1;
      }
      setStatus('done');
    } catch (err) {
      setStatus('idle');
      setError(err.message || 'Unable to submit your RSVP. Please try again.');
    }
  }

  let body;
  if (!config.open) {
    body = <div className="rv-done"><p>{config.closedMessage}</p></div>;
  } else if (status === 'done') {
    body = (
      <div className="rv-done">
        <span className="rv-check">✓</span>
        <h3>{config.successTitle}</h3>
        <p>{config.successMessage}</p>
      </div>
    );
  } else {
    body = (
      <form className="rv-form" onSubmit={submit}>
        <fieldset className="rv-fieldset" disabled={preview || status === 'sending'}>
          <Row icon={<IconCalendarCheck />} title="Will you be joining us?">
            <div className="rv-pills">
              <button type="button" className={`rv-pill${attending ? ' on' : ''}`} aria-pressed={attending} onClick={() => setAttending(true)}>
                {config.attendingLabel}
              </button>
              <button type="button" className={`rv-pill${!attending ? ' on' : ''}`} aria-pressed={!attending} onClick={() => setAttending(false)}>
                {config.declineLabel}
              </button>
            </div>
          </Row>

          <Row
            icon={<IconUsers />}
            title={attending ? 'Guest Details' : 'Your Name'}
            help={attending && 'Please provide the full name of each guest who will be attending.'}
          >
            {visibleGuests.map((name, i) => (
              <div className="rv-input" key={i}>
                <IconUser size={18} />
                <input
                  value={name}
                  onChange={(e) => setGuest(i, e.target.value)}
                  placeholder="Guest Full Name"
                  aria-label={`Guest ${i + 1} full name`}
                  required={i === 0}
                />
                {i > 0 && (
                  <button type="button" className="rv-x" onClick={() => removeGuest(i)} aria-label="Remove guest">
                    <IconClose size={16} />
                  </button>
                )}
              </div>
            ))}
            {attending && guests.length < maxGuests && (
              <button type="button" className="rv-add" onClick={() => setGuests((list) => [...list, ''])}>
                <IconPlus size={14} /> Add Another Guest
              </button>
            )}
          </Row>

          {(config.askEmail || config.askPhone) && (
            <Row icon={<IconMail />} title="Contact">
              {config.askEmail && (
                <div className="rv-input">
                  <IconMail size={18} />
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder={config.requireEmail ? 'Email address *' : 'Email address'} aria-label="Email address" />
                </div>
              )}
              {config.askPhone && (
                <div className="rv-input">
                  <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder={config.requirePhone ? 'Phone number *' : 'Phone number'} aria-label="Phone number" />
                </div>
              )}
            </Row>
          )}

          {attending && config.askMeal && (
            <Row icon={<IconUtensils />} title="Meal Preference">
              <div className="rv-input">
                <select value={meal} onChange={(e) => setMeal(e.target.value)} aria-label="Meal preference">
                  <option value="">Choose an option</option>
                  {(config.mealOptions || []).filter(Boolean).map((m) => <option key={m}>{m}</option>)}
                </select>
              </div>
            </Row>
          )}

          {attending && config.askDietary && (
            <Row icon={<IconUtensils />} title="Dietary Needs">
              <textarea className="rv-area short" value={dietary} onChange={(e) => setDietary(e.target.value)} placeholder="Allergies or dietary needs (optional)" aria-label="Dietary needs" />
            </Row>
          )}

          {config.askMessage && (
            <Row icon={<IconMessage />} title="A Message for Us" help="Share your well wishes, a short message, or a favorite memory.">
              <textarea className="rv-area" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Type your message here…" aria-label="Message for the couple" />
            </Row>
          )}

          {error && <p className="rv-error" role="alert">{error}</p>}

          <div className="rv-send">
            <button className="rv-submit" type="submit">
              <IconSend size={20} />
              <span>{status === 'sending' ? 'Sending…' : config.submitText}</span>
            </button>
          </div>
          {preview && <p className="rv-note">Preview only. Guests submit their RSVP on the live invitation.</p>}
        </fieldset>
      </form>
    );
  }

  return (
    <section className={`band rv-band ${tone}`} id="rsvp">
      <div className="band-inner rv-inner">
        <Reveal>
          {/* a stationery card: raised tab at the top centre, scooped corners, soft shadow */}
          <div className="rv-shell">
            <div className="rv-paper" aria-hidden="true"><span className="rv-tab" /></div>
            <div className="rv-content">
              <header className="rv-head">
                <p className="rv-kicker">Kindly</p>
                <h2 className="rv-title">RSVP</h2>
                {config.intro && <p className="rv-intro">{config.intro}</p>}
                {config.deadlineText && <p className="rv-deadline"><span>{config.deadlineText}</span></p>}
              </header>
              {body}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}