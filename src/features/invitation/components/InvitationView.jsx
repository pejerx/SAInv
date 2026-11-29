import { Link } from 'react-router-dom';

import BackButton from '../../../shared/components/BackButton.jsx';
import { themeStyle, safeUrl } from '../../../shared/utils/theme.js';

import Reveal from './Reveal.jsx';
import Marquee from './Marquee.jsx';
import ParallaxGrid from './ParallaxGrid.jsx';

const initial = (name) => (name || '').trim().charAt(0).toUpperCase();

// --------------------------------------------------
// HERO
// --------------------------------------------------

function Hero({ c }) {
  return (
    <>
      <header className="inv-hero" id="top">
        <Reveal>
          <p className="eyebrow">{c.eyebrow}</p>
        </Reveal>

        <Reveal delay={0.1}>
          <h1>
            {c.nameOne}
            <span>&</span>
            {c.nameTwo}
          </h1>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="inv-subtitle">{c.subtitle}</p>
          <p className="inv-date">{c.dateLabel}</p>
        </Reveal>

        <div className="hero-ornament">✳</div>
      </header>

      <Marquee images={c.images} />
    </>
  );
}

// --------------------------------------------------
// SCHEDULE
// --------------------------------------------------

function Schedule({ scheduleDate, schedule, venue }) {
  if (!schedule.length && !venue.name) return null;
  const mapUrl = safeUrl(venue.mapUrl);

  return (
    <section className="inv-section" id="schedule">
      <Reveal>
        <p className="eyebrow">SAVE THE DATE</p>
        <h2>The Celebration</h2>
        {scheduleDate && <p className="section-lead">{scheduleDate}</p>}
        {venue.name && <p className="section-lead">{venue.name}</p>}
        {venue.address && <p className="muted pre-line">{venue.address}</p>}
      </Reveal>

      <div className="timeline">
        {schedule.map((item, index) => (
          <Reveal key={index} delay={index * 0.05}>
            <article className="timeline-item">
              <time>{item.time}</time>
              <div>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          </Reveal>
        ))}
      </div>

      {mapUrl && (
        <a href={mapUrl} target="_blank" rel="noreferrer" className="text-link">
          Get Directions ↗
        </a>
      )}
    </section>
  );
}

// --------------------------------------------------
// WEDDING PARTY
// --------------------------------------------------

function WeddingParty({ title, intro, party }) {
  if (!party.length) return null;

  return (
    <section className="inv-section section-alt" id="party">
      <Reveal>
        <p className="eyebrow">SURROUNDED BY LOVE</p>
        {title && <h2>{title}</h2>}
        {intro && <p className="muted section-intro pre-line">{intro}</p>}
      </Reveal>

      <div className="people-grid">
        {party.map((person, index) => (
          <Reveal key={index} delay={index * 0.05}>
            <article>
              <span>✧</span>
              <b>{person.name}</b>
              {person.text && <p>{person.text}</p>}
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// --------------------------------------------------
// GETTING THERE
// --------------------------------------------------

function GettingThere({ routes }) {
  if (!routes.length) return null;

  return (
    <section className="inv-section">
      <Reveal>
        <p className="eyebrow">A FEW DETAILS</p>
        <h2>Getting There</h2>
      </Reveal>

      <div className="detail-grid">
        {routes.map((route, index) => (
          <Reveal key={index} delay={index * 0.1}>
            <article>
              {route.label && <span className="detail-label">{route.label}</span>}
              <h3>{route.title}</h3>
              <p>{route.text}</p>
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// --------------------------------------------------
// FAQ
// --------------------------------------------------

function FAQ({ title, intro, faqs }) {
  if (!faqs.length) return null;

  return (
    <section className="inv-section section-alt">
      <Reveal>
        <p className="eyebrow">GOOD TO KNOW</p>
        {title && <h2>{title}</h2>}
        {intro && <p className="muted section-intro pre-line">{intro}</p>}
      </Reveal>

      <div className="faq-list">
        {faqs.map((item, index) => (
          <Reveal key={index} delay={index * 0.05}>
            <details>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

// --------------------------------------------------
// SHARE PHOTOS
// --------------------------------------------------

function PhotoShare({ photoShare }) {
  if (!photoShare.title && !photoShare.text) return null;
  const url = safeUrl(photoShare.url);

  return (
    <section className="inv-section photo-share">
      <Reveal>
        <p className="eyebrow">CAPTURE THE DAY</p>
        {photoShare.title && <h2>{photoShare.title}</h2>}
        {photoShare.text && <p className="muted pre-line">{photoShare.text}</p>}
        {url && (
          <a href={url} target="_blank" rel="noreferrer" className="button button-outline">
            {photoShare.linkLabel || 'Open album'} ↗
          </a>
        )}
      </Reveal>
    </section>
  );
}

// --------------------------------------------------
// RSVP TICKET
// --------------------------------------------------

function Ticket({ ticket, ticketCode }) {
  return (
    <section className="inv-section">
      <Reveal>
        <div className="ticket-card">
          {ticket.intro && <p className="eyebrow">{ticket.intro}</p>}
          {ticket.line1 && <p>{ticket.line1}</p>}
          {ticket.line2 && <h2>{ticket.line2}</h2>}
          {ticket.line3 && <p>{ticket.line3}</p>}

          <Link to="/rsvp" className="button button-dark">
            {ticket.button || 'Kindly RSVP →'}
          </Link>

          {ticketCode && <small className="ticket-code">{ticketCode}</small>}
        </div>
      </Reveal>
    </section>
  );
}

// --------------------------------------------------
// LOVE STORY
// --------------------------------------------------

function LoveStory({ story }) {
  if (!story.title && !story.text) return null;

  return (
    <section className="inv-section section-alt" id="story">
      <Reveal>
        <p className="eyebrow">THE YEARS, THE MEMORIES, THE LOVE</p>
        {story.title && <h2>{story.title}</h2>}
        {story.text && <p className="story-copy">{story.text}</p>}
      </Reveal>
    </section>
  );
}

// --------------------------------------------------
// MAIN INVITATION VIEW
// --------------------------------------------------

export default function InvitationView({ content: c }) {
  const monogram = `${initial(c.nameOne)}&${initial(c.nameTwo)}`;

  return (
    <div className="invitation-page" style={themeStyle(c.theme)}>
      <BackButton to="/" />

      <nav className="inv-nav">
        <a href="#top">{monogram}</a>

        <div>
          <a href="#schedule">The Day</a>
          <a href="#party">Our People</a>
          <a href="#story">Our Story</a>
          <Link to="/rsvp">RSVP</Link>
        </div>
      </nav>

      <Hero c={c} />

      <Schedule scheduleDate={c.scheduleDate} schedule={c.schedule} venue={c.venue} />

      <WeddingParty title={c.partyTitle} intro={c.partyIntro} party={c.party} />

      <GettingThere routes={c.gettingThere} />

      <ParallaxGrid images={c.images} />

      <FAQ title={c.faqTitle} intro={c.faqIntro} faqs={c.faqs} />

      <PhotoShare photoShare={c.photoShare} />

      <Ticket ticket={c.ticket} ticketCode={c.ticketCode} />

      <LoveStory story={c.story} />

      <footer className="inv-footer">
        <p>With love, {c.nameOne} & {c.nameTwo}</p>
        <small>MADE WITH LOVE · {`${c.nameOne} & ${c.nameTwo}`.toUpperCase()}</small>
      </footer>
    </div>
  );
}
