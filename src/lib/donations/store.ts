/**
 * Refresh scheduler for the donation counter. Pure TypeScript (no React,
 * no DOM), so it can be tested with fake timers.
 *
 * Guarantees:
 *  - one request at a time: concurrent refresh() calls share the same request
 *  - no overlapping cycles: the next check is scheduled only after the
 *    previous one has finished
 *  - a request that hangs is cancelled after `timeoutMs`
 *  - the last verified value is kept when a later check fails
 *  - data older than `staleAfterMs` (or kept after a failure) is flagged stale
 *  - no checks while the page is hidden; one check when it becomes visible
 *    again if a check is due
 */
import type { DonationReading, DonationSnapshot, DonationState } from "./types";

type Timer = unknown;

export type DonationStoreOptions = {
  /** Reads the data source once. Usually amount.donated(). */
  read: (signal: AbortSignal) => Promise<DonationReading>;
  initial: DonationState;
  intervalMs: number;
  staleAfterMs: number;
  timeoutMs?: number;
  now?: () => number;
  setTimer?: (fn: () => void, ms: number) => Timer;
  clearTimer?: (t: Timer) => void;
  isHidden?: () => boolean;
};

export type DonationStore = {
  getState: () => DonationState;
  subscribe: (listener: () => void) => () => void;
  /** Starts checking: once now, then every intervalMs. Safe to call twice. */
  start: () => void;
  stop: () => void;
  /** Checks now (or joins the check already running). */
  refresh: () => Promise<DonationState>;
  /** Call when the page becomes visible again. */
  onVisible: () => void;
};

export function isStale(snapshot: DonationSnapshot, nowMs: number, staleAfterMs: number): boolean {
  const ts = Date.parse(snapshot.lastUpdated.length === 10 ? `${snapshot.lastUpdated}T00:00:00Z` : snapshot.lastUpdated);
  return Number.isNaN(ts) || nowMs - ts > staleAfterMs;
}

export function createDonationStore(opts: DonationStoreOptions): DonationStore {
  const now = opts.now ?? (() => Date.now());
  const setTimer = opts.setTimer ?? ((fn: () => void, ms: number) => setTimeout(fn, ms));
  const clearTimer = opts.clearTimer ?? ((t: Timer) => clearTimeout(t as ReturnType<typeof setTimeout>));
  const isHidden = opts.isHidden ?? (() => false);
  const timeoutMs = opts.timeoutMs ?? 15_000;

  let state: DonationState = opts.initial;
  const listeners = new Set<() => void>();
  let inFlight: Promise<DonationState> | null = null;
  let timer: Timer | null = null;
  let running = false;
  let lastAttempt = 0;

  function set(next: DonationState) {
    state = next;
    for (const l of listeners) l();
  }

  function apply(reading: DonationReading) {
    if (reading.kind === "available") {
      set({ status: "available", data: reading.snapshot, stale: isStale(reading.snapshot, now(), opts.staleAfterMs), reason: null });
      return;
    }
    if (state.data) {
      // Keep the last verified value, but flag it as possibly out of date.
      set({ status: "available", data: state.data, stale: true, reason: reading.reason });
      return;
    }
    set({ status: reading.kind, data: null, stale: false, reason: reading.reason });
  }

  function refresh(): Promise<DonationState> {
    if (inFlight) return inFlight;
    if (!state.data && state.status !== "loading") set({ status: "loading", data: null, stale: false, reason: null });

    const controller = new AbortController();
    const timeout = setTimer(() => controller.abort(), timeoutMs);
    lastAttempt = now();

    inFlight = opts
      .read(controller.signal)
      .catch((err: unknown): DonationReading => ({
        kind: "error",
        reason: controller.signal.aborted ? "request timed out" : err instanceof Error ? err.message : "request failed",
      }))
      .then((reading) => {
        clearTimer(timeout);
        apply(reading);
        return state;
      })
      .finally(() => {
        inFlight = null;
      });
    return inFlight;
  }

  function schedule() {
    if (!running) return;
    timer = setTimer(() => {
      timer = null;
      if (!running) return;
      if (isHidden()) {
        schedule();
        return;
      }
      refresh().finally(schedule);
    }, opts.intervalMs);
  }

  return {
    getState: () => state,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    start() {
      if (running) return;
      running = true;
      refresh().finally(schedule);
    },
    stop() {
      running = false;
      if (timer !== null) clearTimer(timer);
      timer = null;
    },
    refresh,
    onVisible() {
      if (running && !inFlight && now() - lastAttempt >= opts.intervalMs) {
        if (timer !== null) clearTimer(timer);
        timer = null;
        refresh().finally(schedule);
      }
    },
  };
}
