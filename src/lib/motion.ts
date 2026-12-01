"use client";

import { useReducedMotion, type Transition } from "framer-motion";

/** True when ambient (looping) animation is allowed. */
export function useAmbientMotion(): boolean {
  return !useReducedMotion();
}

/** A gentle, endless back-and-forth loop. */
export function loop(duration: number, delay = 0): Transition {
  return { duration, delay, repeat: Infinity, ease: "easeInOut" };
}

export const easeOut = [0.22, 1, 0.36, 1] as const;
