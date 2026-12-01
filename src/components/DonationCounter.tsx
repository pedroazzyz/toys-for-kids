"use client";

import type { PublicDonations } from "@/lib/donations/types";
import { useDonations } from "@/lib/donations/useDonations";
import { formatCurrency, formatDateTimeUTC } from "@/lib/format";
import { Reveal } from "./Motion";
import { TeddyFaceIcon } from "./illustrations/SmallIcons";

/**
 * Total donated — amount.donated().
 * Rendered only when site.config.ts → donations is visible AND has an
 * authorized source; otherwise the page doesn't include it at all.
 */
export function DonationCounter({ config }: { config: PublicDonations }) {
  const state = useDonations(config);
  const { status, data, stale } = state;

  return (
    <section id="donations" aria-labelledby="donations-title" className="scroll-mt-24 px-5 py-20 sm:py-24">
      <div className="mx-auto max-w-4xl">
        <Reveal>
          <h2 id="donations-title" className="text-center font-display text-4xl font-bold tracking-tight sm:text-5xl">
            {config.heading}
          </h2>
        </Reveal>

        <Reveal delay={0.1} className="mt-10">
          <div className="sticker relative rounded-[28px] bg-white p-6 sm:p-10">
            {config.mode === "mock" && (
              <p className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border-[3px] border-ink bg-sun px-4 py-1 font-display text-sm font-bold">
                Test data, not real donations
              </p>
            )}

            <div className="flex flex-col items-center text-center" aria-live="polite" aria-busy={status === "loading"}>
              <TeddyFaceIcon className="h-14 w-14" />
              <p className="mt-3 font-display text-lg font-medium text-ink/70">{config.label}</p>

              {status === "available" && data && (
                <p className="mt-1 font-display text-5xl font-bold tabular-nums tracking-tight sm:text-7xl">
                  {formatCurrency(data.totalDonated, data.currency)}
                </p>
              )}

              {status === "loading" && (
                <div className="mt-3 flex flex-col items-center gap-2" role="status">
                  <span className="block h-12 w-56 animate-pulse rounded-2xl border-[3px] border-ink bg-snow motion-reduce:animate-none sm:h-16 sm:w-72" />
                  <span className="sr-only">Loading donation data…</span>
                </div>
              )}

              {status === "unavailable" && (
                <p className="mt-3 max-w-md text-lg leading-relaxed text-ink/80">
                  Donation data is temporarily unavailable. Please check back soon.
                </p>
              )}

              {status === "error" && (
                <p className="mt-3 max-w-md text-lg leading-relaxed text-ink/80">
                  We couldn&apos;t load the latest donation data. We&apos;ll try again in a few minutes.
                </p>
              )}
            </div>

            {(data || config.beneficiaryName || config.sourceLabel || config.verifyUrl) && (
              <div className="mt-8 flex flex-col items-center gap-2 border-t-2 border-dashed border-ink/25 pt-5 text-center text-sm text-ink/70">
                {data && (
                  <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                    <span>
                      Last updated{" "}
                      <time dateTime={data.lastUpdated} className="whitespace-nowrap font-semibold text-ink">
                        {formatDateTimeUTC(data.lastUpdated)}
                      </time>
                    </span>
                    {stale && (
                      <span className="rounded-full border-2 border-ink bg-sun px-2.5 py-0.5 font-display text-xs font-semibold text-ink">
                        May be out of date
                      </span>
                    )}
                  </p>
                )}
                {config.beneficiaryName && (
                  <p>
                    Donated to{" "}
                    {config.beneficiaryUrl ? (
                      <a
                        href={config.beneficiaryUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-semibold text-ink underline underline-offset-2"
                      >
                        {config.beneficiaryName}
                        <span className="sr-only"> (opens in a new tab)</span>
                      </a>
                    ) : (
                      <span className="font-semibold text-ink">{config.beneficiaryName}</span>
                    )}
                  </p>
                )}
                {config.sourceLabel && <p>Source: {config.sourceLabel}</p>}
                {config.verifyUrl && (
                  <p>
                    <a
                      href={config.verifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-ink underline underline-offset-2"
                    >
                      Verify on-chain (Solscan)
                      <span className="sr-only"> (opens in a new tab)</span>
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
