/**
 * Types for the donation counter.
 *
 * Layers (kept fully separate):
 *   config     → src/config/site.config.ts (`donations` block)
 *   data layer → src/lib/donations/* (validation, amount.donated(), store)
 *   UI         → src/components/DonationCounter.tsx
 */

/** Where verified donation data comes from. */
export type DonationSource =
  /** No authorized source yet. The counter is hidden. */
  | { type: "none" }
  /** Verified total typed into site.config.ts by a responsible person. Updates on each deploy. */
  | { type: "manual" }
  /**
   * Public JSON endpoint run by an authorized party (see DONATION_TRACKING.md).
   * Polled every `refreshIntervalSeconds`. Must never require credentials.
   */
  | { type: "endpoint"; url: string }
  /** Fake data for local development and tests only. Refused in production builds. */
  | { type: "mock" };

/** Availability declared in the config (or by the endpoint). */
export type DataAvailability = "not_configured" | "available" | "unavailable";

/** The `donations` block of site.config.ts. */
export type DonationsConfig = {
  /** Master switch. false = counter never rendered. */
  visible: boolean;
  heading: string;
  label: string;
  /** Beneficiary institution. null until confirmed. */
  beneficiary: { name: string | null; url: string | null };
  /** Authorized data source and its public description. */
  source: DonationSource;
  sourceLabel: string | null;
  /** Verified total (manual source only). null until available. */
  totalDonated: number | null;
  /** ISO 4217 code, e.g. "USD". */
  currency: string;
  /** ISO 8601 date-time of the verified total (manual source only). null until available. */
  lastUpdated: string | null;
  /** Data availability status (manual source only). */
  status: DataAvailability;
  /** How often the endpoint is checked, in seconds (300 = 5 minutes). */
  refreshIntervalSeconds: number;
  /** After how long without a fresh value the data is flagged as out of date. */
  staleAfterSeconds: number;
  /**
   * On-chain tracking (read by the donation-tracker Worker, not by the browser).
   * Public Solana addresses only — never private keys or seed phrases.
   */
  onchain: {
    /** Institution wallet that receives the donations. null until confirmed. */
    beneficiaryWallet: string | null;
    /** Project wallet(s) that receive the creator fees and forward them. Empty until confirmed. */
    sourceWallets: string[];
    /** ISO date-time of the launch; earlier transfers are ignored. null = count everything. */
    countFrom: string | null;
  };
};

/** One verified reading of the total donated. */
export type DonationSnapshot = {
  totalDonated: number;
  currency: string;
  /** ISO 8601 date-time */
  lastUpdated: string;
};

/** Result of one read from the data source (amount.donated()). */
export type DonationReading =
  | { kind: "available"; snapshot: DonationSnapshot }
  | { kind: "unavailable"; reason: string }
  | { kind: "error"; reason: string };

/** Counter states. */
export type DonationStatus = "not_configured" | "loading" | "available" | "unavailable" | "error";

/** Everything the counter component needs to render. */
export type DonationState = {
  status: DonationStatus;
  /** Last verified value. Kept when a later refresh fails. */
  data: DonationSnapshot | null;
  /** true when `data` is older than `staleAfterSeconds` or the last refresh failed. */
  stale: boolean;
  /** Short technical reason for the last failure (never shown verbatim to visitors). */
  reason: string | null;
};

/**
 * What the page sends to the browser. Built from DonationsConfig after
 * validation; contains only public, display-safe values.
 */
export type PublicDonations = {
  heading: string;
  label: string;
  beneficiaryName: string | null;
  beneficiaryUrl: string | null;
  sourceLabel: string | null;
  /** Public explorer link to the beneficiary wallet, so anyone can verify. */
  verifyUrl: string | null;
  currency: string;
  mode: "manual" | "endpoint" | "mock";
  endpointUrl: string | null;
  /** Initial state rendered on the server (manual: the value; endpoint/mock: loading). */
  initial: DonationState;
  refreshIntervalMs: number;
  staleAfterMs: number;
};
