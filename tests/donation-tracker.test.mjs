// Tests for the automatic on-chain tracker (workers/donation-tracker).
// All transactions below are FAKE fixtures for testing only.
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import {
  METRIC,
  SUMMARY_KEY,
  lamportsToSol,
  runOnce,
  sumTransfers,
  toPayload,
  readSummary,
} from "../workers/donation-tracker/src/tracker.ts";
import { parseDonationPayload } from "../src/lib/donations/validate.ts";

const FEE = "Fee1111111111111111111111111111111111111111"; // project fee wallet (fake)
const CHARITY = "Char111111111111111111111111111111111111111"; // institution wallet (fake)
const OTHER = "Other11111111111111111111111111111111111111"; // unrelated wallet (fake)
const SOL = 1_000_000_000;
const LAUNCH = "2026-12-05T18:00:00Z";
const T0 = Date.parse(LAUNCH) / 1000;

const CFG = { beneficiaryWallet: CHARITY, sourceWallets: [FEE], countFrom: LAUNCH };

const transfer = (source, destination, lamports) => ({
  program: "system",
  programId: "11111111111111111111111111111111",
  parsed: { type: "transfer", info: { source, destination, lamports } },
});
const tx = ({ instructions = [], inner = [], err = null, blockTime = T0 + 60 } = {}) => ({
  blockTime,
  meta: { err, innerInstructions: inner.length ? [{ index: 0, instructions: inner }] : [] },
  transaction: { message: { instructions } },
});

function memoryKV() {
  const m = new Map();
  let writes = 0;
  return {
    get: async (k) => m.get(k) ?? null,
    put: async (k, v) => {
      writes++;
      m.set(k, v);
    },
    writes: () => writes,
  };
}

/** Fake Solana RPC over a chain of { signature, tx, err } for the fee wallet (oldest → newest). */
function fakeChain(entries, { failOn = null } = {}) {
  const chain = [...entries];
  let calls = 0;
  const rpc = async (method, params) => {
    calls++;
    if (failOn && failOn(method, calls)) throw new Error("RPC HTTP 429 on " + method);
    if (method === "getSignaturesForAddress") {
      const [address, opts] = params;
      if (address !== FEE) return [];
      let list = chain.map((e) => ({ signature: e.signature, err: e.err ?? null, blockTime: e.tx?.blockTime ?? T0 + 60 }));
      list = list.reverse(); // newest first, like the real RPC
      if (opts.before) list = list.slice(list.findIndex((s) => s.signature === opts.before) + 1);
      if (opts.until) {
        const i = list.findIndex((s) => s.signature === opts.until);
        if (i >= 0) list = list.slice(0, i);
      }
      return list.slice(0, opts.limit);
    }
    if (method === "getTransaction") {
      const e = chain.find((x) => x.signature === params[0]);
      return e ? e.tx : null;
    }
    throw new Error("unexpected method " + method);
  };
  return { rpc, chain, calls: () => calls };
}

const now = () => new Date("2026-12-06T12:00:00Z");

/* ------------------------------------------------------------------ */
describe("counting transfers in one transaction", () => {
  const sources = new Set([FEE]);

  test("counts a transfer from the fee wallet to the institution", () => {
    assert.equal(sumTransfers(tx({ instructions: [transfer(FEE, CHARITY, 2 * SOL)] }), sources, CHARITY), BigInt(2 * SOL));
  });

  test("counts transfers inside inner instructions too", () => {
    assert.equal(sumTransfers(tx({ inner: [transfer(FEE, CHARITY, 5)] }), sources, CHARITY), BigInt(5));
  });

  test("ignores transfers to other wallets and from other wallets", () => {
    const t = tx({ instructions: [transfer(FEE, OTHER, SOL), transfer(OTHER, CHARITY, SOL), transfer(CHARITY, FEE, SOL)] });
    assert.equal(sumTransfers(t, sources, CHARITY), BigInt(0));
  });

  test("ignores failed transactions", () => {
    assert.equal(sumTransfers(tx({ instructions: [transfer(FEE, CHARITY, SOL)], err: { InstructionError: [0, "x"] } }), sources, CHARITY), BigInt(0));
  });

  test("ignores non-system programs (e.g. token transfers)", () => {
    const spl = { program: "spl-token", parsed: { type: "transfer", info: { source: FEE, destination: CHARITY, amount: "100" } } };
    assert.equal(sumTransfers(tx({ instructions: [spl] }), sources, CHARITY), BigInt(0));
  });

  test("sums several transfers in the same transaction", () => {
    const t = tx({ instructions: [transfer(FEE, CHARITY, 1), transfer(FEE, CHARITY, 2)], inner: [transfer(FEE, CHARITY, 3)] });
    assert.equal(sumTransfers(t, sources, CHARITY), BigInt(6));
  });

  test("lamports → SOL is exact", () => {
    assert.equal(lamportsToSol("1500000001"), 1.500000001);
    assert.equal(lamportsToSol("0"), 0);
  });
});

