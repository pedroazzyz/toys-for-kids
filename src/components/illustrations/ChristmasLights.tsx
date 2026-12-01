"use client";

import { motion } from "framer-motion";
import { C, line } from "@/lib/palette";
import { useAmbientMotion } from "@/lib/motion";

const WIDTH = 1200;
const SWAGS = 5;
const SWAG_W = WIDTH / SWAGS;
const TOP = 6;
const SAG = 74;
const COLORS = [C.red, C.yellow, C.green, C.blue, C.orange];

type Bulb = { x: number; y: number; angle: number; color: string };

// Points along each quadratic "swag" of wire. Computed once, deterministic.
const BULBS: Bulb[] = (() => {
  const out: Bulb[] = [];
  let n = 0;
  for (let s = 0; s < SWAGS; s++) {
    const x0 = s * SWAG_W;
    const p0 = { x: x0, y: TOP };
    const p1 = { x: x0 + SWAG_W / 2, y: SAG };
    const p2 = { x: x0 + SWAG_W, y: TOP };
    for (const t of [0.2, 0.5, 0.8]) {
      const mt = 1 - t;
      const x = mt * mt * p0.x + 2 * mt * t * p1.x + t * t * p2.x;
      const y = mt * mt * p0.y + 2 * mt * t * p1.y + t * t * p2.y;
      const dx = 2 * mt * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
      const dy = 2 * mt * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
      const angle = (Math.atan2(dy, dx) * 180) / Math.PI * 0.6;
      out.push({ x, y, angle, color: COLORS[n % COLORS.length] });
      n++;
    }
  }
  return out;
})();

const WIRE = Array.from({ length: SWAGS }, (_, s) => {
  const x0 = s * SWAG_W;
  return `${s === 0 ? `M${x0 - 20} ${TOP - 4} L${x0} ${TOP}` : ""} Q${x0 + SWAG_W / 2} ${SAG} ${x0 + SWAG_W} ${TOP}`;
}).join(" ");

export function ChristmasLights({ className }: { className?: string }) {
  const move = useAmbientMotion();
  return (
    <svg
      viewBox={`0 0 ${WIDTH} 112`}
      preserveAspectRatio="xMidYMin slice"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      <path d={`${WIRE} L${WIDTH + 20} ${TOP - 4}`} fill="none" stroke={C.ink} strokeWidth={4} />
      {BULBS.map((b, i) => (
        <g key={i} transform={`translate(${b.x.toFixed(1)} ${b.y.toFixed(1)}) rotate(${b.angle.toFixed(1)})`}>
          <rect x={-8} y={-2} width={16} height={15} rx={3} fill="#2B2B2B" {...line} strokeWidth={4} />
          <motion.path
            d="M-13 15 C-16 32 -8 48 0 50 C8 48 16 32 13 15 Z"
            fill={b.color}
            {...line}
            strokeWidth={4}
            animate={move ? { opacity: [1, 0.5, 1] } : undefined}
            transition={{ duration: 2.6, delay: (i % 5) * 0.45 + (i % 2) * 0.2, repeat: Infinity, ease: "easeInOut" }}
          />
          <ellipse cx={-5} cy={26} rx={3} ry={6} fill={C.white} opacity={0.75} />
        </g>
      ))}
    </svg>
  );
}
