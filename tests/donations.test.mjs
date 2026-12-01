// Tests for the donation counter (amount.donated()).
// Run with: npm test   (uses Node's built-in test runner, no extra dependencies)
import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { siteConfig } from "../src/config/site.config.ts";
import {
  parseDonationPayload,
  toPublicDonations,
  validateDonationsConfig,
  REQUIRED_METRIC,
} from "../src/lib/donations/validate.ts";
import { createDonationStore, isStale } from "../src/lib/donations/store.ts";

const DEV = { production: false };
const PROD = { production: true };
const MIN = 60_000;

/** A fresh copy of the real donations block with overrides. */
function cfg(overrides = {}) {
  return { ...structuredClone(siteConfig.donations), ...overrides };
}

const validPayload = (extra = {}) => ({
  metric: REQUIRED_METRIC,
  status: "available",
  totalDonated: 1250.5,
  currency: "USD",
  lastUpdated: new Date(Date.now() - MIN).toISOString(),
  ...extra,
});

/* ------------------------------------------------------------------ */
describe("current site.config.ts (initial empty configuration)", () => {
  test("counter is hidden and has no data", () => {
    const d = siteConfig.donations;
    assert.equal(d.visible, false);
    assert.equal(d.source.type, "none");
    assert.equal(d.totalDonated, null);
    assert.equal(d.lastUpdated, null);
    assert.equal(d.beneficiary.name, null);
    assert.equal(d.status, "not_configured");
    assert.equal(toPublicDonations(d, PROD), null);
  });

  test("refresh interval is 5 minutes", () => {
    assert.equal(siteConfig.donations.refreshIntervalSeconds, 300);
  });

  test("on-chain addresses are still empty (pending verification)", () => {
    assert.equal(siteConfig.donations.onchain.beneficiaryWallet, null);
    assert.deepEqual(siteConfig.donations.onchain.sourceWallets, []);
    assert.equal(siteConfig.donations.onchain.countFrom, null);
  });

  test("official contract address is published exactly as approved", () => {
    assert.equal(siteConfig.contractAddress.visible, true);
    assert.equal(siteConfig.contractAddress.address, "9Zkye6f23ADBESaFXYmfdxdFVtxBN1smx5sLvgJEpump");
  });

  test("pending commitment stays hidden", () => {
    assert.equal(siteConfig.commitment.visible, false);
  });

  test("configuration passes production validation", () => {
    assert.doesNotThrow(() => validateDonationsConfig(siteConfig.donations, PROD));
  });
});

