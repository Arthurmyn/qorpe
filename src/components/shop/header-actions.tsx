"use client";

import Link from "next/link";
import { CartIcon, HeartIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { cartCount, useCart } from "@/lib/client/cart";
import { useFavorites } from "@/lib/client/favorites";

function Counter({ value }: { value: number }) {
  if (value <= 0) return null;
  // Re-keyed on every change so the badge pops when the number updates.
  return (
    <span
      key={value}
      className="animate-pop absolute right-1 top-0.5 min-w-[18px] rounded-full bg-brand px-1 text-center text-[11px] font-bold leading-[18px] text-white sm:right-3"
    >
      {value > 99 ? "99+" : value}
    </span>
  );
}

export function HeaderActions({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  const favorites = useFavorites();
  const cart = cartCount(useCart());

  const item =
    "press relative flex h-12 min-w-11 flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-ink hover:bg-tint hover:text-brand sm:px-3.5";

  return (
    <nav className="flex items-center" aria-label="Qorpe">
      <Link href={`/${lang}/favorites`} className={item} aria-label={d.favorites}>
        <HeartIcon width={22} height={22} />
        <span className="hidden text-xs sm:block">{d.favorites}</span>
        <Counter value={favorites.length} />
      </Link>
      <Link href={`/${lang}/cart`} className={item} aria-label={d.cart}>
        <CartIcon width={22} height={22} />
        <span className="hidden text-xs sm:block">{d.cart}</span>
        <Counter value={cart} />
      </Link>
    </nav>
  );
}
