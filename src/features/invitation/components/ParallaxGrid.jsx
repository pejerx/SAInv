import { useRef } from 'react';
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react';

export default function ParallaxGrid({ images = [] }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const yLeft = useTransform(scrollYProgress, [0, 1], [70, -70]);
  const yRight = useTransform(scrollYProgress, [0, 1], [-40, 40]);

  const valid = images.filter(Boolean);
  const left = valid.filter((_, i) => i % 2 === 0);
  const right = valid.filter((_, i) => i % 2 === 1);

  return (
    <div className="pgrid" ref={ref}>
      <motion.div className="pcol" style={{ y: reduceMotion ? 0 : yLeft }}>
        {left.map((src, i) => <img key={i} src={src} alt="" loading="lazy" />)}
      </motion.div>
      <motion.div className="pcol" style={{ y: reduceMotion ? 0 : yRight }}>
        {right.map((src, i) => <img key={i} src={src} alt="" loading="lazy" />)}
      </motion.div>
    </div>
  );
}