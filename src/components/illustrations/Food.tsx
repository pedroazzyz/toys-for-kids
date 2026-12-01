"use client";

import { motion } from "framer-motion";
import { C, line } from "@/lib/palette";
import { loop, useAmbientMotion } from "@/lib/motion";

/** Paper grocery bag full of holiday food. */
export function GroceryBag({ className }: { className?: string }) {
  const move = useAmbientMotion();
  return (
    <svg viewBox="0 0 260 260" className={className} aria-hidden="true" focusable="false">
      <motion.g
        style={{ originX: 0.5, originY: 1 }}
        animate={move ? { rotate: [-1.5, 1.5, -1.5] } : undefined}
        transition={loop(5)}
      >
        {/* baguette */}
        <g transform="rotate(-18 84 74)">
          <rect x={62} y={14} width={44} height={120} rx={22} fill={C.bread} {...line} />
          <path d="M74 44 L94 36 M74 68 L94 60 M74 92 L94 84" {...line} strokeWidth={4} />
        </g>
        {/* carrots */}
        <path d="M122 64 Q114 42 122 34 M128 64 V30 M134 64 Q142 44 136 36" fill="none" stroke={C.green} strokeWidth={8} strokeLinecap="round" />
        <path d="M116 62 L140 62 L128 120 Z" fill={C.orange} {...line} />
        {/* milk carton */}
        <path d="M150 42 L178 16 L206 42 Z" fill={C.white} {...line} />
        <rect x={150} y={42} width={56} height={90} fill={C.white} {...line} />
        <rect x={150} y={68} width={56} height={24} fill={C.blue} {...line} />
        {/* bag */}
        <path d="M38 106 L222 106 L206 238 Q204 248 194 248 L66 248 Q56 248 54 238 Z" fill={C.tan} {...line} />
        <rect x={30} y={94} width={200} height={26} rx={6} fill={C.tanDark} {...line} />
        <path
          d="M130 210 C94 186 102 156 122 160 C127 161 130 166 130 170 C130 166 133 161 138 160 C158 156 166 186 130 210 Z"
          fill={C.red}
          {...line}
        />
      </motion.g>
    </svg>
  );
}

export function Apple({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 80" className={className} aria-hidden="true" focusable="false">
      <path d="M40 22 Q40 12 46 8" fill="none" stroke={C.brown} strokeWidth={6} strokeLinecap="round" />
      <path d="M44 16 Q58 6 64 16 Q52 24 44 16 Z" fill={C.green} {...line} strokeWidth={4} />
      <path
        d="M40 26 C28 16 8 22 10 44 C12 64 28 76 40 70 C52 76 68 64 70 44 C72 22 52 16 40 26 Z"
        fill={C.red}
        {...line}
      />
      <ellipse cx={26} cy={38} rx={4} ry={7} fill={C.white} opacity={0.7} />
    </svg>
  );
}

export function CandyCane({ className }: { className?: string }) {
  const d = "M30 116 V44 a20 20 0 0 1 40 0 v8";
  return (
    <svg viewBox="0 0 100 124" className={className} aria-hidden="true" focusable="false">
      <path d={d} fill="none" stroke={C.ink} strokeWidth={22} strokeLinecap="round" />
      <path d={d} fill="none" stroke={C.white} strokeWidth={13} strokeLinecap="round" />
      <path d={d} fill="none" stroke={C.red} strokeWidth={13} strokeDasharray="9 9" />
    </svg>
  );
}
