/**
 * Toys for Kids — on-chain donation tracker (pure logic).
 *
 * Counts SOL sent FROM the project's fee wallet(s) TO the beneficiary
 * institution's wallet, using finalized Solana transactions.
 *
 * It does NOT use wallet balances: a balance is not "total donated".
 * Only system-program transfers whose source is one of `sourceWallets`
 * and whose destination is `beneficiaryWallet` are counted.
 *
 * No framework or Cloudflare imports here, so it runs in the Worker and in
 * `npm test` (node --test) alike. RPC and storage are passed in.
 */

export const METRIC = "campaign_donations_verified";
export const SUMMARY_KEY = "summary:v1";
export const LAMPORTS_PER_SOL = 1_000_000_000;
const SYSTEM_PROGRAM = "11111111111111111111111111111111";
const SIGNATURE_PAGE = 1000;
const MAX_SIGNATURE_PAGES = 5;

export type OnchainConfig = {
  /** Institution wallet (destination). */
  beneficiaryWallet: string | null;
  /** Project wallet(s) that receive the creator fees and forward them. */
  sourceWallets: string[];
  /** ISO date-time; transfers before this moment are ignored. */
  countFrom: string | null;
};

/** Minimal Solana JSON-RPC caller. Must throw on HTTP/RPC errors. */
export type Rpc = (method: string, params: unknown[]) => Promise<unknown>;

/** Minimal key-value storage (Cloudflare KV in production). */
export type KV = {
  get(key: string): Promise<string | null>;
  put(key: string, value: string): Promise<void>;
};

export type Summary = {
  version: 1;
  /** Identifies the wallet configuration this total belongs to. */
  configKey: string;
  /** Running total in lamports (string, exact). */
  totalLamports: string;
  transfers: number;
  /** Newest processed signature per source wallet. */
  cursors: Record<string, string | null>;
  lastTransferAt: string | null;
  /** Total shown on the site: only updated after a run that fully caught up. */
  publishedLamports: string;
  publishedTransfers: number;
  /** When the published total was last confirmed up to date. */
  publishedAt: string | null;
};

type SignatureInfo = { signature: string; err: unknown; blockTime: number | null };

type ParsedInstruction = {
  program?: string;
  programId?: string;
  parsed?: { type?: string; info?: { source?: string; destination?: string; lamports?: number | string } };
};

type ParsedTransaction = {
  blockTime?: number | null;
  meta?: { err?: unknown; innerInstructions?: { instructions?: ParsedInstruction[] }[] | null } | null;
  transaction?: { message?: { instructions?: ParsedInstruction[] } };
};

export type RunResult = {
  summary: Summary;
  caughtUp: boolean;
  processedTransactions: number;
  newTransfers: number;
};

/* ------------------------------------------------------------------ */

export function isConfigured(cfg: OnchainConfig): boolean {
  return Boolean(cfg.beneficiaryWallet) && cfg.sourceWallets.length > 0;
}

export function configKey(cfg: OnchainConfig): string {
  return JSON.stringify([cfg.beneficiaryWallet, [...cfg.sourceWallets].sort(), cfg.countFrom]);
}

export function emptySummary(cfg: OnchainConfig): Summary {
  const cursors: Record<string, string | null> = {};
  for (const w of cfg.sourceWallets) cursors[w] = null;
  return {
    version: 1,
    configKey: configKey(cfg),
    totalLamports: "0",
    transfers: 0,
    cursors,
    lastTransferAt: null,
    publishedLamports: "0",
    publishedTransfers: 0,
    publishedAt: null,
  };
}

/** Lamports sent from any of `sources` to `beneficiary` in one transaction. */
export function sumTransfers(tx: ParsedTransaction, sources: Set<string>, beneficiary: string): bigint {
  let total = BigInt(0);
  if (!tx || !tx.meta || tx.meta.err) return total;
  const top = tx.transaction?.message?.instructions ?? [];
  const inner = (tx.meta.innerInstructions ?? []).flatMap((group) => group.instructions ?? []);
  for (const ix of [...top, ...inner]) {
    const isSystem = ix.program === "system" || ix.programId === SYSTEM_PROGRAM;
    const type = ix.parsed?.type;
    if (!isSystem || (type !== "transfer" && type !== "transferWithSeed")) continue;
    const info = ix.parsed?.info;
    if (!info || info.destination !== beneficiary || !info.source || !sources.has(info.source)) continue;
    const lamports = info.lamports;
    if (typeof lamports === "number" && Number.isSafeInteger(lamports) && lamports > 0) total += BigInt(lamports);
    else if (typeof lamports === "string" && /^\d+$/.test(lamports)) total += BigInt(lamports);
  }
  return total;
}

export function lamportsToSol(lamports: string): number {
  const value = BigInt(lamports);
  const whole = value / BigInt(LAMPORTS_PER_SOL);
  const frac = value % BigInt(LAMPORTS_PER_SOL);
  return Number(`${whole}.${frac.toString().padStart(9, "0")}`);
}

