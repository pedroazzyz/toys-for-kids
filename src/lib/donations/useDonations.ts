"use client";

/**
 * React binding for the donation store. Every DonationCounter on the page
 * that points to the same source shares ONE store, so there is never more
 * than one request in flight for the same data.
 */
import { useCallback, useSyncExternalStore } from "react";
import { createAmount } from "./amount";
import { createDonationStore, type DonationStore } from "./store";
import type { DonationState, PublicDonations } from "./types";

type Entry = { store: DonationStore; refs: number };
const entries = new Map<string, Entry>();

function acquire(key: string, config: PublicDonations): Entry {
  let entry = entries.get(key);
  if (!entry) {
    const amount = createAmount(config);
    entry = {
      refs: 0,
      store: createDonationStore({
        read: (signal) => amount.donated(signal),
        initial: config.initial,
        intervalMs: config.refreshIntervalMs,
        staleAfterMs: config.staleAfterMs,
        isHidden: () => typeof document !== "undefined" && document.visibilityState === "hidden",
      }),
    };
    entries.set(key, entry);
  }
  entry.refs += 1;
  entry.store.start();
  return entry;
}

function release(key: string) {
  const entry = entries.get(key);
  if (!entry) return;
  entry.refs -= 1;
  if (entry.refs <= 0) {
    entry.store.stop();
    entries.delete(key);
  }
}

export function useDonations(config: PublicDonations): DonationState {
  const key = `${config.mode}|${config.endpointUrl ?? ""}|${config.currency}`;
  const live = config.mode !== "manual";

  const subscribe = useCallback(
    (onChange: () => void) => {
      if (!live) return () => {};
      const entry = acquire(key, config);
      const unsubscribe = entry.store.subscribe(onChange);
      const onVisibility = () => {
        if (document.visibilityState === "visible") entry.store.onVisible();
      };
      document.addEventListener("visibilitychange", onVisibility);
      return () => {
        document.removeEventListener("visibilitychange", onVisibility);
        unsubscribe();
        release(key);
      };
    },
    [key, live, config],
  );

  const getSnapshot = useCallback(
    () => (live ? (entries.get(key)?.store.getState() ?? config.initial) : config.initial),
    [key, live, config],
  );
  const getServerSnapshot = useCallback(() => config.initial, [config]);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
