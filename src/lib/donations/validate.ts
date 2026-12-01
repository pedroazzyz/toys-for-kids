/**
 * Pure validation for the donation counter. No framework imports, so it runs
 * in the build, in the browser and in `npm test` (node --test) alike.
 */
import type {
  DataAvailability,
  DonationReading,
  DonationsConfig,
  DonationState,
  PublicDonations,
} from "./types";

/** Value the data source must send in `metric` (guards against pointing at a wallet-balance API by mistake). */
export const REQUIRED_METRIC = "campaign_donations_verified";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;
/** Query-string names that suggest a secret was put in a public URL. */
const SECRET_PARAM = /^(key|api[-_]?key|token|access[-_]?token|secret|password|pass|auth|signature|sig)$/i;
/** Solana addresses are base58, 32–44 characters. */
const SOLANA_ADDRESS = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
/** Allowed clock skew when checking that a timestamp is not in the future. */
const FUTURE_SKEW_MS = 5 * 60 * 1000;

export class DonationConfigError extends Error {
  constructor(field: string, message: string) {
    super(`[site.config.ts] donations.${field}: ${message}`);
    this.name = "DonationConfigError";
  }
}

/** Parses "YYYY-MM-DD" or a full ISO 8601 date-time with timezone. Returns ms or null. */
export function parseTimestamp(value: unknown): number | null {
  if (typeof value !== "string") return null;
  let iso = value;
  if (ISO_DATE.test(value)) iso = `${value}T00:00:00Z`;
  else if (!ISO_DATE_TIME.test(value)) return null;
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return null;
  // Reject impossible calendar dates such as 2026-02-30 (Date would roll them over).
  const datePart = value.slice(0, 10);
  const roundTrip = new Date(Date.UTC(+datePart.slice(0, 4), +datePart.slice(5, 7) - 1, +datePart.slice(8, 10)));
  if (roundTrip.toISOString().slice(0, 10) !== datePart) return null;
  return ms;
}

export function isValidAmount(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

/** Public https URL with no embedded credentials. */
export function checkPublicUrl(value: string, { production }: { production: boolean }): string | null {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return "is not a valid URL";
  }
  const local = url.hostname === "localhost" || url.hostname === "127.0.0.1" || url.hostname === "[::1]";
  if (url.protocol !== "https:" && !(local && !production)) return "must use https://";
  if (local && production) return "cannot point to localhost in a production build";
  if (url.username || url.password) return "must not contain a username or password";
  for (const name of url.searchParams.keys()) {
    if (SECRET_PARAM.test(name)) return `must not contain secrets in the URL (found "${name}=")`;
  }
  return null;
}

/**
 * Validates the `donations` block. Throws DonationConfigError with a clear
 * message, which makes the build fail and leaves the live site unchanged.
 */
export function validateDonationsConfig(c: DonationsConfig, { production }: { production: boolean }): void {
  if (!/^[A-Z]{3}$/.test(c.currency)) throw new DonationConfigError("currency", 'must be a 3-letter code such as "USD"');

  if (!Number.isInteger(c.refreshIntervalSeconds) || c.refreshIntervalSeconds < 60 || c.refreshIntervalSeconds > 3600)
    throw new DonationConfigError("refreshIntervalSeconds", "must be a whole number between 60 and 3600 (300 = 5 minutes)");
  if (!Number.isInteger(c.staleAfterSeconds) || c.staleAfterSeconds < c.refreshIntervalSeconds)
    throw new DonationConfigError("staleAfterSeconds", "must be a whole number ≥ refreshIntervalSeconds");

  if (c.beneficiary.url !== null) {
    const problem = checkPublicUrl(c.beneficiary.url, { production: true });
    if (problem) throw new DonationConfigError("beneficiary.url", problem);
  }
  if (c.beneficiary.name !== null && !c.beneficiary.name.trim())
    throw new DonationConfigError("beneficiary.name", "must be null or a non-empty name");

  const statuses: DataAvailability[] = ["not_configured", "available", "unavailable"];
  if (!statuses.includes(c.status)) throw new DonationConfigError("status", `must be one of ${statuses.join(", ")}`);

  switch (c.source.type) {
    case "none":
      break;
    case "manual": {
      if (c.status === "available") {
        if (!isValidAmount(c.totalDonated))
          throw new DonationConfigError("totalDonated", 'status is "available" but totalDonated is not a number ≥ 0');
        const ts = parseTimestamp(c.lastUpdated);
        if (ts === null)
          throw new DonationConfigError("lastUpdated", 'status is "available" but lastUpdated is not a valid date (e.g. "2026-12-10T15:00:00Z")');
        if (ts > Date.now() + FUTURE_SKEW_MS) throw new DonationConfigError("lastUpdated", "is in the future");
      } else if (c.totalDonated !== null && !isValidAmount(c.totalDonated)) {
        throw new DonationConfigError("totalDonated", "must be null or a number ≥ 0");
      }
      break;
    }
    case "endpoint": {
      const problem = checkPublicUrl(c.source.url, { production });
      if (problem) throw new DonationConfigError("source.url", problem);
      break;
    }
    case "mock":
      if (production)
        throw new DonationConfigError("source", 'type "mock" is for local development only and cannot be used in a production build');
      break;
    default:
      throw new DonationConfigError("source", 'type must be "none", "manual", "endpoint" or "mock"');
  }

  const oc = c.onchain;
  if (oc.beneficiaryWallet !== null && !SOLANA_ADDRESS.test(oc.beneficiaryWallet))
    throw new DonationConfigError("onchain.beneficiaryWallet", "must be null or a valid Solana address");
  const seen = new Set<string>();
  for (const w of oc.sourceWallets) {
    if (!SOLANA_ADDRESS.test(w)) throw new DonationConfigError("onchain.sourceWallets", `"${w}" is not a valid Solana address`);
    if (seen.has(w)) throw new DonationConfigError("onchain.sourceWallets", `"${w}" is listed twice`);
    if (w === oc.beneficiaryWallet)
      throw new DonationConfigError("onchain.sourceWallets", "the beneficiary wallet cannot also be a source wallet");
    seen.add(w);
  }
  if (oc.countFrom !== null && parseTimestamp(oc.countFrom) === null)
    throw new DonationConfigError("onchain.countFrom", 'must be null or an ISO date-time such as "2026-12-05T18:00:00Z"');

  if (c.visible && c.sourceLabel !== null && !c.sourceLabel.trim())
    throw new DonationConfigError("sourceLabel", "must be null or a non-empty description");
}