async function loadSummary(kv: KV, cfg: OnchainConfig): Promise<Summary> {
  const raw = await kv.get(SUMMARY_KEY);
  if (raw) {
    try {
      const s = JSON.parse(raw) as Summary;
      // A different wallet configuration means a different total: start over.
      if (s.version === 1 && s.configKey === configKey(cfg)) return s;
    } catch {
      /* corrupted value: start over */
    }
  }
  return emptySummary(cfg);
}

/** New signatures for `address` after `cursor`, oldest first. */
async function newSignatures(rpc: Rpc, address: string, cursor: string | null): Promise<SignatureInfo[]> {
  const all: SignatureInfo[] = [];
  let before: string | undefined;
  for (let page = 0; page < MAX_SIGNATURE_PAGES; page++) {
    const opts: Record<string, unknown> = { limit: SIGNATURE_PAGE, commitment: "finalized" };
    if (cursor) opts.until = cursor;
    if (before) opts.before = before;
    const result = (await rpc("getSignaturesForAddress", [address, opts])) as SignatureInfo[] | null;
    const batch = Array.isArray(result) ? result : [];
    all.push(...batch);
    if (batch.length < SIGNATURE_PAGE) return all.reverse();
    before = batch[batch.length - 1].signature;
  }
  throw new Error(
    `more than ${SIGNATURE_PAGE * MAX_SIGNATURE_PAGES} new transactions for ${address}; set countFrom to the launch date`,
  );
}

/**
 * One update cycle. Reads new finalized transactions (at most `maxTransactions`
 * full transactions per run, oldest first), adds qualifying transfers, and
 * stores the summary. Throws on RPC failure WITHOUT saving, so the previous
 * verified total is kept.
 */
export async function runOnce(opts: {
  cfg: OnchainConfig;
  rpc: Rpc;
  kv: KV;
  now: () => Date;
  maxTransactions: number;
}): Promise<RunResult | null> {
  const { cfg, rpc, kv, now } = opts;
  if (!isConfigured(cfg)) return null;
  const beneficiary = cfg.beneficiaryWallet as string;
  const sources = new Set(cfg.sourceWallets);
  const countFromSec = cfg.countFrom ? Math.floor(Date.parse(cfg.countFrom) / 1000) : null;

  const summary = await loadSummary(kv, cfg);
  let total = BigInt(summary.totalLamports);
  let budget = Math.max(1, Math.floor(opts.maxTransactions));
  let caughtUp = true;
  let processed = 0;
  let newTransfers = 0;

  for (const source of cfg.sourceWallets) {
    const sigs = await newSignatures(rpc, source, summary.cursors[source] ?? null);
    for (const sig of sigs) {
      const tooEarly = countFromSec !== null && sig.blockTime !== null && sig.blockTime < countFromSec;
      if (sig.err || tooEarly) {
        summary.cursors[source] = sig.signature; // nothing to count, move past it
        continue;
      }
      if (budget <= 0) {
        caughtUp = false;
        break;
      }
      const tx = (await rpc("getTransaction", [
        sig.signature,
        { encoding: "jsonParsed", maxSupportedTransactionVersion: 0, commitment: "finalized" },
      ])) as ParsedTransaction | null;
      if (!tx) {
        caughtUp = false; // not available yet; retry next run from here
        break;
      }
      budget -= 1;
      processed += 1;
      const lamports = sumTransfers(tx, sources, beneficiary);
      if (lamports > BigInt(0)) {
        total += lamports;
        summary.transfers += 1;
        newTransfers += 1;
        const t = tx.blockTime ?? sig.blockTime;
        if (t) summary.lastTransferAt = new Date(t * 1000).toISOString();
      }
      summary.cursors[source] = sig.signature;
    }
  }

  summary.totalLamports = total.toString();
  if (caughtUp) {
    summary.publishedLamports = summary.totalLamports;
    summary.publishedTransfers = summary.transfers;
    summary.publishedAt = now().toISOString();
  }
  await kv.put(SUMMARY_KEY, JSON.stringify(summary));
  return { summary, caughtUp, processedTransactions: processed, newTransfers };
}

/** JSON served to the website (format documented in DONATION_TRACKING.md). */
export function toPayload(cfg: OnchainConfig, summary: Summary | null): Record<string, unknown> {
  if (!isConfigured(cfg) || !summary || summary.configKey !== configKey(cfg) || !summary.publishedAt) {
    return { metric: METRIC, status: "unavailable" };
  }
  return {
    metric: METRIC,
    status: "available",
    totalDonated: lamportsToSol(summary.publishedLamports),
    currency: "SOL",
    lastUpdated: summary.publishedAt,
    transfers: summary.publishedTransfers,
    beneficiaryWallet: cfg.beneficiaryWallet,
    sourceWallets: cfg.sourceWallets,
    countFrom: cfg.countFrom,
  };
}

export async function readSummary(kv: KV): Promise<Summary | null> {
  const raw = await kv.get(SUMMARY_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as Summary;
  } catch {
    return null;
  }
}
