"use client";

import { useId } from "react";
import { motion } from "framer-motion";
import { C, line } from "@/lib/palette";
import { loop, useAmbientMotion } from "@/lib/motion";

const BODY = "M70 12 C108 44 112 110 100 162 L40 162 C28 110 32 44 70 12 Z";

export function ToyRocket({ className, float = true }: { className?: string; float?: boolean }) {
  const move = useAmbientMotion();
  const clip = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 140 220" className={className} aria-hidden="true" focusable="false">
      <motion.g animate={move && float ? { y: [0, -8, 0] } : undefined} transition={loop(3.6)}>
        <motion.g
          style={{ originX: 0.5, originY: 0 }}
          animate={move ? { scaleY: [1, 0.78, 1] } : undefined}
          transition={loop(0.9)}
        >
          <path d="M50 160 Q70 216 90 160 Z" fill={C.orange} {...line} />
          <path d="M60 160 Q70 194 80 160 Z" fill={C.yellow} />
        </motion.g>
        <path d="M40 112 L12 152 L14 174 L46 158 Z" fill={C.red} {...line} />
        <path d="M100 112 L128 152 L126 174 L94 158 Z" fill={C.red} {...line} />
        <defs>
          <clipPath id={clip}>
            <path d={BODY} />
          </clipPath>
        </defs>
        <path d={BODY} fill={C.white} />
        <g clipPath={`url(#${clip})`}>
          <rect x={0} y={0} width={140} height={56} fill={C.red} />
          <rect x={0} y={146} width={140} height={20} fill={C.red} />
          <path d="M0 56 H140 M0 146 H140" stroke={C.ink} strokeWidth={5} />
        </g>
        <path d={BODY} fill="none" {...line} />
        <circle cx={70} cy={98} r={20} fill={C.blue} {...line} />
        <circle cx={63} cy={91} r={6} fill={C.white} opacity={0.85} />
        <rect x={64} y={142} width={12} height={34} rx={6} fill={C.red} {...line} />
      </motion.g>
    </svg>
  );
}