/* ------------------------------------------------------------------ */
describe("tracker runs (every 5 minutes)", () => {
  test("not configured → does nothing and reports unavailable", async () => {
    const kv = memoryKV();
    const cfg = { beneficiaryWallet: null, sourceWallets: [], countFrom: null };
    const r = await runOnce({ cfg, rpc: async () => { throw new Error("should not call RPC"); }, kv, now, maxTransactions: 40 });
    assert.equal(r, null);
    assert.equal(kv.writes(), 0);
    assert.equal(toPayload(cfg, null).status, "unavailable");
  });

  test("first run counts only qualifying transfers and publishes the total", async () => {
    const { rpc } = fakeChain([
      { signature: "s1", tx: tx({ instructions: [transfer(FEE, CHARITY, 2 * SOL)] }) },
      { signature: "s2", tx: tx({ instructions: [transfer(OTHER, FEE, 9 * SOL)] }) }, // fees arriving: not a donation
      { signature: "s3", tx: tx({ instructions: [transfer(FEE, OTHER, 1 * SOL)] }) }, // paid someone else: not a donation
      { signature: "s4", tx: tx({ instructions: [transfer(FEE, CHARITY, 0.5 * SOL)] }) },
      { signature: "s5", err: { x: 1 }, tx: tx({ instructions: [transfer(FEE, CHARITY, 99 * SOL)], err: { x: 1 } }) }, // failed
    ]);
    const kv = memoryKV();
    const r = await runOnce({ cfg: CFG, rpc, kv, now, maxTransactions: 40 });
    assert.equal(r.caughtUp, true);
    assert.equal(r.summary.publishedLamports, String(2.5 * SOL));
    assert.equal(r.summary.publishedTransfers, 2);
    const payload = toPayload(CFG, await readSummary(kv));
    assert.equal(payload.status, "available");
    assert.equal(payload.totalDonated, 2.5);
    assert.equal(payload.currency, "SOL");
    assert.equal(payload.metric, METRIC);
  });

  test("the payload is accepted by the website's validator", async () => {
    const { rpc } = fakeChain([{ signature: "s1", tx: tx({ instructions: [transfer(FEE, CHARITY, SOL)] }) }]);
    const kv = memoryKV();
    await runOnce({ cfg: CFG, rpc, kv, now, maxTransactions: 40 });
    const reading = parseDonationPayload(toPayload(CFG, await readSummary(kv)), "SOL", Date.parse("2026-12-06T12:01:00Z"));
    assert.equal(reading.kind, "available");
    assert.equal(reading.snapshot.totalDonated, 1);
  });

  test("ignores transfers before the launch date (countFrom)", async () => {
    const { rpc } = fakeChain([
      { signature: "old", tx: tx({ instructions: [transfer(FEE, CHARITY, 7 * SOL)], blockTime: T0 - 3600 }) },
      { signature: "new", tx: tx({ instructions: [transfer(FEE, CHARITY, 1 * SOL)] }) },
    ]);
    const r = await runOnce({ cfg: CFG, rpc, kv: memoryKV(), now, maxTransactions: 40 });
    assert.equal(r.summary.publishedLamports, String(SOL));
  });

  test("later runs only read new transactions (never counts twice)", async () => {
    const chain = fakeChain([{ signature: "s1", tx: tx({ instructions: [transfer(FEE, CHARITY, SOL)] }) }]);
    const kv = memoryKV();
    await runOnce({ cfg: CFG, rpc: chain.rpc, kv, now, maxTransactions: 40 });
    const before = chain.calls();
    await runOnce({ cfg: CFG, rpc: chain.rpc, kv, now, maxTransactions: 40 });
    assert.equal(chain.calls() - before, 1, "only one getSignaturesForAddress, no getTransaction");
    chain.chain.push({ signature: "s2", tx: tx({ instructions: [transfer(FEE, CHARITY, 2 * SOL)] }) });
    const r = await runOnce({ cfg: CFG, rpc: chain.rpc, kv, now, maxTransactions: 40 });
    assert.equal(r.summary.publishedLamports, String(3 * SOL));
    assert.equal(r.summary.publishedTransfers, 2);
  });

  test("respects the per-run limit and finishes the backlog in the next runs", async () => {
    const entries = Array.from({ length: 7 }, (_, i) => ({ signature: `s${i}`, tx: tx({ instructions: [transfer(FEE, CHARITY, SOL)] }) }));
    const { rpc } = fakeChain(entries);
    const kv = memoryKV();
    let r = await runOnce({ cfg: CFG, rpc, kv, now, maxTransactions: 3 });
    assert.equal(r.processedTransactions, 3);
    assert.equal(r.caughtUp, false);
    assert.equal(r.summary.publishedAt, null, "partial totals are not published");
    assert.equal(toPayload(CFG, r.summary).status, "unavailable");
    r = await runOnce({ cfg: CFG, rpc, kv, now, maxTransactions: 3 });
    r = await runOnce({ cfg: CFG, rpc, kv, now, maxTransactions: 3 });
    assert.equal(r.caughtUp, true);
    assert.equal(r.summary.publishedLamports, String(7 * SOL));
  });

  test("an RPC failure saves nothing and keeps the last verified total", async () => {
    const chain = fakeChain([{ signature: "s1", tx: tx({ instructions: [transfer(FEE, CHARITY, SOL)] }) }]);
    const kv = memoryKV();
    await runOnce({ cfg: CFG, rpc: chain.rpc, kv, now, maxTransactions: 40 });
    const saved = await kv.get(SUMMARY_KEY);
    chain.chain.push({ signature: "s2", tx: tx({ instructions: [transfer(FEE, CHARITY, SOL)] }) });
    const failing = async (m, p) => {
      if (m === "getTransaction") throw new Error("RPC HTTP 429 on getTransaction");
      return chain.rpc(m, p);
    };
    await assert.rejects(runOnce({ cfg: CFG, rpc: failing, kv, now, maxTransactions: 40 }), /429/);
    assert.equal(await kv.get(SUMMARY_KEY), saved);
    assert.equal(toPayload(CFG, await readSummary(kv)).totalDonated, 1);
  });

  test("changing the wallets restarts the count from zero", async () => {
    const { rpc } = fakeChain([{ signature: "s1", tx: tx({ instructions: [transfer(FEE, CHARITY, SOL)] }) }]);
    const kv = memoryKV();
    await runOnce({ cfg: CFG, rpc, kv, now, maxTransactions: 40 });
    const otherCfg = { ...CFG, beneficiaryWallet: OTHER };
    assert.equal(toPayload(otherCfg, await readSummary(kv)).status, "unavailable");
    const r = await runOnce({ cfg: otherCfg, rpc, kv, now, maxTransactions: 40 });
    assert.equal(r.summary.publishedLamports, "0");
  });

  test("one storage write per run (fits the free plan: 288 writes/day)", async () => {
    const { rpc } = fakeChain([{ signature: "s1", tx: tx({ instructions: [transfer(FEE, CHARITY, SOL)] }) }]);
    const kv = memoryKV();
    for (let i = 0; i < 3; i++) await runOnce({ cfg: CFG, rpc, kv, now, maxTransactions: 40 });
    assert.equal(kv.writes(), 3);
  });
});
