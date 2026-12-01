"use client";

import { motion } from "framer-motion";
import { C } from "@/lib/palette";
import { useAmbientMotion } from "@/lib/motion";

/** An asterisk-style snowflake, as in the brand illustration. */
export function Snowflake({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
      <path
        d="M12 2 V22 M2 12 H22 M4.9 4.9 L19.1 19.1 M19.1 4.9 L4.9 19.1"
        stroke={C.ink}
        strokeWidth={2.2}
        strokeLinecap="round"
      />
    </svg>
  );
}

// Deterministic so server and client render identically.
const FLAKES = [
  { left: 4, size: 18, duration: 19, delay: 0, top: 18, mobile: true },
  { left: 13, size: 14, duration: 23, delay: 6, top: 52, mobile: false },
  { left: 22, size: 20, duration: 17, delay: 11, top: 34, mobile: true },
  { left: 31, size: 12, duration: 25, delay: 3, top: 70, mobile: false },
  { left: 41, size: 16, duration: 21, delay: 14, top: 12, mobile: false },
  { left: 52, size: 13, duration: 24, delay: 8, top: 60, mobile: true },
  { left: 61, size: 19, duration: 18, delay: 2, top: 28, mobile: false },
  { left: 70, size: 14, duration: 22, delay: 12, top: 76, mobile: true },
  { left: 79, size: 17, duration: 20, delay: 5, top: 42, mobile: false },
  { left: 88, size: 12, duration: 26, delay: 9, top: 20, mobile: true },
  { left: 95, size: 18, duration: 19, delay: 15, top: 58, mobile: false },
];

export function Snowfall({ className = "" }: { className?: string }) {
  const move = useAmbientMotion();
  return (
    <div className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`} aria-hidden="true">
      {/* Falling flakes (hidden by CSS when the user prefers reduced motion) */}
      {FLAKES.map((f, i) => (
        <motion.div
          key={`fall-${i}`}
          className={`absolute opacity-60 motion-reduce:hidden ${f.mobile ? "" : "max-sm:hidden"}`}
          style={{ left: `${f.left}%`, top: -24, width: f.size, height: f.size }}
          animate={move ? { y: [0, 1000], x: [0, 14, -10, 0], rotate: [0, 180] } : undefined}
          transition={{
            y: { duration: f.duration, delay: f.delay, repeat: Infinity, ease: "linear" },
            x: { duration: f.duration / 3, repeat: Infinity, ease: "easeInOut" },
            rotate: { duration: f.duration, repeat: Infinity, ease: "linear" },
          }}
        >
          <Snowflake className="h-full w-full" />
        </motion.div>
      ))}
      {/* Static flakes for reduced motion */}
      {FLAKES.map((f, i) => (
        <div
          key={`still-${i}`}
          className={`absolute hidden opacity-60 motion-reduce:block ${f.mobile ? "" : "max-sm:!hidden"}`}
          style={{ left: `${f.left}%`, top: `${f.top}%`, width: f.size, height: f.size }}
        >
          <Snowflake className="h-full w-full" />
        </div>
      ))}
    </div>
  );
}

/** Rolling snowbank with an outline only along the top edge. */
export function SnowGround({ className }: { className?: string }) {
  const top =
    "M0 40 C100 12 200 12 300 34 C400 56 500 18 620 28 C740 38 820 6 940 24 C1040 40 1120 18 1200 30";
  return (
    <svg viewBox="0 0 1200 90" preserveAspectRatio="none" className={className} aria-hidden="true" focusable="false">
      <path d={`${top} L1200 90 L0 90 Z`} fill={C.snow} />
      <path d={top} fill="none" stroke={C.ink} strokeWidth={3} vectorEffect="non-scaling-stroke" />
    </svg>
  );
}
