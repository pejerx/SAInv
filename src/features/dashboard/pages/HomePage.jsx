
import { Link } from 'react-router-dom';
import { useInvitation } from '../../../shared/hooks/useInvitation.js';

export default function HomePage() {
  const { content } = useInvitation();

  return (
    <div className="landing">
      <header className="landing-nav">
        <Link to="/home" className="brand">
          <span className="brand-mark">S&R</span>
          <b>Sherry & Rexie</b>
        </Link>

        <Link to="/login" className="text-link">
          Admin login ↗
        </Link>
      </header>

      <section className="landing-hero">
        <p className="eyebrow">A SILVER CELEBRATION OF LOVE</p>

        <h1>
          {content.nameOne} <i>&</i>
          <br />
          {content.nameTwo}
        </h1>

        <p className="landing-subtitle">
          {content.subtitle}
        </p>

        <p className="landing-date">
          {content.dateLabel} <span>·</span> {content.venue.name}
        </p>

        <div className="landing-actions">
          <Link className="button button-dark" to="/invitation">
            View invitation
          </Link>

          <Link className="button button-outline" to="/rsvp">
            RSVP now
          </Link>
        </div>

        <div className="landing-flower">✳</div>
      </section>

      <footer className="landing-footer">
        CELEBRATING 25 YEARS TOGETHER · WITH LOVE, SHERRY & REXIE
      </footer>
    </div>
  );
}
