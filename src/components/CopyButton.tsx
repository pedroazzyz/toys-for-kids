"use client";

import { useState } from "react";

export function CopyButton({ value }: { value: string }) {
  const [state, setState] = useState<"idle" | "copied" | "error">("idle");

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setState("copied");
    } catch {
      setState("error");
    }
    window.setTimeout(() => setState("idle"), 2000);
  }

  return (
    <button type="button" onClick={copy} className="btn btn-small btn-dark justify-center">
      {state === "copied" ? "Copied!" : state === "error" ? "Select & copy" : "Copy"}
      <span className="sr-only" aria-live="polite">
        {state === "copied" ? "Address copied to clipboard" : ""}
      </span>
    </button>
  );
}
