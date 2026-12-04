"use client";

import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** false during SSR and the hydration render, true afterwards (avoids flashing empty states). */
export function useHydrated(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}
