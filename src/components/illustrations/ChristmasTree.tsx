"use client";

import { motion } from "framer-motion";
import { C, line, starPath } from "@/lib/palette";
import { loop, useAmbientMotion } from "@/lib/motion";

const GARLAND = [
  { cx: 64, cy: 286 }, { cx: 104, cy: 296 }, { cx: 148, cy: 298 }, { cx: 194, cy: 290 },
  { cx: 80, cy: 206 }, { cx: 116, cy: 214 }, { cx: 156, cy: 214 }, { cx: 190, cy: 206 },
  { cx: 100, cy: 134 }, { cx: 132, cy: 140 }, { cx: 164, cy: 134 },
];
const ORNAMENTS = [
  { cx: 92, cy: 250, fill: C.red }, { cx: 176, cy: 248, fill: C.blue },
  { cx: 132, cy: 178, fill: C.red }, { cx: 132, cy: 260, fill: C.yellow },
];

export function ChristmasTree({ className }: { className?: string }) {
  const move = useAmbientMotion();
  return (
    <svg viewBox="0 0 260 340" className={className} aria-hidden="true" focusable="false">
      <rect x={112} y={290} width={40} height={42} rx={6} fill={C.brown} {...line} />
      <path d="M18 294 L132 158 L246 294 Q132 316 18 294 Z" fill={C.green} {...line} />
      <path d="M40 214 L132 98 L224 214 Q132 232 40 214 Z" fill={C.green} {...line} />
      <path d="M64 140 L132 50 L200 140 Q132 156 64 140 Z" fill={C.green} {...line} />
      {ORNAMENTS.map((o, i) => (
        <circle key={i} cx={o.cx} cy={o.cy} r={10} fill={o.fill} {...line} strokeWidth={4} />
      ))}
      {GARLAND.map((g, i) => (
        <motion.circle
          key={i}
          cx={g.cx}
          cy={g.cy}
          r={8}
          fill={C.yellow}
          stroke={C.ink}
          strokeWidth={4}
          animate={move ? { opacity: [1, 0.45, 1] } : undefined}
          transition={{ duration: 2.2, delay: (i % 4) * 0.5, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <motion.path
        d={starPath(132, 44, 34, 15)}
        fill={C.yellow}
        {...line}
        style={{ originX: 0.5, originY: 0.5 }}
        animate={move ? { rotate: [-6, 6, -6], scale: [1, 1.06, 1] } : undefined}
        transition={loop(5)}
      />
    </svg>
  );
}
