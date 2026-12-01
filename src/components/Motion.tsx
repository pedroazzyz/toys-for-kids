"use client";

import type { ReactNode } from "react";
import { MotionConfig, motion } from "framer-motion";
import { easeOut, loop, useAmbientMotion } from "@/lib/motion";

/** Honors the OS "reduce motion" setting for every Framer Motion animation. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Fades content up when it scrolls into view. */
export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: easeOut }}
    >
      {children}
    </motion.div>
  );
}

/** Slowly bobs its child up and down; nudges on hover. */
export function Float({
  children,
  className,
  duration = 4,
  delay = 0,
  distance = 10,
  tilt = 3,
}: {
  children: ReactNode;
  className?: string;
  duration?: number;
  delay?: number;
  distance?: number;
  tilt?: number;
}) {
  const move = useAmbientMotion();
  return (
    <motion.div
      className={className}
      animate={move ? { y: [0, -distance, 0], rotate: [-tilt, tilt, -tilt] } : undefined}
      transition={loop(duration, delay)}
    >
      {children}
    </motion.div>
  );
}
