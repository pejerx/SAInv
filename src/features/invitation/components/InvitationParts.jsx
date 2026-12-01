// Small building blocks shared by the invitation sections: section heading + line icons.

export function SectionHead({ eyebrow, title, intro }) {
  return (
    <div className="sec-head">
      {eyebrow && <p className="sec-eyebrow"><span>{eyebrow}</span></p>}
      {title && <h2 className="sec-title">{title}</h2>}
      {intro && <p className="sec-intro">{intro}</p>}
    </div>
  );
}

function Svg({ size = 26, children }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {children}
    </svg>
  );
}

export const IconCalendar = (p) => (
  <Svg {...p}><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4" /></Svg>
);
export const IconClock = (p) => (
  <Svg {...p}><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></Svg>
);
export const IconPin = (p) => (
  <Svg {...p}><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></Svg>
);
export const IconBus = (p) => (
  <Svg {...p}><rect x="4" y="3.5" width="16" height="14" rx="2.5" /><path d="M4 11h16M8 17.5V20M16 17.5V20" /><circle cx="8.5" cy="14.3" r=".7" /><circle cx="15.5" cy="14.3" r=".7" /></Svg>
);
export const IconCar = (p) => (
  <Svg {...p}><path d="M5 16v-5l1.8-4.5a1.5 1.5 0 0 1 1.4-1h7.6a1.5 1.5 0 0 1 1.4 1L19 11v5M3.5 16h17M7 16v2.5M17 16v2.5M5 11h14" /></Svg>
);
export const IconShirt = (p) => (
  <Svg {...p}><path d="M8.5 4 4 6.5l2 4 2-1V20h8V9.5l2 1 2-4L15.5 4a3.5 3.5 0 0 1-7 0z" /></Svg>
);
export const IconMail = (p) => (
  <Svg {...p}><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="m3.5 7 8.5 6.5L20.5 7" /></Svg>
);
export const IconRings = (p) => (
  <Svg {...p}><circle cx="9" cy="12" r="5.5" /><circle cx="15" cy="12" r="5.5" /></Svg>
);
export const IconChevron = (p) => (
  <Svg {...p}><path d="m6 9 6 6 6-6" /></Svg>
);
export const IconPlus = (p) => (
  <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>
);
export const IconClose = (p) => (
  <Svg {...p}><path d="M6 6l12 12M18 6 6 18" /></Svg>
);
export const IconUser = (p) => (
  <Svg {...p}><circle cx="12" cy="8.5" r="3.5" /><path d="M5 20c.8-3.6 3.6-5.5 7-5.5s6.2 1.9 7 5.5" /></Svg>
);


export const IconTaxi = (p) => (
  <Svg {...p}><path d="M10 2.8h4v2.2h-4zM5 16v-5l1.8-4.5a1.5 1.5 0 0 1 1.4-1h7.6a1.5 1.5 0 0 1 1.4 1L19 11v5M3.5 16h17M7 16v2.5M17 16v2.5M5 11h14" /></Svg>
);

export const IconPalette = (p) => (
  <Svg {...p}>
    <path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-.5-.2-.9-.5-1.3-.3-.3-.5-.8-.5-1.2 0-1 .8-1.8 1.8-1.8h2.1a3.8 3.8 0 0 0 3.8-3.8C20.5 6.9 16.7 3.5 12 3.5z" />
    <circle cx="7.6" cy="11.2" r="1" /><circle cx="9.6" cy="7.4" r="1" /><circle cx="14" cy="6.9" r="1" /><circle cx="16.9" cy="10" r="1" />
  </Svg>
);
export const IconCalendarCheck = (p) => (
  <Svg {...p}><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4" /></Svg>
);
export const IconUsers = (p) => (
  <Svg {...p}>
    <circle cx="12" cy="8" r="3" /><path d="M6.5 19c.6-3 2.8-4.8 5.5-4.8s4.9 1.8 5.5 4.8" />
    <circle cx="5.6" cy="10" r="2.2" /><path d="M2.5 17.5c.4-2 1.6-3.3 3.3-3.6" />
    <circle cx="18.4" cy="10" r="2.2" /><path d="M21.5 17.5c-.4-2-1.6-3.3-3.3-3.6" />
  </Svg>
);
export const IconUtensils = (p) => (
  <Svg {...p}><path d="M6 3v6.5a2 2 0 0 0 4 0V3M8 3v18M16.5 21V3c-2 1-3.5 3.6-3.5 7v3.5h3.5" /></Svg>
);
export const IconMessage = (p) => (
  <Svg {...p}><path d="M12 4c4.7 0 8.5 3.1 8.5 7s-3.8 7-8.5 7c-1 0-2-.1-2.9-.4L5 20l.9-3.6C4.4 15 3.5 13.1 3.5 11c0-3.9 3.8-7 8.5-7z" /><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" strokeWidth="2.2" /></Svg>
);
export const IconHeart = (p) => (
  <Svg {...p}><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.2a4.3 4.3 0 0 1 7.5 2.6C19.5 15.4 12 20 12 20z" /></Svg>
);
export const IconSend = (p) => (
  <Svg {...p}><path d="M21 3 3 10.5l7 2.5 2.5 7L21 3zM10 13l4.5-4.5" /></Svg>
);

// Faint leafy branch used to decorate section backgrounds (Event Details, Our Story).
const LEAVES = [
  [60, 172, -52], [61, 152, 48], [62, 130, -46], [64, 108, 42],
  [66, 86, -40], [68, 64, 36], [69, 44, -34], [71, 24, 30], [72, 10, 4],
];
export function Sprig({ className = '' }) {
  return (
    <svg className={`sprig ${className}`} viewBox="0 0 120 200" aria-hidden="true" focusable="false">
      <path d="M60 198C57 150 62 92 72 8" fill="none" stroke="currentColor" strokeWidth="1.5" />
      {LEAVES.map(([x, y, angle]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y}) rotate(${angle})`}>
          <path d="M0 0C-9-10-9-26 0-36C9-26 9-10 0 0Z" fill="currentColor" fillOpacity=".16" stroke="currentColor" strokeWidth="1.2" />
          <path d="M0-2V-32" stroke="currentColor" strokeWidth=".8" />
        </g>
      ))}
    </svg>
  );
}

// Small ornament used as a divider on the Event Details card.
export function Flourish() {
  return (
    <svg className="flourish" viewBox="0 0 200 20" aria-hidden="true" focusable="false">
      <path d="M4 10h66M130 10h66" stroke="currentColor" strokeWidth="1" />
      <path d="M100 4c-6 0-8 6-14 6 6 0 8 6 14 6 6 0 8-6 14-6-6 0-8-6-14-6z" fill="none" stroke="currentColor" strokeWidth="1.1" />
      <path d="M84 10c-4-5-9-5-12 0M116 10c4-5 9-5 12 0" fill="none" stroke="currentColor" strokeWidth="1" />
      <circle cx="100" cy="10" r="1.8" fill="currentColor" />
    </svg>
  );
}