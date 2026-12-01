"use client";

import { motion } from "framer-motion";
import { C, line } from "@/lib/palette";
import { useAmbientMotion } from "@/lib/motion";

const WHEELS = [74, 150, 226];
const PUFFS = [
  { r: 10, delay: 0 },
  { r: 13, delay: 1.3 },
  { r: 9, delay: 2.6 },
];

export function ToyTrain({ className }: { className?: string }) {
  const move = useAmbientMotion();
  return (
    <svg viewBox="0 0 300 190" className={className} aria-hidden="true" focusable="false">
      {/* smoke */}
      {PUFFS.map((p, i) => (
        <motion.circle
          key={i}
          cx={80}
          cy={30}
          r={p.r}
          fill={C.white}
          stroke={C.ink}
          strokeWidth={4}
          className="motion-reduce:hidden"
          initial={{ opacity: 0 }}
          animate={move ? { opacity: [0, 1, 0], y: [0, -26], x: [0, 14] } : undefined}
          transition={{ duration: 3.9, delay: p.delay, repeat: Infinity, ease: "easeOut" }}
        />
      ))}
      <g className="hidden motion-reduce:inline">
        <circle cx={84} cy={26} r={10} fill={C.white} stroke={C.ink} strokeWidth={4} />
        <circle cx={98} cy={10} r={7} fill={C.white} stroke={C.ink} strokeWidth={4} />
      </g>
      <path d="M64 52 L96 52 L92 84 L68 84 Z" fill={C.blue} {...line} />
      <rect x={58} y={40} width={44} height={14} rx={5} fill={C.blue} {...line} />
      <rect x={36} y={80} width={142} height={64} rx={12} fill={C.red} {...line} />
      <rect x={92} y={80} width={12} height={64} fill={C.yellow} {...line} strokeWidth={4} />
      <rect x={128} y={80} width={12} height={64} fill={C.yellow} {...line} strokeWidth={4} />
      <rect x={168} y={42} width={100} height={102} rx={8} fill={C.red} {...line} />
      <rect x={156} y={26} width={124} height={22} rx={8} fill={C.blue} {...line} />
      <rect x={188} y={62} width={60} height={40} rx={8} fill={C.window} {...line} />
      <rect x={16} y={110} width={30} height={34} rx={6} fill={C.yellow} {...line} />
      <circle cx={34} cy={94} r={10} fill={C.yellow} {...line} />
      <rect x={26} y={138} width={252} height={16} rx={8} fill={C.ink} />
      {WHEELS.map((cx) => (
        <motion.g
          key={cx}
          style={{ originX: 0.5, originY: 0.5 }}
          animate={move ? { rotate: 360 } : undefined}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        >
          <circle cx={cx} cy={156} r={26} fill={C.yellow} {...line} />
          <path d={`M${cx - 18} 156 H${cx + 18}`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
          <circle cx={cx} cy={156} r={8} fill={C.ink} />
        </motion.g>
      ))}
    </svg>
  );
}
