"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { CartIcon, MinusIcon, PlusIcon, TrashIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { formatPrice } from "@/lib/format";
import { cartCount, cartTotal, removeFromCart, setCartQty, syncCart, useCart } from "@/lib/client/cart";
import { useHydrated } from "@/lib/client/use-hydrated";
import { useProducts } from "@/lib/client/use-products";

export function CartView({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  const hydrated = useHydrated();
  const items = useCart();
  const ids = Array.from(new Set(items.map((i) => i.id)));
  const state = useProducts(lang, ids);

  // Refresh prices/titles and drop unpublished products once fresh data arrives.
  // Never sync while the cart looks empty: during hydration the store still reports its
  // initial empty snapshot, and syncing against it would wipe the real cart.
  const hasItems = ids.length > 0;
  useEffect(() => {
    if (hasItems && state.status === "ready") syncCart(state.products);
  }, [hasItems, state]);

  if (!hydrated) {
    return <div aria-hidden className="animate-shimmer mt-1 h-64 rounded-2xl border border-line bg-white" />;
  }

  if (items.length === 0) {
    return (
      <section>
        <h1 className="display-lg mb-4">{d.cart}</h1>
        <div className="flex flex-col items-center rounded-2xl border border-line bg-white px-6 py-14 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-tint text-brand">
            <CartIcon width={32} height={32} />
          </span>
          <p className="mt-4 text-xl font-semibold tracking-tight">{d.emptyCart}</p>
          <p className="mt-1 max-w-[40ch] text-muted">{d.emptyCartHint}</p>
          <Link href={`/${lang}/catalog`} className="press mt-6 inline-flex h-12 items-center rounded-xl bg-brand px-7 font-medium text-white hover:bg-brand-dark">
            {d.toCatalog}
          </Link>
        </div>
      </section>
    );
  }

  const total = cartTotal(items);

  return (
    <section>
      <h1 className="display-lg mb-4">{d.cart}</h1>
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_380px]">
        <ul className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
          {items.map((item) => (
            <li key={`${item.id}-${item.size ?? ""}`} className="flex gap-3 p-3 sm:gap-4 sm:p-4">
              <Link href={`/${lang}/p/${item.slug}`} className="relative h-28 w-[84px] shrink-0 overflow-hidden rounded-xl bg-page sm:h-32 sm:w-24">
                {item.image && <Image src={item.image} alt="" fill sizes="96px" unoptimized className="object-cover" />}
              </Link>
              <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <Link href={`/${lang}/p/${item.slug}`} className="line-clamp-2 font-medium leading-snug hover:text-brand">
                    {item.title}
                  </Link>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id, item.size)}
                    aria-label={`${d.remove}: ${item.title}`}
                    className="press -mr-1.5 -mt-1.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted hover:bg-tint hover:text-sale"
                  >
                    <TrashIcon width={20} height={20} />
                  </button>
                </div>
                {item.size && <p className="text-sm text-muted">{d.size}: {item.size}</p>}
                <p className="tabular text-sm text-muted">{formatPrice(item.price)}</p>
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center rounded-xl border border-line">
                    <button type="button" aria-label={d.decrease} onClick={() => setCartQty(item.id, item.size, item.qty - 1)} className="press flex h-10 w-10 items-center justify-center rounded-l-xl hover:bg-tint">
                      <MinusIcon width={16} height={16} />
                    </button>
                    <span className="tabular w-8 text-center text-sm font-medium" aria-live="polite">{item.qty}</span>
                    <button type="button" aria-label={d.increase} onClick={() => setCartQty(item.id, item.size, item.qty + 1)} className="press flex h-10 w-10 items-center justify-center rounded-r-xl hover:bg-tint">
                      <PlusIcon width={16} height={16} />
                    </button>
                  </div>
                  <p className="tabular text-lg font-semibold tracking-tight">{formatPrice(item.price * item.qty)}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>

        <aside className="space-y-3 rounded-2xl border border-line bg-white p-5 lg:sticky lg:top-[84px]">
          <div className="flex items-baseline justify-between text-muted">
            <span>{d.items} ({cartCount(items)})</span>
            <span className="tabular">{formatPrice(total)}</span>
          </div>
          <div className="flex items-baseline justify-between border-t border-line pt-3 text-xl font-semibold tracking-tight">
            <span>{d.total}</span>
            <span className="tabular">{formatPrice(total)}</span>
          </div>
          <p className="text-sm text-muted">{d.deliveryHint}</p>
          <Link href={`/${lang}/checkout`} className="press flex h-12 w-full items-center justify-center rounded-xl bg-brand font-medium text-white hover:bg-brand-dark">
            {d.checkout}
          </Link>
          <Link href={`/${lang}/catalog`} className="press flex h-11 w-full items-center justify-center rounded-xl border border-line font-medium hover:border-brand hover:text-brand">
            {d.continueShopping}
          </Link>
        </aside>
      </div>
    </section>
  );
}
