"use client";
import { motion } from "motion/react";

const draw = (delay = 0, duration = 1.1) => ({
  initial: { pathLength: 0, opacity: 0 },
  whileInView: { pathLength: 1, opacity: 1 },
  viewport: { once: true },
  transition: { pathLength: { duration, delay, ease: [0.65, 0, 0.35, 1] as const }, opacity: { duration: 0.01, delay } },
});

/** Hand-drawn underline that draws itself in. */
export function Scribble({ className = "", delay = 0.9, color = "currentColor" }: { className?: string; delay?: number; color?: string }) {
  return (
    <svg viewBox="0 0 300 24" fill="none" className={className} preserveAspectRatio="none" aria-hidden>
      <motion.path d="M4 16 C 60 6, 120 4, 180 9 S 270 18, 296 8" stroke={color} strokeWidth="5" strokeLinecap="round" {...draw(delay)} />
      <motion.path d="M30 20 C 90 14, 170 13, 250 17" stroke={color} strokeWidth="3" strokeLinecap="round" opacity={0.6} {...draw(delay + 0.5, 0.8)} />
    </svg>
  );
}

/** Loopy hand-drawn arrow. */
export function HandArrow({ className = "", delay = 0.4 }: { className?: string; delay?: number }) {
  return (
    <svg viewBox="0 0 80 60" fill="none" className={className} aria-hidden>
      <motion.path d="M6 8 C 30 4, 46 18, 36 30 C 28 40, 18 28, 30 24 C 46 18, 60 34, 70 50" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" {...draw(delay)} />
      <motion.path d="M58 46 L 70 51 L 70 38" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" {...draw(delay + 1, 0.3)} />
    </svg>
  );
}

/** Four-point sparkle that twinkles. */
export function Sparkle({ className = "", delay = 0 }: { className?: string; delay?: number }) {
  return (
    <motion.svg viewBox="0 0 24 24" className={className} aria-hidden
      animate={{ scale: [0.6, 1.1, 0.6], rotate: [0, 45, 0], opacity: [0.4, 1, 0.4] }}
      transition={{ duration: 2.6, repeat: Infinity, delay, ease: "easeInOut" }}>
      <path d="M12 0 C 13 8, 16 11, 24 12 C 16 13, 13 16, 12 24 C 11 16, 8 13, 0 12 C 8 11, 11 8, 12 0 Z" fill="currentColor" />
    </motion.svg>
  );
}

export function Heart({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden fill="currentColor">
      <path d="M12 21 C 4 15, 1 10, 4 6 C 6.5 3, 10 4, 12 7 C 14 4, 17.5 3, 20 6 C 23 10, 20 15, 12 21 Z" />
    </svg>
  );
}

/** Strip of washi tape for polaroids. */
export function Tape({ className = "", color = "rgba(233,195,192,0.75)" }: { className?: string; color?: string }) {
  return (
    <span aria-hidden className={`absolute block h-6 w-20 ${className}`}
      style={{ background: `repeating-linear-gradient(45deg, ${color} 0 6px, rgba(255,255,255,0.35) 6px 9px)`, clipPath: "polygon(3% 0, 97% 4%, 100% 50%, 96% 100%, 2% 96%, 0 50%)" }} />
  );
}

/** Scalloped edge: put it at the bottom of a section, `color` = that section's background. */
export function ScallopEdge({ color }: { color: string }) {
  return <div aria-hidden className="scallop relative z-10 -mb-[14px]" style={{ backgroundColor: color }} />;
}