/* ------------------------------------------------------------------ */
describe("config validation", () => {
  test("hidden when visible is false, even with data", () => {
    const c = cfg({ visible: false, source: { type: "manual" }, status: "available", totalDonated: 10, lastUpdated: "2026-11-30T12:00:00Z" });
    assert.equal(toPublicDonations(c, PROD), null);
  });

  test("hidden when visible but no source", () => {
    assert.equal(toPublicDonations(cfg({ visible: true }), PROD), null);
  });

  test("manual + available renders the verified value", () => {
    const c = cfg({ visible: true, source: { type: "manual" }, status: "available", totalDonated: 1250.5, lastUpdated: "2026-11-30T12:00:00Z" });
    const p = toPublicDonations(c, PROD);
    assert.equal(p.mode, "manual");
    assert.equal(p.initial.status, "available");
    assert.equal(p.initial.data.totalDonated, 1250.5);
    assert.equal(p.refreshIntervalMs, 300_000);
  });

  test("manual + unavailable renders the unavailable state", () => {
    const p = toPublicDonations(cfg({ visible: true, source: { type: "manual" }, status: "unavailable" }), PROD);
    assert.equal(p.initial.status, "unavailable");
    assert.equal(p.initial.data, null);
  });

  const bad = [
    ["available without total", { source: { type: "manual" }, status: "available", totalDonated: null, lastUpdated: "2026-11-30T12:00:00Z" }, /totalDonated/],
    ["negative total", { source: { type: "manual" }, status: "available", totalDonated: -5, lastUpdated: "2026-11-30T12:00:00Z" }, /totalDonated/],
    ["total as text", { source: { type: "manual" }, status: "available", totalDonated: "100", lastUpdated: "2026-11-30T12:00:00Z" }, /totalDonated/],
    ["impossible date", { source: { type: "manual" }, status: "available", totalDonated: 1, lastUpdated: "2026-02-30" }, /lastUpdated/],
    ["future date", { source: { type: "manual" }, status: "available", totalDonated: 1, lastUpdated: "2099-01-01T00:00:00Z" }, /future/],
    ["bad currency", { currency: "usdc" }, /currency/],
    ["interval too short", { refreshIntervalSeconds: 30 }, /refreshIntervalSeconds/],
    ["stale shorter than interval", { staleAfterSeconds: 60 }, /staleAfterSeconds/],
    ["http endpoint", { source: { type: "endpoint", url: "http://example.org/d.json" } }, /https/],
    ["secret in endpoint URL", { source: { type: "endpoint", url: "https://example.org/d.json?api_key=123" } }, /secrets/],
    ["password in endpoint URL", { source: { type: "endpoint", url: "https://user:pw@example.org/d.json" } }, /password/],
    ["unknown source type", { source: { type: "wallet" } }, /source/],
    ["http beneficiary link", { beneficiary: { name: "X", url: "http://example.org" } }, /beneficiary\.url/],
  ];
  for (const [name, overrides, re] of bad) {
    test(`rejects: ${name}`, () => {
      assert.throws(() => validateDonationsConfig(cfg(overrides), PROD), re);
    });
  }

  const W1 = "Fee1111111111111111111111111111111111111111";
  const W2 = "Char111111111111111111111111111111111111111";
  const badOnchain = [
    ["invalid beneficiary address", { beneficiaryWallet: "0xabc", sourceWallets: [], countFrom: null }],
    ["invalid source address", { beneficiaryWallet: W2, sourceWallets: ["not-an-address"], countFrom: null }],
    ["duplicate source", { beneficiaryWallet: W2, sourceWallets: [W1, W1], countFrom: null }],
    ["beneficiary listed as source", { beneficiaryWallet: W2, sourceWallets: [W2], countFrom: null }],
    ["invalid launch date", { beneficiaryWallet: W2, sourceWallets: [W1], countFrom: "05/12/2026" }],
  ];
  for (const [name, onchain] of badOnchain) {
    test(`rejects on-chain config: ${name}`, () => {
      assert.throws(() => validateDonationsConfig(cfg({ onchain }), PROD), /onchain/);
    });
  }

  test("valid on-chain config gives a public Solscan verify link", () => {
    const p = toPublicDonations(
      cfg({ visible: true, source: { type: "endpoint", url: "https://x.example.org/donations.json" }, onchain: { beneficiaryWallet: W2, sourceWallets: [W1], countFrom: "2026-12-05T18:00:00Z" } }),
      PROD,
    );
    assert.equal(p.verifyUrl, `https://solscan.io/account/${W2}`);
  });

  test("mock source is refused in production builds", () => {
    assert.throws(() => validateDonationsConfig(cfg({ source: { type: "mock" } }), PROD), /mock/);
  });

  test("mock source is allowed in development and starts as loading", () => {
    const p = toPublicDonations(cfg({ visible: true, source: { type: "mock" } }), DEV);
    assert.equal(p.mode, "mock");
    assert.equal(p.initial.status, "loading");
  });

  test("localhost endpoint allowed in development, refused in production", () => {
    const c = cfg({ visible: true, source: { type: "endpoint", url: "http://localhost:8787/donations.json" } });
    assert.equal(toPublicDonations(c, DEV).endpointUrl, "http://localhost:8787/donations.json");
    assert.throws(() => validateDonationsConfig(c, PROD), /source\.url/);
  });

  test("public config carries no secrets: only display values and the public URL", () => {
    const p = toPublicDonations(cfg({ visible: true, source: { type: "endpoint", url: "https://data.example.org/tfk.json" } }), PROD);
    assert.deepEqual(Object.keys(p).sort(), [
      "beneficiaryName", "beneficiaryUrl", "currency", "endpointUrl", "heading", "initial",
      "label", "mode", "refreshIntervalMs", "sourceLabel", "staleAfterMs", "verifyUrl",
    ]);
  });
});

