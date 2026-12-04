"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CheckIcon, MinusIcon, PlusIcon, WhatsAppIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { addToCart } from "@/lib/client/cart";
import { whatsappLink } from "@/lib/client/whatsapp";
import { FavoriteButton } from "./favorite-button";

type BuyProduct = {
  id: number;
  slug: string;
  title: string;
  price: number;
  image: string | null;
  sizes: string[];
  stock: number;
};

export function BuyBox({ product, lang }: { product: BuyProduct; lang: Locale }) {
  const d = getDictionary(lang);
  const router = useRouter();
  const [size, setSize] = useState<string | null>(product.sizes.length === 1 ? product.sizes[0] : null);
  const [needSize, setNeedSize] = useState(false);
  const [qty, setQty] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  const maxQty = Math.min(99, Math.max(product.stock, 1));
  const inStock = product.stock > 0;
  const waConfigured = whatsappLink("x") !== null;

  useEffect(() => () => window.clearTimeout(timer.current), []);

  function validate(): boolean {
    if (product.sizes.length > 0 && !size) {
      setNeedSize(true);
      return false;
    }
    return true;
  }

  function add(): boolean {
    if (!validate()) return false;
    addToCart({ id: product.id, slug: product.slug, title: product.title, price: product.price, image: product.image, size }, qty);
    return true;
  }

  function onAdd() {
    if (!add()) return;
    setJustAdded(true);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setJustAdded(false), 1800);
  }

  function onBuyNow() {
    if (add()) router.push(`/${lang}/checkout`);
  }

  function ask() {
    const text = `${product.title}${size ? ` (${size})` : ""}\n${window.location.href}`;
    const link = whatsappLink(text);
    if (link) window.open(link, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="space-y-5">
      {product.sizes.length > 0 && (
        <fieldset>
          <legend className="mb-2 text-sm font-semibold">{d.size}</legend>
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <label
                key={s}
                className={`press cursor-pointer rounded-xl border px-4 py-2.5 text-sm font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-brand ${
                  size === s ? "border-brand bg-tint text-brand" : "border-line bg-white hover:border-muted"
                }`}
              >
                <input
                  type="radio"
                  name="size"
                  value={s}
                  checked={size === s}
                  onChange={() => {
                    setSize(s);
                    setNeedSize(false);
                  }}
                  className="sr-only"
                />
                {s}
              </label>
            ))}
          </div>
          {needSize && (
            <p role="alert" className="mt-2 text-sm font-semibold text-sale">
              {d.selectSize}
            </p>
          )}
        </fieldset>
      )}

      <div>
        <p className="mb-2 text-sm font-semibold">{d.quantity}</p>
        <div className="inline-flex items-center rounded-xl border border-line bg-white">
          <button
            type="button"
            aria-label={d.decrease}
            disabled={qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="press flex h-11 w-11 items-center justify-center rounded-l-xl hover:bg-tint disabled:opacity-35"
          >
            <MinusIcon width={18} height={18} />
          </button>
          <span className="tabular w-10 text-center font-semibold" aria-live="polite">
            {qty}
          </span>
          <button
            type="button"
            aria-label={d.increase}
            disabled={qty >= maxQty}
            onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
            className="press flex h-11 w-11 items-center justify-center rounded-r-xl hover:bg-tint disabled:opacity-35"
          >
            <PlusIcon width={18} height={18} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={onAdd}
          disabled={!inStock}
          className={`press flex h-12 min-w-[160px] flex-1 items-center justify-center gap-2 rounded-xl px-6 font-semibold text-white disabled:cursor-not-allowed disabled:bg-line disabled:text-muted sm:flex-none ${
            justAdded ? "bg-ok" : "bg-brand hover:bg-brand-dark"
          }`}
        >
          {justAdded ? (
            <>
              <CheckIcon width={20} height={20} className="animate-pop" />
              {d.added}
            </>
          ) : inStock ? (
            d.addToCart
          ) : (
            d.outOfStock
          )}
        </button>
        {inStock && (
          <button
            type="button"
            onClick={onBuyNow}
            className="press h-12 flex-1 rounded-xl bg-tint px-6 font-semibold text-brand hover:bg-[#dbe8ff] sm:flex-none"
          >
            {d.buyNow}
          </button>
        )}
        <FavoriteButton
          productId={product.id}
          addLabel={d.addToFavorites}
          removeLabel={d.removeFromFavorites}
          className="!h-12 !w-12 border border-line"
        />
      </div>

      {justAdded && (
        <p className="animate-fade-in text-sm text-muted">
          <Link href={`/${lang}/cart`} className="font-semibold text-brand hover:underline">
            {d.goToCart}
          </Link>
        </p>
      )}

      {waConfigured && (
        <button type="button" onClick={ask} className="press flex items-center gap-2 text-sm font-semibold text-muted hover:text-ink">
          <WhatsAppIcon width={20} height={20} className="text-[#1ea952]" />
          {d.writeWhatsApp}
        </button>
      )}
    </div>
  );
}