/**
 * Turns the config into what the browser receives, or null when the counter
 * must stay hidden (not visible, no authorized source, or not configured).
 */
export function toPublicDonations(c: DonationsConfig, opts: { production: boolean }): PublicDonations | null {
  validateDonationsConfig(c, opts);
  if (!c.visible || c.source.type === "none") return null;
  if (c.source.type === "manual" && c.status === "not_configured") return null;

  let initial: DonationState;
  if (c.source.type === "manual") {
    initial =
      c.status === "available"
        ? {
            status: "available",
            data: { totalDonated: c.totalDonated as number, currency: c.currency, lastUpdated: c.lastUpdated as string },
            stale: false,
            reason: null,
          }
        : { status: "unavailable", data: null, stale: false, reason: "declared unavailable in site.config.ts" };
  } else {
    initial = { status: "loading", data: null, stale: false, reason: null };
  }

  return {
    heading: c.heading,
    label: c.label,
    beneficiaryName: c.beneficiary.name,
    beneficiaryUrl: c.beneficiary.url,
    sourceLabel: c.sourceLabel,
    verifyUrl: c.onchain.beneficiaryWallet ? `https://solscan.io/account/${c.onchain.beneficiaryWallet}` : null,
    currency: c.currency,
    mode: c.source.type,
    endpointUrl: c.source.type === "endpoint" ? c.source.url : null,
    initial,
    refreshIntervalMs: c.refreshIntervalSeconds * 1000,
    staleAfterMs: c.staleAfterSeconds * 1000,
  };
}

/**
 * Validates the JSON returned by the data source.
 *
 * Expected shape:
 *   { "metric": "campaign_donations_verified", "status": "available",
 *     "totalDonated": 1234.5, "currency": "USD", "lastUpdated": "2026-12-10T15:00:00Z" }
 * or
 *   { "metric": "campaign_donations_verified", "status": "unavailable" }
 */
export function parseDonationPayload(json: unknown, expectedCurrency: string, nowMs: number = Date.now()): DonationReading {
  if (typeof json !== "object" || json === null || Array.isArray(json)) return { kind: "error", reason: "payload is not a JSON object" };
  const p = json as Record<string, unknown>;
  if (p.metric !== REQUIRED_METRIC) return { kind: "error", reason: `payload.metric must be "${REQUIRED_METRIC}"` };
  if (p.status === "unavailable") return { kind: "unavailable", reason: "source reported data unavailable" };
  if (p.status !== "available") return { kind: "error", reason: 'payload.status must be "available" or "unavailable"' };
  if (!isValidAmount(p.totalDonated)) return { kind: "error", reason: "payload.totalDonated must be a number ≥ 0" };
  if (p.currency !== expectedCurrency) return { kind: "error", reason: `payload.currency must be "${expectedCurrency}"` };
  const ts = parseTimestamp(p.lastUpdated);
  if (ts === null) return { kind: "error", reason: "payload.lastUpdated must be an ISO 8601 date-time" };
  if (ts > nowMs + FUTURE_SKEW_MS) return { kind: "error", reason: "payload.lastUpdated is in the future" };
  return {
    kind: "available",
    snapshot: { totalDonated: p.totalDonated, currency: expectedCurrency, lastUpdated: p.lastUpdated as string },
  };
}
