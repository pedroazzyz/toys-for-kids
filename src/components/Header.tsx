"use client";

import { useEffect, useState } from "react";
import type { SiteData } from "@/lib/types";
import { Logo } from "./Logo";
import { XLogo } from "./illustrations/SmallIcons";

export function Header({ site }: { site: SiteData }) {
  const [open, setOpen] = useState(false);
  const x = site.social.x;

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-50 border-b-[3px] border-ink bg-white">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:h-[72px]">
        <a href="#top" className="rounded-lg pt-2 text-[1.6rem] sm:text-3xl" aria-label={`${site.name}, back to top`}>
          <Logo />
        </a>

        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-1">
            {site.nav.map((item) => (
              <li key={item.href}>
                <a
                  href={item.href}
                  className="rounded-full px-4 py-2 font-display text-lg font-medium transition-colors hover:bg-sun/40"
                >
                  {item.label}
                </a>
              </li>
            ))}
            <li className="ml-2">
              <XButton url={x.url} handle={x.handle} label={x.label} />
            </li>
          </ul>
        </nav>

        <div className="flex items-center gap-2 md:hidden">
          <XButton url={x.url} handle={x.handle} label={x.label} />
          <button
            type="button"
            className="grid h-11 w-11 place-items-center rounded-full border-[3px] border-ink bg-white shadow-sticker active:translate-y-0.5 active:shadow-none"
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true">
              {open ? (
                <path d="M6 6 L18 18 M18 6 L6 18" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
              ) : (
                <path d="M4 7 H20 M4 12 H20 M4 17 H20" stroke="currentColor" strokeWidth={3} strokeLinecap="round" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Main"
        className={`border-t-[3px] border-ink bg-white md:hidden ${open ? "block" : "hidden"}`}
      >
        <ul className="mx-auto max-w-6xl px-5 py-3">
          {site.nav.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-xl px-3 py-3 font-display text-xl font-medium hover:bg-sun/40"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}

function XButton({ url, handle, label }: { url: string; handle: string; label: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex h-11 w-11 items-center justify-center rounded-full border-[3px] border-ink bg-ink font-display text-base font-semibold text-white shadow-sticker transition-transform hover:-translate-y-0.5"
    >
      <XLogo className="h-4 w-4" />
      <span className="sr-only">{`${label}: ${handle} (opens in a new tab)`}</span>
    </a>
  );
}
