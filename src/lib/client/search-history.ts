"use client";

import { createLocalStore } from "./local-store";

const MAX = 8;

const isStringList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");

const store = createLocalStore<string[]>("qorpe:search-history", [], isStringList);

export const useSearchHistory = store.useStore;

export function pushSearch(query: string) {
  const q = query.trim().slice(0, 100);
  if (!q) return;
  const rest = store.read().filter((x) => x.toLowerCase() !== q.toLowerCase());
  store.write([q, ...rest].slice(0, MAX));
}

export function clearSearchHistory() {
  store.write([]);
}
