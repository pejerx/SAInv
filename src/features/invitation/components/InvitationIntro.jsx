import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./InvitationIntro.css";

// Total length of the opening sequence (see the timeline in InvitationIntro.css).
const OPEN_MS = 4800;
const OPEN_MS_REDUCED = 700;

// Wavy outline of the wax seal: a circle with soft, uneven bumps like poured wax.
const SEAL_PATH = (() => {
  const points = [];
  for (let i = 0; i < 72; i += 1) {
    const a = (i / 72) * Math.PI * 2;
    const r = 46 + 2.6 * Math.sin(a * 9) + 1.4 * Math.sin(a * 4 + 1);
    points.push(`${(50 + r * Math.cos(a)).toFixed(2)} ${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${points.join("L")}Z`;
})();

function WaxSeal() {
  return (
    <svg className="intro-wax-seal" viewBox="0 0 100 100" aria-hidden="true">
      <defs>
        <radialGradient id="intro-wax" cx="36%" cy="30%" r="75%">
          <stop offset="0" stopColor="#dcae80" />
          <stop offset=".5" stopColor="#b47a4c" />
          <stop offset="1" stopColor="#7a4626" />
        </radialGradient>
      </defs>
      <path d={SEAL_PATH} fill="url(#intro-wax)" />
      <circle cx="50" cy="50" r="31" fill="none" stroke="rgba(90,48,22,.45)" strokeWidth="2.4" />
      <circle cx="50" cy="50" r="31" fill="none" stroke="rgba(255,226,190,.4)" strokeWidth="1" transform="translate(-.8 -.8)" />
      <circle cx="50" cy="50" r="25" fill="none" stroke="rgba(255,226,190,.28)" strokeWidth=".8" strokeDasharray="1.6 2.4" />
      <text x="50.8" y="58.8" textAnchor="middle" className="seal-text seal-text-shadow">S&amp;R</text>
      <text x="50" y="58" textAnchor="middle" className="seal-text">S&amp;R</text>
    </svg>
  );
}

export default function InvitationIntro() {
  const [isOpening, setIsOpening] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpening) return undefined;
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => navigate("/home"), reduced ? OPEN_MS_REDUCED : OPEN_MS);
    return () => clearTimeout(timer);
  }, [isOpening, navigate]);

  const openInvitation = () => {
    if (!isOpening) setIsOpening(true);
  };

  return (
    <div
      className={`invitation-intro ${isOpening ? "is-opening" : ""}`}
      onClick={openInvitation}
      role="button"
      tabIndex={0}
      aria-label="Touch to open the invitation"
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openInvitation();
        }
      }}
    >
      <div className="intro-heading">
        <span className="intro-eyebrow">A SPECIAL INVITATION</span>
        <h1>With Love,</h1>
        <p>Sherry &amp; Rexie</p>
        <span className="intro-date">DECEMBER 21, 2026</span>
      </div>

      <div className="intro-envelope-wrapper">
        <div className="intro-envelope">
          {/* inside of the envelope (patterned liner) */}
          <div className="env-back" />

          {/* the letter */}
          <div className="intro-invitation-card">
            <div className="card-frame">
              <span className="card-monogram">S&amp;R</span>
              <span className="card-small-text">PLEASE JOIN US</span>
              <span className="card-names">Sherry &amp; Rexie</span>
              <svg className="card-flourish" viewBox="0 0 120 12" aria-hidden="true">
                <path d="M0 6h46M74 6h46" />
                <path d="M60 1.5c-4 0-5.5 4.5-10 4.5 4.5 0 6 4.5 10 4.5s5.5-4.5 10-4.5c-4.5 0-6-4.5-10-4.5z" />
              </svg>
              <span className="card-anniversary">25 YEARS OF LOVE</span>
              <span className="card-card-date">December 21, 2026</span>
            </div>
          </div>

          {/* front pocket: side folds + bottom fold */}
          <div className="env-pocket">
            <span className="env-side env-left" />
            <span className="env-side env-right" />
            <span className="env-bottom-wrap"><span className="env-bottom" /></span>
          </div>

          {/* top flap, carrying the wax seal */}
          <div className="env-flap">
            <span className="flap-outside"><span className="flap-face" /></span>
            <span className="flap-inside" />
            <WaxSeal />
          </div>
        </div>
      </div>

      <div className="intro-instruction">
        <span className="intro-touch-icon">✧</span>
        <span>{isOpening ? "Opening your invitation..." : "TOUCH TO OPEN"}</span>
        <span className="intro-instruction-line" />
      </div>

      <div className="intro-footer">
        CELEBRATING 25 YEARS TOGETHER · WITH LOVE, SHERRY &amp; REXIE
      </div>
    </div>
  );
}
