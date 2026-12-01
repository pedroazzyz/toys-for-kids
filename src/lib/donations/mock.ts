/**
 * FAKE donation data for local development and tests ONLY.
 * Never used in production builds (site.config.ts validation refuses
 * source type "mock" when NODE_ENV is "production").
 *
 * In `npm run dev`, with donations.source = { type: "mock" }, pick a scenario
 * by adding ?donations=<scenario> to the URL:
 *   available (default) | stale | unavailable | error | slow
 */
import type { DonationReading } from "./types";

export const MOCK_TOTAL = 1234.56;

export function mockScenario(): string {
  if (typeof window === "undefined") return "available";
  return new URLSearchParams(window.location.search).get("donations") ?? "available";
}

export async function readMock(currency: string, signal?: AbortSignal, scenario = mockScenario()): Promise<DonationReading> {
  const wait = scenario === "slow" ? 60_000 : 400;
  await new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, wait);
    signal?.addEventListener("abort", () => {
      clearTimeout(t);
      reject(new Error("aborted"));
    });
  });
  switch (scenario) {
    case "unavailable":
      return { kind: "unavailable", reason: "mock: unavailable" };
    case "error":
      return { kind: "error", reason: "mock: error" };
    case "stale":
      return {
        kind: "available",
        snapshot: { totalDonated: MOCK_TOTAL, currency, lastUpdated: new Date(Date.now() - 2 * 3600_000).toISOString() },
      };
    default:
      return { kind: "available", snapshot: { totalDonated: MOCK_TOTAL, currency, lastUpdated: new Date().toISOString() } };
  }
}
