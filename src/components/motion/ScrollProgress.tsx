'use client';

import { motion, useScroll, useSpring } from 'motion/react';

/** Thin brand-red reading progress bar fixed to the top of the viewport. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left z-[70] bg-gradient-to-r from-[#D71920] via-[#FF4B4B] to-[#FFB800]"
    />
  );
}
