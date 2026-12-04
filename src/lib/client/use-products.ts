"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/i18n/config";
import type { ProductCardData } from "@/lib/products";

export type ProductsState =
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; products: ProductCardData[] };

type Loaded = { key: string; result: Exclude<ProductsState, { status: "loading" }> };

/** Loads current public data for product ids that live in localStorage. */
export function useProducts(lang: Locale, ids: number[]): ProductsState {
  const key = `${lang}:${ids.join(",")}`;
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  useEffect(() => {
    if (ids.length === 0) return;
    const controller = new AbortController();
    fetch(`/api/products?lang=${lang}&ids=${ids.join(",")}`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<{ products: ProductCardData[] }>;
      })
      .then((data) => setLoaded({ key, result: { status: "ready", products: data.products } }))
      .catch((error) => {
        if (controller.signal.aborted) return;
        console.error("[use-products] failed to load products", error);
        setLoaded({ key, result: { status: "error" } });
      });
    return () => controller.abort();
    // `key` encodes lang and ids; depending on it avoids refetching on identical arrays.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  if (ids.length === 0) return { status: "ready", products: [] };
  return loaded?.key === key ? loaded.result : { status: "loading" };
}
