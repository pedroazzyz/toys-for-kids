/**
 * amount.donated() — reads the verified total donated from the configured source.
 *
 *   const amount = createAmount(config);
 *   const reading = await amount.donated();   // { kind: "available" | "unavailable" | "error", ... }
 *
 * Runs in the browser. It only ever calls a PUBLIC endpoint: no keys,
 * tokens or wallet connections exist on the frontend.
 */
import type { DonationReading, PublicDonations } from "./types";
import { parseDonationPayload } from "./validate";

export type Amount = { donated: (signal?: AbortSignal) => Promise<DonationReading> };

export function createAmount(
  config: Pick<PublicDonations, "mode" | "endpointUrl" | "currency" | "initial">,
): Amount {
  return {
    async donated(signal?: AbortSignal): Promise<DonationReading> {
      switch (config.mode) {
        case "manual":
          return config.initial.data
            ? { kind: "available", snapshot: config.initial.data }
            : { kind: "unavailable", reason: "no verified total in site.config.ts" };

        case "endpoint": {
          if (!config.endpointUrl) return { kind: "error", reason: "endpoint URL missing" };
          let res: Response;
          try {
            res = await fetch(config.endpointUrl, {
              signal,
              cache: "no-store",
              credentials: "omit",
              referrerPolicy: "no-referrer",
              headers: { accept: "application/json" },
            });
          } catch (err) {
            if (signal?.aborted) throw err; // the store reports it as a timeout
            return { kind: "error", reason: "network error" };
          }
          if (res.status === 503) return { kind: "unavailable", reason: "source returned 503" };
          if (!res.ok) return { kind: "error", reason: `source returned HTTP ${res.status}` };
          let json: unknown;
          try {
            json = await res.json();
          } catch {
            return { kind: "error", reason: "source did not return valid JSON" };
          }
          return parseDonationPayload(json, config.currency);
        }

        case "mock": {
          // Development/test only. In production builds this branch is removed
          // and site.config.ts validation refuses "mock" anyway.
          if (process.env.NODE_ENV === "production") return { kind: "error", reason: "mock source disabled in production" };
          const { readMock } = await import("./mock");
          return readMock(config.currency, signal);
        }
      }
    },
  };
}
