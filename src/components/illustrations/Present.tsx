"use client";

import { motion } from "framer-motion";
import { C, line } from "@/lib/palette";
import { loop, useAmbientMotion } from "@/lib/motion";

type Props = { className?: string; box?: string; ribbon?: string; wiggleDelay?: number };

export function Present({ className, box = C.yellow, ribbon = C.red, wiggleDelay = 0 }: Props) {
  const move = useAmbientMotion();
  return (
    <svg viewBox="0 0 160 160" className={className} aria-hidden="true" focusable="false">
      <rect x={16} y={66} width={128} height={86} rx={6} fill={box} {...line} />
      <rect x={68} y={66} width={24} height={86} fill={ribbon} {...line} />
      <rect x={8} y={46} width={144} height={28} rx={6} fill={box} {...line} />
      <rect x={66} y={46} width={28} height={28} fill={ribbon} {...line} />
      <motion.g
        style={{ originX: 0.5, originY: 1 }}
        animate={move ? { rotate: [0, -5, 4, 0] } : undefined}
        transition={{ ...loop(4.5, wiggleDelay), repeatDelay: 2 }}
      >
        <path d="M80 46 C60 8 20 20 40 44 C50 52 70 50 80 46 Z" fill={ribbon} {...line} />
        <path d="M80 46 C100 8 140 20 120 44 C110 52 90 50 80 46 Z" fill={ribbon} {...line} />
        <circle cx={80} cy={44} r={9} fill={ribbon} {...line} />
      </motion.g>
    </svg>
  );
}
