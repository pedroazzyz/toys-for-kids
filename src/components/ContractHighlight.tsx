"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { C, line } from "@/lib/palette";
import { useAmbientMotion } from "@/lib/motion";

type Props = {
  label: string;
  address: string;
  warning: string;
  /** Link to the official X profile, shown in the warning line. */
  xUrl: string;
  xHandle: string;
};

const BULBS = [C.red, C.yellow, C.green, C.blue, C.orange, C.red, C.yellow, C.green, C.blue];

/**
 * The official contract address, shown as the main highlight of the hero.
 * Rendered only when `contractAddress.visible` is true in site.config.ts.
 */
export function ContractHighlight({ label, address, warning, xUrl, xHandle }: Props) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");
  const move = useAmbientMotion();

  async function copy() {
    try {
      await navigator.clipboard.writeText(address);
      setState("copied");
    } catch {
      setState("error");
    }
    window.setTimeout(() => setState("idle"), 2200);
  }

  return (
    <section aria-labelledby="ca-title" className="relative mx-auto mt-9 w-full max-w-2xl pt-5">
      {/* little string of lights clipped to the top of the card */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-6 top-0 z-10 h-9">
        <svg viewBox="0 0 360 40" preserveAspectRatio="none" className="absolute inset-0 h-8 w-full" focusable="false">
          <path
            d="M0 6 Q45 26 90 6 Q135 26 180 6 Q225 26 270 6 Q315 26 360 6"
            fill="none"
            stroke={C.ink}
            strokeWidth={3}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <div className="relative flex justify-between px-2 pt-1">
          {BULBS.map((color, i) => (
            <motion.svg
              key={i}
              viewBox="0 0 24 34"
              className="h-6 w-4 sm:h-7 sm:w-5"
              style={{ marginTop: i % 2 ? 6 : 0 }}
              animate={move ? { opacity: [1, 0.45, 1] } : undefined}
              transition={{ duration: 1.8, delay: (i % 4) * 0.35, repeat: Infinity, ease: "easeInOut" }}
            >
              <rect x={7} y={1} width={10} height={8} rx={2} fill="#2B2B2B" />
              <path d="M3 10 C1 22 7 32 12 33 C17 32 23 22 21 10 Z" fill={color} {...line} strokeWidth={2.5} />
            </motion.svg>
          ))}
        </div>
      </div>

      <div className="sticker relative rounded-[28px] bg-white px-5 pb-6 pt-9 text-left sm:px-8 sm:pb-7">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="ca-title" className="font-display text-xl font-bold sm:text-2xl">
            {label}
          </h2>
          <span className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink bg-pine px-3 py-0.5 font-display text-sm font-semibold text-white">
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" aria-hidden="true">
              <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Verified
          </span>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <code
            className="block min-w-0 flex-1 select-all break-all rounded-2xl border-[3px] border-ink bg-snow px-4 py-3 text-left font-mono text-[0.95rem] leading-snug sm:text-lg"
            translate="no"
          >
            {address}
          </code>
          <button type="button" onClick={copy} className="btn btn-primary min-h-[52px] justify-center sm:min-w-[150px]">
            {state === "copied" ? (
              <>
                <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden="true">
                  <path d="M3 8.5 L6.5 12 L13 4.5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Copied!
              </>
            ) : state === "error" ? (
              "Select & copy"
            ) : (
              <>
                <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
                  <rect x={8} y={8} width={12} height={12} rx={3} fill="none" stroke="currentColor" strokeWidth={2.5} />
                  <path d="M16 8 V6 a2 2 0 0 0 -2 -2 H6 a2 2 0 0 0 -2 2 v8 a2 2 0 0 0 2 2 h2" fill="none" stroke="currentColor" strokeWidth={2.5} />
                </svg>
                Copy CA
              </>
            )}
          </button>
        </div>
        <span className="sr-only" aria-live="polite">
          {state === "copied" ? "Contract address copied to clipboard" : ""}
        </span>

        <p className="mt-4 text-sm leading-relaxed text-ink/75">
          {warning}{" "}
          <a href={xUrl} target="_blank" rel="noopener noreferrer" className="font-semibold text-ink underline underline-offset-2">
            {xHandle}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </p>
      </div>
    </section>
  );
}
