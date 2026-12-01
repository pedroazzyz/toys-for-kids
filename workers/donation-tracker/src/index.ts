/**
 * Cloudflare Worker: Toys for Kids donation tracker.
 *
 *  - every 5 minutes (cron in wrangler.toml): reads new finalized Solana
 *    transactions and updates the verified total in KV
 *  - GET /donations.json: returns the total in the format the website expects
 *
 * Wallet addresses come from the website's single config file
 * (src/config/site.config.ts → donations.onchain). The RPC URL is a secret
 * (`wrangler secret put SOLANA_RPC_URL`) and never reaches the browser.
 */
import { siteConfig } from "../../../src/config/site.config";
import { readSummary, runOnce, toPayload, type KV, type OnchainConfig, type Rpc } from "./tracker";

type Env = {
  DONATIONS: KV;
  /** Secret. Solana mainnet JSON-RPC URL (may contain an API key). */
  SOLANA_RPC_URL?: string;
  /** Max full transactions read per run (keep under the plan's subrequest limit). */
  MAX_TX_PER_RUN?: string;
  /** Origin allowed to read /donations.json, e.g. "https://toysforkids.org". "*" = any. */
  ALLOWED_ORIGIN?: string;
};

type Ctx = { waitUntil(promise: Promise<unknown>): void };

const onchain: OnchainConfig = {
  beneficiaryWallet: siteConfig.donations.onchain.beneficiaryWallet,
  sourceWallets: [...siteConfig.donations.onchain.sourceWallets],
  countFrom: siteConfig.donations.onchain.countFrom,
};

function makeRpc(url: string): Rpc {
  let id = 0;
  return async (method, params) => {
    const res = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
    });
    if (!res.ok) throw new Error(`RPC HTTP ${res.status} on ${method}`);
    const body = (await res.json()) as { result?: unknown; error?: { code: number; message: string } };
    if (body.error) throw new Error(`RPC error ${body.error.code} on ${method}: ${body.error.message}`);
    return body.result ?? null;
  };
}

/** Never let the RPC URL (which may contain an API key) leak into logs. */
function safeMessage(err: unknown, env: Env): string {
  const msg = err instanceof Error ? err.message : String(err);
  return env.SOLANA_RPC_URL ? msg.split(env.SOLANA_RPC_URL).join("[rpc]") : msg;
}

async function update(env: Env): Promise<void> {
  if (!env.SOLANA_RPC_URL) {
    console.warn("donation-tracker: SOLANA_RPC_URL secret is not set; skipping");
    return;
  }
  try {
    const result = await runOnce({
      cfg: onchain,
      rpc: makeRpc(env.SOLANA_RPC_URL),
      kv: env.DONATIONS,
      now: () => new Date(),
      maxTransactions: Number(env.MAX_TX_PER_RUN ?? "40") || 40,
    });
    if (!result) console.log("donation-tracker: wallets not configured yet; nothing to do");
    else
      console.log(
        `donation-tracker: processed ${result.processedTransactions} tx, ${result.newTransfers} new transfers, caughtUp=${result.caughtUp}`,
      );
  } catch (err) {
    // Nothing is saved on failure: the last verified total stays in place
    // and the website flags it as "may be out of date" after 15 minutes.
    console.error(`donation-tracker: update failed: ${safeMessage(err, env)}`);
  }
}

function corsHeaders(env: Env): Record<string, string> {
  return {
    "access-control-allow-origin": env.ALLOWED_ORIGIN || "*",
    "access-control-allow-methods": "GET, OPTIONS",
    "access-control-max-age": "86400",
  };
}

const worker = {
  async scheduled(_event: unknown, env: Env, ctx: Ctx): Promise<void> {
    ctx.waitUntil(update(env));
  },

  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: corsHeaders(env) });
    if (request.method !== "GET") return new Response("Method not allowed", { status: 405 });

    if (url.pathname === "/donations.json") {
      const payload = toPayload(onchain, await readSummary(env.DONATIONS));
      return new Response(JSON.stringify(payload), {
        headers: {
          ...corsHeaders(env),
          "content-type": "application/json; charset=utf-8",
          "cache-control": "public, max-age=60",
          "x-robots-tag": "noindex",
        },
      });
    }
    return new Response("Not found", { status: 404 });
  },
};

export default worker;
