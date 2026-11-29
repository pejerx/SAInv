
export default function Marquee({ images = [] }) {
  const validImages = images.filter(Boolean);

  if (!validImages.length) return null;

  // Duplicate the images to create a seamless loop.
  const duplicatedImages = [...validImages, ...validImages];

  return (
    <div
      className="marquee"
      aria-label="Wedding photographs"
    >
      <div className="marquee-track">
        {duplicatedImages.map((src, index) => (
          <div className="marquee-item" key={`${src}-${index}`}>
            <img
              src={src}
              alt={`Sherry and Rexie wedding memory ${index % validImages.length + 1}`}
              loading="lazy"
              draggable="false"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
