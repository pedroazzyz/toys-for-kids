"use client";

import { motion } from "framer-motion";
import { C, line } from "@/lib/palette";
import { loop, useAmbientMotion } from "@/lib/motion";

type Props = { className?: string; hat?: boolean; scarf?: boolean };

export function TeddyBear({ className, hat = true, scarf = true }: Props) {
  const move = useAmbientMotion();
  return (
    <svg viewBox="0 0 240 270" className={className} aria-hidden="true" focusable="false">
      <motion.g
        style={{ originX: 0.5, originY: 1 }}
        animate={move ? { rotate: [-1.5, 1.5, -1.5] } : undefined}
        transition={loop(6)}
      >
        {/* arms */}
        <ellipse cx={50} cy={192} rx={24} ry={34} transform="rotate(28 50 192)" fill={C.honey} {...line} />
        <ellipse cx={190} cy={192} rx={24} ry={34} transform="rotate(-28 190 192)" fill={C.honey} {...line} />
        {/* body */}
        <ellipse cx={120} cy={198} rx={72} ry={58} fill={C.honey} {...line} />
        <ellipse cx={120} cy={208} rx={40} ry={32} fill={C.cream} />
        {/* feet */}
        <ellipse cx={74} cy={244} rx={30} ry={20} fill={C.honey} {...line} />
        <ellipse cx={166} cy={244} rx={30} ry={20} fill={C.honey} {...line} />
        <ellipse cx={74} cy={246} rx={15} ry={9} fill={C.cream} />
        <ellipse cx={166} cy={246} rx={15} ry={9} fill={C.cream} />

        {/* head (tilts gently on its own) */}
        <motion.g
          style={{ originX: 0.5, originY: 0.9 }}
          animate={move ? { rotate: [0, 4, 0, -3, 0] } : undefined}
          transition={loop(7, 0.6)}
        >
          <circle cx={64} cy={58} r={24} fill={C.honey} {...line} />
          <circle cx={64} cy={58} r={11} fill={C.cream} />
          <circle cx={176} cy={58} r={24} fill={C.honey} {...line} />
          <circle cx={176} cy={58} r={11} fill={C.cream} />
          <circle cx={120} cy={102} r={60} fill={C.honey} {...line} />
          <ellipse cx={120} cy={124} rx={28} ry={21} fill={C.cream} {...line} strokeWidth={5} />
          <ellipse cx={120} cy={115} rx={9} ry={6.5} fill={C.ink} />
          <path d="M120 121 v6 M109 129 q11 9 22 0" fill="none" {...line} strokeWidth={5} />
          <circle cx={96} cy={98} r={6.5} fill={C.ink} />
          <circle cx={144} cy={98} r={6.5} fill={C.ink} />
          <circle cx={98} cy={96} r={2} fill={C.white} />
          <circle cx={146} cy={96} r={2} fill={C.white} />
          <circle cx={84} cy={120} r={7} fill={C.pink} />
          <circle cx={156} cy={120} r={7} fill={C.pink} />

          {hat && (
            <g>
              <path
                d="M70 62 C74 22 140 2 186 30 C204 42 214 62 212 84 L192 74 C176 58 120 50 70 62 Z"
                fill={C.red}
                {...line}
              />
              <rect x={56} y={50} width={136} height={26} rx={13} transform="rotate(-7 124 63)" fill={C.white} {...line} />
              <circle cx={212} cy={86} r={15} fill={C.white} {...line} />
            </g>
          )}
        </motion.g>

        {scarf && (
          <g>
            <path d="M66 150 Q120 178 174 150 L178 168 Q120 198 62 168 Z" fill={C.red} {...line} />
            <path d="M138 170 L162 166 L170 216 L146 220 Z" fill={C.red} {...line} />
            <path d="M150 220 v8 M160 218 v8" {...line} strokeWidth={4} />
          </g>
        )}
      </motion.g>
    </svg>
  );
}
