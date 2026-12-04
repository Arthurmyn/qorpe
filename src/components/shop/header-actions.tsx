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
      className="animate-pop absolute -right-3 -top-2 min-w-5 rounded-full bg-sale px-1 text-center text-[12px] font-semibold leading-5 text-white lg:-right-[17px] lg:-top-1.5"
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
    "press flex h-12 min-w-11 flex-col items-center justify-center gap-0.5 rounded-xl px-2 text-ink hover:text-brand sm:px-3.5 lg:h-auto lg:gap-1 lg:px-0";

  return (
    <nav className="flex items-center lg:gap-7" aria-label="Qorpe">
      <Link href={`/${lang}/favorites`} className={item} aria-label={d.favorites}>
        <span className="relative">
          <HeartIcon width={22} height={22} strokeWidth={1.9} className="lg:h-6 lg:w-6" />
          <Counter value={favorites.length} />
        </span>
        <span className="hidden text-xs font-medium sm:block">{d.favorites}</span>
      </Link>
      <Link href={`/${lang}/cart`} className={item} aria-label={d.cart}>
        <span className="relative">
          <CartIcon width={22} height={22} strokeWidth={1.9} className="lg:h-6 lg:w-6" />
          <Counter value={cart} />
        </span>
        <span className="hidden text-xs font-medium sm:block">{d.cart}</span>
      </Link>
    </nav>
  );
}