/* ------------------------------------------------------------------ */
describe("data source payload", () => {
  test("valid payload → available", () => {
    const r = parseDonationPayload(validPayload(), "USD");
    assert.equal(r.kind, "available");
    assert.equal(r.snapshot.totalDonated, 1250.5);
  });

  test("source says unavailable → unavailable", () => {
    assert.equal(parseDonationPayload({ metric: REQUIRED_METRIC, status: "unavailable" }, "USD").kind, "unavailable");
  });

  const invalid = [
    ["a wallet balance response (no metric)", { balance: 12.3, lamports: 12300000000 }],
    ["wrong metric", validPayload({ metric: "wallet_balance" })],
    ["negative total", validPayload({ totalDonated: -1 })],
    ["total as text", validPayload({ totalDonated: "1250" })],
    ["NaN total", validPayload({ totalDonated: Number.NaN })],
    ["other currency", validPayload({ currency: "SOL" })],
    ["missing date", validPayload({ lastUpdated: undefined })],
    ["future date", validPayload({ lastUpdated: "2099-01-01T00:00:00Z" })],
    ["unknown status", validPayload({ status: "ok" })],
    ["array", [validPayload()]],
    ["null", null],
  ];
  for (const [name, payload] of invalid) {
    test(`rejects: ${name}`, () => {
      assert.equal(parseDonationPayload(payload, "USD").kind, "error");
    });
  }
});

