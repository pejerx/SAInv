import { useEffect, useState } from 'react';
import Reveal from './Reveal.jsx';
import Marquee from './Marquee.jsx';
import RsvpSection from './RsvpSection.jsx';
import VenueMap from './VenueMap.jsx';
import {
  SectionHead, Flourish, Sprig,
  IconCalendar, IconClock, IconPin, IconBus, IconCar, IconTaxi, IconShirt, IconPalette, IconRings, IconChevron,
} from './InvitationParts.jsx';
import './InvitationView.css';

// ---------------------------------------------------------------------------
// helpers
// ---------------------------------------------------------------------------

// Only allow normal web links in buttons coming from editable content.
const safeUrl = (url) => (/^https?:\/\//i.test((url || '').trim()) ? url.trim() : '');

const ROMAN = [[1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
function toRoman(number) {
  let n = number;
  let out = '';
  for (const [value, symbol] of ROMAN) {
    while (n >= value) { out += symbol; n -= value; }
  }
  return out;
}

// "11:00 – 11:20 AM" -> "11:00 AM"
function startTime(text = '') {
  const clock = text.match(/\d{1,2}(?::\d{2})?/);
  if (!clock) return '';
  const meridiem = text.match(/AM|PM/i);
  return meridiem ? `${clock[0]} ${meridiem[0].toUpperCase()}` : clock[0];
}

// Entries of "Getting there" about clothing are shown under Event Details, the rest are route cards.
// "11:00 AM" … "2:50 – 3:00 PM"  ->  "11:00 AM – 3:00 PM"
function eventTime(schedule = []) {
  const start = startTime(schedule[0]?.time);
  const lastParts = (schedule[schedule.length - 1]?.time || '').split(/\s*[–—-]\s*/);
  const end = lastParts.length > 1 ? startTime(lastParts[lastParts.length - 1]) : '';
  return start && end && end !== start ? `${start} – ${end}` : start;
}

// Entries of "Getting there" about clothing are shown under Event Details, the rest are route cards.
const isAttire = (route) => /attire|dress/i.test(`${route.label} ${route.title}`);
// A route card about driving ("Drive There", "By private car"…) gets the Get Directions button.
const isDrive = (route) => /\bdriv|\bcar\b|own vehicle|private/i.test(`${route.label} ${route.title}`);
function routeIcon(route) {
  const words = `${route.label} ${route.title}`;
  if (/taxi|ride|grab/i.test(words)) return <IconTaxi size={34} />;
  if (isDrive(route)) return <IconCar size={34} />;
  return <IconBus size={34} />; // jeepney / public transport
}

// Images you added to the /public folder
const ASSET = import.meta.env.BASE_URL;

// ---------------------------------------------------------------------------
// 1. HERO (unchanged)
// ---------------------------------------------------------------------------

function Hero({ c }) {
  return (
    <header className="hero">
      <Reveal><p className="eyebrow">{c.eyebrow}</p></Reveal>

      <Reveal delay={0.1}>
        <h1 className="names">
          <span>{c.nameOne}</span>
          <span className="names-amp">&amp;</span>
          <span>{c.nameTwo}</span>
        </h1>
      </Reveal>

      <Reveal delay={0.2}>
        <p className="eyebrow">{c.subtitle}</p>
        <p className="date">{c.dateLabel}</p>
      </Reveal>

      {c.intro && (
        <Reveal delay={0.3}>
          <p className="muted hero-intro">{c.intro}</p>
        </Reveal>
      )}

      <Marquee images={c.images} focus={c.imageFocus} />
    </header>
  );
}

// ---------------------------------------------------------------------------
// 2. OUR STORY
// ---------------------------------------------------------------------------

function Story({ c, tone }) {
  // blank lines in the editor text start a new paragraph
  const paragraphs = (c.story.text || '').split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);

  return (
    <section className={`band story-band ${tone}`} id="story">
      <div className="story-decor" aria-hidden="true">
        <Sprig className="story-sprig left" />
        <Sprig className="story-sprig right" />
      </div>

      <div className="band-inner story-inner">
        <Reveal>
          <SectionHead eyebrow="How it all began" title={c.story.title} />
          <Flourish />
        </Reveal>

        {paragraphs.length > 0 && (
          <div className="story-card">
            {paragraphs.map((text, i) => (
              <Reveal key={i} delay={Math.min(i, 3) * 0.08}>
                {i > 0 && (
                  <svg className="story-sep" viewBox="0 0 80 12" aria-hidden="true" focusable="false">
                    <path d="M0 6h30M50 6h30" stroke="currentColor" strokeWidth="1" />
                    <path d="M40 1.5l4.5 4.5-4.5 4.5-4.5-4.5z" fill="none" stroke="currentColor" strokeWidth="1" />
                  </svg>
                )}
                <p className={`story-p${i === 0 ? ' first' : ''}`}>{text}</p>
              </Reveal>
            ))}
            <div className="story-end" aria-hidden="true"><IconRings size={30} /></div>
          </div>
        )}
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 5. HOW TO GET THERE
// ---------------------------------------------------------------------------

function GettingThere({ c, tone }) {
  const { venue } = c;
  const routes = c.gettingThere.filter((route) => !isAttire(route));
  const target = venue.lat && venue.lng
    ? `${venue.lat},${venue.lng}`
    : encodeURIComponent([venue.name, venue.address].filter(Boolean).join(', '));
  const directions = safeUrl(venue.mapUrl) || `https://www.google.com/maps/dir/?api=1&destination=${target}`;
  const directionsButton = (
    <a className="inv-btn solid" href={directions} target="_blank" rel="noreferrer">Get Directions</a>
  );
  // The button lives on the "Drive There" card; without one it stays next to the address.
  const hasDriveCard = routes.some(isDrive);

  return (
    <section className={`band gt ${tone}`} id="directions">
      <div className="band-inner">
        <Reveal>
          <SectionHead
            eyebrow="How to get there"
            title="Getting There"
            intro={`Here’s how to find ${venue.name || 'the venue'} and a few helpful details for a smooth and comfortable visit.`}
          />
          <div className="gt-address">
            {(venue.name || venue.address) && (
              <p>
                <IconPin size={22} />
                <span><b>{venue.name}</b>{venue.address && <> · {venue.address}</>}</span>
              </p>
            )}
            {!hasDriveCard && directionsButton}
          </div>
        </Reveal>
      </div>

      <div className="gt-map">
        <VenueMap venue={venue} theme={c.theme} />
        <div className="gt-fade-top" aria-hidden="true" />
        <div className="gt-fade" aria-hidden="true" />
      </div>

      {routes.length > 0 && (
        <div className="band-inner wide">
          <Reveal>
            <div className="gt-cards">
              {routes.map((route, i) => (
                <div className="gt-card" key={i}>
                  <span className="gt-icon">{routeIcon(route)}</span>
                  {route.label && <p className="gt-label">{route.label}</p>}
                  <h3 className="gt-title">{route.title}</h3>
                  {route.text && <p className="gt-text">{route.text}</p>}
                  {isDrive(route) && directionsButton}
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      )}
    </section>
  );
}

// ---------------------------------------------------------------------------
// 6a. COUNTDOWN (live, ticks every second; "Today is the day!" on the day itself)
// ---------------------------------------------------------------------------

const DAY_MS = 24 * 60 * 60 * 1000;
const VENUE_UTC_OFFSET_H = 8; // the celebration is in Cebu (Philippine time, UTC+8)

// "December 21, 2026" -> the moment that day starts in Cebu (ms), or null if unreadable.
function eventDayStart(text = '') {
  const parsed = new Date(text);
  if (Number.isNaN(parsed.getTime())) return null;
  return Date.UTC(parsed.getFullYear(), parsed.getMonth(), parsed.getDate()) - VENUE_UTC_OFFSET_H * 3600 * 1000;
}

function useNow() {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    // tick right on the second so all four boxes change together
    let timer = setTimeout(function tick() {
      setNow(Date.now());
      timer = setTimeout(tick, 1000 - (Date.now() % 1000));
    }, 1000 - (Date.now() % 1000));
    return () => clearTimeout(timer);
  }, []);
  return now;
}

function Countdown({ date }) {
  const start = eventDayStart(date);
  const now = useNow();
  if (start === null || now >= start + DAY_MS) return null; // no date, or the day has passed

  const isToday = now >= start;
  const left = Math.max(0, start - now);
  const units = [
    { label: 'Days', value: Math.floor(left / DAY_MS) },
    { label: 'Hours', value: Math.floor(left / 3600000) % 24 },
    { label: 'Minutes', value: Math.floor(left / 60000) % 60 },
    { label: 'Seconds', value: Math.floor(left / 1000) % 60 },
  ];

  return (
    <Reveal>
      <div className="cd" role="timer" aria-label={isToday ? 'Today is the day!' : `${units[0].value} days to go`}>
        <p className="sec-eyebrow cd-eyebrow"><span>Countdown to our celebration</span></p>
        {isToday ? (
          <p className="cd-today">Today is the day!</p>
        ) : (
          <div className="cd-boxes" aria-hidden="true">
            {units.map((unit) => (
              <div className="cd-box" key={unit.label}>
                {/* the key restarts a small fade each time the number changes */}
                <span className="cd-num" key={unit.value}>{String(unit.value).padStart(2, '0')}</span>
                <span className="cd-label">{unit.label}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </Reveal>
  );
}

// ---------------------------------------------------------------------------
// 6b. EVENT DETAILS
// ---------------------------------------------------------------------------

function EventDetails({ c, tone }) {
  const { ticket, venue } = c;
  const [art, setArt] = useState(true); // falls back to a plain card if invitation1.png is missing
  const attire = c.gettingThere.filter(isAttire);
  const colors = (c.attireColors || []).filter(Boolean);

  const facts = [
    { icon: <IconCalendar />, label: 'Date', value: c.scheduleDate || c.dateLabel },
    { icon: <IconClock />, label: 'Time', value: eventTime(c.schedule) },
    { icon: <IconPin />, label: 'Venue', value: venue.name, sub: venue.address },
  ].filter((fact) => fact.value);

  return (
    <section className={`band evx-band ${tone}`} id="details">
      {/* soft watercolour washes + faint leaves, like printed stationery */}
      <div className="evx-decor" aria-hidden="true">
        <span className="evx-wash w1" />
        <span className="evx-wash w2" />
        <span className="evx-wash w3" />
        <Sprig className="evx-sprig s1" />
        <Sprig className="evx-sprig s2" />
        <Sprig className="evx-sprig s3" />
        <Sprig className="evx-sprig s4" />
      </div>

      <div className="band-inner evx-inner">
        <Countdown date={c.scheduleDate || c.dateLabel} />
        <Reveal><SectionHead eyebrow="Join us" title="Event Details" /></Reveal>

        <Reveal>
          <div className={`evx${art ? ' has-art' : ''}`} style={{ '--flowers': `url(${ASSET}flowers.png)` }}>
            <div className="evx-frame">
              {art && <img className="evx-art" src={`${ASSET}invitation1.png`} alt="" aria-hidden="true" onError={() => setArt(false)} />}
              {/* the artwork's flowers (public/flowers.png) on the corners of the smaller card (phones/tablets) */}
              <span className="evx-bloom tl" aria-hidden="true" />
              <span className="evx-bloom br" aria-hidden="true" />

              <div className="evx-body">
                {ticket.line1 && <p className="evx-names">{ticket.line1}</p>}
                {ticket.intro && <p className="evx-kicker"><span>{ticket.intro}</span></p>}
                {ticket.line2 && <h3 className="evx-script">{ticket.line2}</h3>}
                <Flourish />
                {ticket.line3 && <p className="evx-lead">{ticket.line3}</p>}

                {facts.length > 0 && (
                  <div className="evx-facts" style={{ '--cols': facts.length }}>
                    {facts.map((fact) => (
                      <div className="evx-fact" key={fact.label}>
                        <span className="evx-badge">{fact.icon}</span>
                        <p className="evx-label"><span>{fact.label}</span></p>
                        <p className="evx-value">{fact.value}</p>
                        {fact.sub && <p className="evx-sub">{fact.sub}</p>}
                      </div>
                    ))}
                  </div>
                )}

                <div className="evx-strip">
                  {attire.map((item, i) => (
                    <div className="evx-note" key={i}>
                      <span className="evx-badge"><IconShirt /></span>
                      <div className="evx-note-main">
                        <p className="evx-note-title">{item.label || 'Attire'}</p>
                        <p className="evx-note-text">{[item.title, item.text].filter(Boolean).join('\n')}</p>
                      </div>
                    </div>
                  ))}
                  {colors.length > 0 && (
                    <div className="evx-note">
                      <span className="evx-badge"><IconPalette /></span>
                      <div className="evx-note-main">
                        <p className="evx-note-title">Attire Colors</p>
                        <div className="evx-swatches" role="img" aria-label="Suggested colours to wear: peach and coral tones">
                          {colors.map((color) => <span key={color} className="evx-swatch" style={{ background: color }} />)}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <Flourish />
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 7. PROGRAM FLOW
// ---------------------------------------------------------------------------

function Flow({ c, tone }) {
  return (
    <section className={`band ${tone}`} id="schedule">
      <div className="band-inner wide flow-inner">
        <Reveal>
          <SectionHead eyebrow="The celebration" title="Schedule" />
          <hr className="flow-rule" />
        </Reveal>

        <ol className="flow">
          {c.schedule.map((item, i) => (
            <li key={i}>
              <Reveal className="flow-row" delay={Math.min(i, 6) * 0.04}>
                <span className="flow-num">{toRoman(i + 1)}</span>
                <span className="flow-time">{item.time}</span>
                <div className="flow-body">
                  <h3 className="flow-title">{item.title}</h3>
                  {item.description && <p className="flow-desc">{item.description}</p>}
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 8. FAQ
// ---------------------------------------------------------------------------

function Faq({ c, tone }) {
  const [open, setOpen] = useState(-1);

  return (
    <section className={`band ${tone}`} id="faq">
      <div className="band-inner narrow">
        <Reveal><SectionHead eyebrow="Questions" title={c.faqTitle} intro={c.faqIntro} /></Reveal>

        <Reveal>
          <ol className="faqx">
            {c.faqs.map((item, i) => {
              const isOpen = open === i;
              return (
                <li key={i} className={`faqx-item${isOpen ? ' open' : ''}`}>
                  <span className="faqx-num" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                  <div className="faqx-main">
                    <button
                      type="button"
                      className="faqx-q"
                      aria-expanded={isOpen}
                      aria-controls={`faq-answer-${i}`}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                    >
                      <span>{item.q}</span>
                      <span className="faqx-chev"><IconChevron size={22} /></span>
                    </button>
                    {isOpen && <p className="faqx-a" id={`faq-answer-${i}`}>{item.a}</p>}
                  </div>
                </li>
              );
            })}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 9. SHARE PHOTOS (shown only when filled in the editor)
// ---------------------------------------------------------------------------

function PhotoShare({ c, tone }) {
  const share = c.photoShare;
  const url = safeUrl(share.url);

  return (
    <section className={`band ${tone}`} id="photos">
      <div className="band-inner narrow center-block">
        <Reveal>
          <SectionHead eyebrow="Capture the day" title={share.title} intro={share.text} />
          {url && (
            <a className="inv-btn ghost" href={url} target="_blank" rel="noreferrer">
              {share.linkLabel || 'Open album'}
            </a>
          )}
        </Reveal>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// 9b. THE CELEBRANTS: a framed portrait that overlaps the section above and the closing
// ---------------------------------------------------------------------------

function Couple({ c }) {
  const photo = c.couplePhoto || c.images?.[0];
  if (!photo) return null;

  return (
    <div className="couple">
      <Reveal className="couple-inner">
        {/* the photo sits behind the gold frame (public/frame.png), showing through its oval opening */}
        <figure className="couple-frame">
          <img
            className="couple-photo"
            src={photo}
            alt={`${c.nameOne} and ${c.nameTwo}`}
            style={{ objectPosition: c.couplePhotoPosition || 'center 35%' }}
            loading="lazy"
          />
          <img className="couple-gilt" src={`${ASSET}frame.png`} alt="" aria-hidden="true" loading="lazy" />
        </figure>
      </Reveal>
    </div>
  );
}

// ---------------------------------------------------------------------------
// 10. THANK YOU
// ---------------------------------------------------------------------------

function ThankYou({ tone }) {
  return (
    <section className={`band thanks ${tone}`} id="thanks">
      <div className="band-inner narrow">
        <Reveal>
          <h2 className="thanks-script">Thank You</h2>
          <p className="thanks-text">Your love, support, and presence mean so much to us as we celebrate this special milestone.</p>
          <hr className="thanks-rule" />
          <p className="thanks-text">We can&rsquo;t wait to share this meaningful day with you!</p>
          <div className="thanks-rings"><IconRings size={36} /></div>
        </Reveal>
      </div>

      <svg className="hills" viewBox="0 0 1440 170" preserveAspectRatio="none" aria-hidden="true">
        <path fill="currentColor" fillOpacity=".16" d="M0 70C240 10 420 30 640 70S1100 120 1440 50V170H0Z" />
        <path fill="currentColor" fillOpacity=".26" d="M0 110C220 60 460 90 700 115S1180 140 1440 90V170H0Z" />
        <path fill="currentColor" fillOpacity=".38" d="M0 145C300 110 620 150 900 140S1300 125 1440 135V170H0Z" />
      </svg>
    </section>
  );
}

// ---------------------------------------------------------------------------
// PAGE
// ---------------------------------------------------------------------------

export default function InvitationView({ content: c }) {
  const theme = c.theme || {};
  const style = {
    '--bg': theme.bg,
    '--text': theme.text,
    '--accent': theme.accent,
  };

  // Sections below the hero. A section with nothing to show is skipped, and the
  // background tones are handed out in order so neighbours never share a colour.
  const sections = [
    (c.story.title || c.story.text) && ((tone) => <Story key="story" c={c} tone={tone} />),
    ((tone) => <EventDetails key="details" c={c} tone={tone} />),
    c.schedule.length > 0 && ((tone) => <Flow key="schedule" c={c} tone={tone} />),
    (c.venue.name || c.venue.address || c.gettingThere.some((r) => !isAttire(r))) && ((tone) => <GettingThere key="directions" c={c} tone={tone} />),
    ((tone) => <RsvpSection key="rsvp" tone={tone} />),
    c.faqs.length > 0 && ((tone) => <Faq key="faq" c={c} tone={tone} />),
    (c.photoShare.title || c.photoShare.text) && ((tone) => <PhotoShare key="photos" c={c} tone={tone} />),
    ((tone) => <ThankYou key="thanks" tone={tone} />),
  ].filter(Boolean);

  // the framed photo goes right before the closing, overlapping both neighbours
  sections.splice(sections.length - 1, 0, () => <Couple key="couple" c={c} />);

  return (
    <main className="invite" style={style}>
      <Hero c={c} />

      {sections.map((render, i) => render(`tone-${i % 4}`))}

      <footer className="inv-footer">
        With love, {c.nameOne} &amp; {c.nameTwo}
        <small>MADE WITH LOVE · {`${c.nameOne} & ${c.nameTwo}`.toUpperCase()}</small>
      </footer>
    </main>
  );
}