
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./InvitationIntro.css";

export default function InvitationIntro() {
  const [isOpening, setIsOpening] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOpening) return;

    const timer = setTimeout(() => {
      navigate("/home");
    }, 1700);

    return () => clearTimeout(timer);
  }, [isOpening, navigate]);

  const openInvitation = () => {
    if (!isOpening) {
      setIsOpening(true);
    }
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
          <div className="intro-envelope-back">
            <div className="intro-ornament intro-ornament-top">
              ❧ ❦ ❧
            </div>
            <div className="intro-ornament intro-ornament-bottom">
              ❧ ❦ ❧
            </div>
          </div>

          <div className="intro-invitation-card">
            <span className="card-monogram">S&amp;R</span>
            <span className="card-small-text">PLEASE JOIN US</span>
            <span className="card-names">Sherry &amp; Rexie</span>
            <span className="card-anniversary">25 YEARS OF LOVE</span>
            <span className="card-card-date">December 21, 2026</span>
          </div>

          <div className="intro-envelope-left" />
          <div className="intro-envelope-right" />
          <div className="intro-envelope-bottom" />

          <div className="intro-envelope-flap">
            <div className="flap-ornament">❦</div>
          </div>

          <div className="intro-wax-seal">
            <span>S&amp;R</span>
          </div>
        </div>
      </div>

      <div className="intro-instruction">
        <span className="intro-touch-icon">✧</span>
        <span>
          {isOpening ? "Opening your invitation..." : "TOUCH TO OPEN"}
        </span>
        <span className="intro-instruction-line" />
      </div>

      <div className="intro-footer">
        CELEBRATING 25 YEARS TOGETHER · WITH LOVE, SHERRY &amp; REXIE
      </div>
    </div>
  );
}
