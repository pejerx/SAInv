// Which part of a photo stays inside its arch, by file name ("1.png": "45% 50%").
// Photos not listed are centred.
function focusFor(src, focus = {}) {
  const file = String(src).split(/[?#]/)[0].split('/').pop();
  return focus[file] || 'center';
}

export default function Marquee({ images = [], focus }) {
  const valid = images.filter(Boolean);
  if (!valid.length) return null;

  // Repeat short lists so the strip always fills the screen,
  // then duplicate once more so the loop is seamless.
  const base = Array.from({ length: Math.max(1, Math.ceil(6 / valid.length)) }, () => valid).flat();
  const list = [...base, ...base];

  return (
    <div className="marquee" aria-hidden="true">
      <div className="marquee-track">
        {list.map((src, i) => (
          <img key={i} src={src} alt="" loading="lazy" draggable="false" style={{ objectPosition: focusFor(src, focus) }} />
        ))}
      </div>
    </div>
  );
}
