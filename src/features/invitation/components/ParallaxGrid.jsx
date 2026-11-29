
import { useRef } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useReducedMotion,
} from 'motion/react';

export default function ParallaxGrid({ images = [] }) {
  const containerRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  const validImages = images.filter(Boolean);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  // Different movement speeds for each column.
  const leftY = useTransform(
    scrollYProgress,
    [0, 1],
    [70, -70]
  );

  const rightY = useTransform(
    scrollYProgress,
    [0, 1],
    [-40, 40]
  );

  const leftImages = validImages.filter(
    (_, index) => index % 2 === 0
  );

  const rightImages = validImages.filter(
    (_, index) => index % 2 !== 0
  );

  if (!validImages.length) return null;

  return (
    <section className="parallax-section">
      <div className="parallax-heading">
        <p className="eyebrow">A COLLECTION OF MEMORIES</p>
        <h2>Moments Together</h2>
        <p>
          Twenty-five years of love, memories, and
          beautiful moments.
        </p>
      </div>

      <div className="parallax-grid" ref={containerRef}>
        <motion.div
          className="parallax-column"
          style={{ y: shouldReduceMotion ? 0 : leftY }}
        >
          {leftImages.map((src, index) => (
            <img
              key={`left-${index}`}
              src={src}
              alt={`Wedding memory ${index + 1}`}
              loading="lazy"
            />
          ))}
        </motion.div>

        <motion.div
          className="parallax-column parallax-column-right"
          style={{ y: shouldReduceMotion ? 0 : rightY }}
        >
          {rightImages.map((src, index) => (
            <img
              key={`right-${index}`}
              src={src}
              alt={`Wedding memory ${index + 2}`}
              loading="lazy"
            />
          ))}
        </motion.div>
      </div>
    </section>
  );
}
