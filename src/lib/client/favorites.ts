"use client";

import { createLocalStore } from "./local-store";

const isIdList = (v: unknown): v is number[] => Array.isArray(v) && v.every((x) => Number.isInteger(x));

const store = createLocalStore<number[]>("qorpe:favorites", [], isIdList);

export const useFavorites = store.useStore;

export function toggleFavorite(id: number) {
  const ids = store.read();
  store.write(ids.includes(id) ? ids.filter((x) => x !== id) : [id, ...ids]);
}