/* ------------------------------------------------------------------ */
/** Deterministic clock + timers for the store. */
function fakeClock(start = Date.parse("2026-12-10T15:00:00Z")) {
  let t = start;
  let id = 0;
  const timers = new Map();
  const flush = async () => {
    for (let i = 0; i < 5; i++) await new Promise((r) => setImmediate(r));
  };
  return {
    now: () => t,
    setTimer: (fn, ms) => {
      const h = ++id;
      timers.set(h, { fn, at: t + ms });
      return h;
    },
    clearTimer: (h) => timers.delete(h),
    pending: () => timers.size,
    flush,
    async advance(ms) {
      const end = t + ms;
      for (;;) {
        const due = [...timers.entries()].filter(([, v]) => v.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        t = due[1].at;
        timers.delete(due[0]);
        due[1].fn();
        await flush();
      }
      t = end;
      await flush();
    },
  };
}

const snap = (clock, ageMs = 0, total = 100) => ({
  totalDonated: total,
  currency: "USD",
  lastUpdated: new Date(clock.now() - ageMs).toISOString(),
});
const LOADING = { status: "loading", data: null, stale: false, reason: null };

function makeStore(clock, read, extra = {}) {
  return createDonationStore({
    read,
    initial: LOADING,
    intervalMs: 5 * MIN,
    staleAfterMs: 15 * MIN,
    timeoutMs: 10_000,
    now: clock.now,
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer,
    ...extra,
  });
}

describe("refresh store (5-minute updates)", () => {
  test("loads once on start, then every 5 minutes", async () => {
    const clock = fakeClock();
    let calls = 0;
    const store = makeStore(clock, async () => (calls++, { kind: "available", snapshot: snap(clock) }));
    store.start();
    await clock.flush();
    assert.equal(calls, 1);
    assert.equal(store.getState().status, "available");
    await clock.advance(5 * MIN - 1);
    assert.equal(calls, 1);
    await clock.advance(1);
    assert.equal(calls, 2);
    await clock.advance(10 * MIN);
    assert.equal(calls, 4);
    store.stop();
  });

  test("no duplicate requests: concurrent refreshes share one request", async () => {
    const clock = fakeClock();
    let calls = 0;
    let resolve;
    const store = makeStore(clock, () => {
      calls++;
      return new Promise((r) => (resolve = r));
    });
    const a = store.refresh();
    const b = store.refresh();
    const c = store.refresh();
    assert.equal(calls, 1);
    resolve({ kind: "available", snapshot: snap(clock) });
    const [sa, sb, sc] = await Promise.all([a, b, c]);
    assert.equal(sa, sb);
    assert.equal(sb, sc);
  });

  test("no overlapping updates: next check waits for a slow one to finish", async () => {
    const clock = fakeClock();
    let calls = 0;
    let resolve;
    const store = makeStore(clock, () => {
      calls++;
      return new Promise((r) => (resolve = r));
    }, { timeoutMs: 60 * MIN });
    store.start();
    await clock.advance(20 * MIN); // first request still running
    assert.equal(calls, 1);
    assert.equal(clock.pending(), 1); // only the timeout timer, no next cycle yet
    resolve({ kind: "available", snapshot: snap(clock) });
    await clock.flush();
    await clock.advance(5 * MIN);
    assert.equal(calls, 2);
    store.stop();
  });

  test("keeps the last verified value when a later check fails, and flags it", async () => {
    const clock = fakeClock();
    const answers = [
      { kind: "available", snapshot: snap(clock, 0, 500) },
      { kind: "error", reason: "HTTP 500" },
    ];
    const store = makeStore(clock, async () => answers.shift() ?? { kind: "error", reason: "x" });
    await store.refresh();
    assert.equal(store.getState().data.totalDonated, 500);
    assert.equal(store.getState().stale, false);
    await store.refresh();
    const s = store.getState();
    assert.equal(s.status, "available");
    assert.equal(s.data.totalDonated, 500);
    assert.equal(s.stale, true);
  });

  test("source unavailable after a success also keeps the last value", async () => {
    const clock = fakeClock();
    const answers = [{ kind: "available", snapshot: snap(clock, 0, 42) }, { kind: "unavailable", reason: "503" }];
    const store = makeStore(clock, async () => answers.shift());
    await store.refresh();
    await store.refresh();
    assert.equal(store.getState().data.totalDonated, 42);
    assert.equal(store.getState().stale, true);
  });

  test("error with no previous value → error state", async () => {
    const clock = fakeClock();
    const store = makeStore(clock, async () => ({ kind: "error", reason: "network error" }));
    await store.refresh();
    assert.equal(store.getState().status, "error");
    assert.equal(store.getState().data, null);
  });

  test("unavailable with no previous value → unavailable state", async () => {
    const clock = fakeClock();
    const store = makeStore(clock, async () => ({ kind: "unavailable", reason: "503" }));
    await store.refresh();
    assert.equal(store.getState().status, "unavailable");
  });

  test("a thrown read (e.g. network failure) is handled as an error", async () => {
    const clock = fakeClock();
    const store = makeStore(clock, async () => {
      throw new Error("boom");
    });
    await store.refresh();
    assert.equal(store.getState().status, "error");
  });

  test("hanging request is cancelled after the timeout", async () => {
    const clock = fakeClock();
    let aborted = false;
    const store = makeStore(clock, (signal) =>
      new Promise((_, reject) => signal.addEventListener("abort", () => ((aborted = true), reject(new Error("aborted"))))),
    );
    const p = store.refresh();
    await clock.advance(10_000);
    await p;
    assert.equal(aborted, true);
    assert.equal(store.getState().status, "error");
    assert.equal(store.getState().reason, "request timed out");
  });

  test("detects out-of-date data (older than 15 minutes)", async () => {
    const clock = fakeClock();
    assert.equal(isStale(snap(clock, 14 * MIN), clock.now(), 15 * MIN), false);
    assert.equal(isStale(snap(clock, 16 * MIN), clock.now(), 15 * MIN), true);
    const store = makeStore(clock, async () => ({ kind: "available", snapshot: snap(clock, 60 * MIN) }));
    await store.refresh();
    assert.equal(store.getState().stale, true);
  });

  test("no checks while the page is hidden; checks again when visible", async () => {
    const clock = fakeClock();
    let hidden = false;
    let calls = 0;
    const store = makeStore(clock, async () => (calls++, { kind: "available", snapshot: snap(clock) }), {
      isHidden: () => hidden,
    });
    store.start();
    await clock.flush();
    hidden = true;
    await clock.advance(30 * MIN);
    assert.equal(calls, 1);
    hidden = false;
    store.onVisible();
    await clock.flush();
    assert.equal(calls, 2);
    store.stop();
  });

  test("stop() ends all checks", async () => {
    const clock = fakeClock();
    let calls = 0;
    const store = makeStore(clock, async () => (calls++, { kind: "available", snapshot: snap(clock) }));
    store.start();
    await clock.flush();
    store.stop();
    await clock.advance(60 * MIN);
    assert.equal(calls, 1);
    assert.equal(clock.pending(), 0);
  });
});
