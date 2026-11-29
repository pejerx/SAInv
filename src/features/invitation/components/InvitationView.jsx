import { Link } from 'react-router-dom';
import Reveal from './Reveal.jsx';
import Marquee from './Marquee.jsx';
import ParallaxGrid from './ParallaxGrid.jsx';
import './InvitationView.css';

// Only allow normal web links in buttons coming from editable content.
const safeUrl = (url) => (/^https?:\/\//i.test((url || '').trim()) ? url.trim() : '');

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

      <Marquee images={c.images} />
    </header>
  );
}

function Venue({ venue }) {
  const mapUrl = safeUrl(venue.mapUrl);
  return (
    <div className="venue">
      <h4>{venue.name}</h4>
      {venue.address && <p className="muted">{venue.address}</p>}
      {mapUrl && (
        <a className="inv-btn ghost" href={mapUrl} target="_blank" rel="noreferrer">
          Get Directions
        </a>
      )}
    </div>
  );
}

function Schedule({ c }) {
  const { schedule, venue, scheduleDate } = c;
  if (!schedule.length && !venue.name) return null;

  return (
    <section className="section" id="schedule">
      <Reveal>
        <h2 className="label">The Celebration</h2>
        {scheduleDate && <p className="date small">{scheduleDate}</p>}
      </Reveal>

      {schedule.length > 0 ? (
        <ol className="timeline">
          {schedule.map((item, i) => (
            <li key={i}>
              <Reveal>
                <p className="time">{item.time}</p>
                <h3>{item.title}</h3>
                <p className="muted">{item.description}</p>
                {i === 0 && venue.name && <Venue venue={venue} />}
              </Reveal>
            </li>
          ))}
        </ol>
      ) : (
        <Reveal><Venue venue={venue} /></Reveal>
      )}
    </section>
  );
}

function Party({ c }) {
  if (!c.party.length) return null;

  return (
    <section className="section" id="party">
      <Reveal>
        {c.partyTitle && <h2 className="title">{c.partyTitle}</h2>}
        {c.partyIntro && <p className="muted center-intro">{c.partyIntro}</p>}
      </Reveal>

      <div className="party">
        {c.party.map((person, i) => (
          <Reveal key={i} className="party-card">
            <h3>{person.name}</h3>
            {person.text && <p className="muted">{person.text}</p>}
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function GettingThere({ c }) {
  if (!c.gettingThere.length) return null;

  return (
    <section className="section">
      <Reveal><h2 className="title">A Few Details</h2></Reveal>

      {c.gettingThere.map((route, i) => (
        <Reveal key={i} className="route">
          {route.label && <p className="eyebrow">{route.label}</p>}
          <h3 className="title small">{route.title}</h3>
          {route.text && <p className="muted">{route.text}</p>}
        </Reveal>
      ))}
    </section>
  );
}

function Faq({ c }) {
  if (!c.faqs.length) return null;

  return (
    <section className="section">
      <Reveal>
        {c.faqTitle && <h2 className="title">{c.faqTitle}</h2>}
        {c.faqIntro && <p className="muted center-intro">{c.faqIntro}</p>}
      </Reveal>

      <div className="faq">
        {c.faqs.map((item, i) => (
          <Reveal key={i}>
            <details>
              <summary>{item.q}</summary>
              <p className="muted">{item.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

function PhotoShare({ c }) {
  const share = c.photoShare;
  if (!share.title && !share.text) return null;
  const url = safeUrl(share.url);

  return (
    <section className="section">
      <Reveal>
        {share.title && <h2 className="title small">{share.title}</h2>}
        {share.text && <p className="muted center-intro">{share.text}</p>}
        {url && (
          <div className="center-actions">
            <a className="inv-btn ghost" href={url} target="_blank" rel="noreferrer">
              {share.linkLabel || 'Open album'}
            </a>
          </div>
        )}
      </Reveal>
    </section>
  );
}

function Ticket({ c }) {
  const { ticket } = c;

  return (
    <section className="section">
      <Reveal className="ticket">
        {c.ticketCode && <p className="barcode">{c.ticketCode}</p>}
        {ticket.intro && <p className="eyebrow">{ticket.intro}</p>}
        {ticket.line1 && <p className="ticket-line">{ticket.line1}</p>}
        {ticket.line2 && <h2 className="title small">{ticket.line2}</h2>}
        {ticket.line3 && <p className="date small">{ticket.line3}</p>}
        <hr />
        <Link to="/rsvp" className="inv-btn solid">{ticket.button || 'Kindly RSVP'}</Link>
        <p className="barcode">{`${c.nameOne} & ${c.nameTwo}`.toUpperCase()}</p>
      </Reveal>
    </section>
  );
}

function Story({ c }) {
  if (!c.story.title && !c.story.text) return null;

  return (
    <section className="section center">
      <Reveal>
        {c.story.title && <h2 className="title small">{c.story.title}</h2>}
        {c.story.text && <p className="muted story">{c.story.text}</p>}
      </Reveal>
    </section>
  );
}

export default function InvitationView({ content: c }) {
  const theme = c.theme || {};
  const style = {
    '--bg': theme.bg,
    '--text': theme.text,
    '--accent': theme.accent,
    '--card': `color-mix(in srgb, ${theme.bg || '#f7f3ed'} 30%, #fffdf9)`,
  };
  const hasImages = c.images.some(Boolean);

  return (
    <main className="invite" style={style}>
      <Hero c={c} />
      <Schedule c={c} />
      <Party c={c} />
      <GettingThere c={c} />
      {hasImages && <ParallaxGrid images={c.images} />}
      <Faq c={c} />
      <PhotoShare c={c} />
      <Ticket c={c} />
      <Story c={c} />

      <footer className="inv-footer">
        With love, {c.nameOne} &amp; {c.nameTwo}
        <small>MADE WITH LOVE · {`${c.nameOne} & ${c.nameTwo}`.toUpperCase()}</small>
      </footer>
    </main>
  );
}