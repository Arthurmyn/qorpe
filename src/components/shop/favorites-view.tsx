"use client";

import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { useFavorites } from "@/lib/client/favorites";
import { useProducts } from "@/lib/client/use-products";
import { ProductCard, ProductGrid } from "./product-card";

export function FavoritesView({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  const ids = useFavorites();
  const state = useProducts(lang, ids);

  return (
    <section className="mt-4">
      <h1 className="mb-3 px-1 text-2xl font-semibold sm:text-3xl">{d.favorites}</h1>

      {state.status === "error" && (
        <p role="alert" className="rounded-2xl bg-white p-8 text-center text-sale">
          {d.somethingWrong}
        </p>
      )}
      {state.status === "loading" && <p className="rounded-2xl bg-white p-8 text-center text-muted">{d.loading}</p>}
      {state.status === "ready" && state.products.length === 0 && (
        <div className="rounded-2xl bg-white p-10 text-center">
          <p className="text-xl font-semibold">{d.emptyFavorites}</p>
          <p className="mt-1 text-muted">{d.emptyFavoritesHint}</p>
          <Link href={`/${lang}`} className="mt-5 inline-block rounded-xl bg-brand px-6 py-3 font-medium text-white hover:bg-brand-dark">
            {d.toCatalog}
          </Link>
        </div>
      )}
      {state.status === "ready" && state.products.length > 0 && (
        <ProductGrid>
          {/* Keep the user's order (most recently added first). */}
          {[...state.products]
            .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
            .map((p) => (
              <ProductCard key={p.id} product={p} lang={lang} />
            ))}
        </ProductGrid>
      )}
    </section>
  );
}
