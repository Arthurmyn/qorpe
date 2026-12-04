"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useState } from "react";
import { createOrder, type CheckoutState } from "@/app/(shop)/[lang]/checkout/actions";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { formatPrice } from "@/lib/format";
import { cartTotal, useCart } from "@/lib/client/cart";
import { useHydrated } from "@/lib/client/use-hydrated";

const field =
  "h-12 w-full rounded-xl border bg-white px-4 text-base outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-muted focus:border-brand focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)] aria-[invalid=true]:border-sale";

export function CheckoutView({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  const hydrated = useHydrated();
  const items = useCart();
  const [state, action, pending] = useActionState<CheckoutState, FormData>(createOrder, {});
  // Controlled values so a rejected submit never wipes what the customer typed.
  const [values, setValues] = useState({ name: "", phone: "", city: "", address: "", comment: "" });
  const set = (key: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [key]: e.target.value }));

  if (!hydrated) return <div aria-hidden className="animate-shimmer h-96 rounded-2xl border border-line bg-white" />;

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-white px-6 py-14 text-center">
        <p className="text-xl font-semibold tracking-tight">{d.emptyCart}</p>
        <p className="mt-1 text-muted">{d.errEmpty}</p>
        <Link href={`/${lang}/catalog`} className="press mt-6 inline-flex h-12 items-center rounded-xl bg-brand px-7 font-medium text-white hover:bg-brand-dark">
          {d.toCatalog}
        </Link>
      </div>
    );
  }

  const errors = state.fieldErrors ?? {};
  const message =
    state.error === "unavailable" ? d.errUnavailable
    : state.error === "rate_limited" ? d.errRateLimited
    : state.error === "empty" ? d.errEmpty
    : state.error === "invalid" ? d.errInvalid
    : state.error === "failed" ? d.errFailed
    : null;
  const payload = JSON.stringify(items.map((i) => ({ id: i.id, size: i.size, qty: i.qty })));

  return (
    <div>
      <h1 className="display-lg mb-4">{d.checkoutTitle}</h1>
      <div className="grid items-start gap-4 lg:grid-cols-[1fr_400px]">
        <form action={action} className="space-y-4 rounded-2xl border border-line bg-white p-5 sm:p-6" noValidate>
          <input type="hidden" name="lang" value={lang} />
          <input type="hidden" name="items" value={payload} />
          {/* Honeypot: invisible to people, tempting to bots. */}
          <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
            <label>
              Website
              <input name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
            </label>
          </div>

          <h2 className="text-lg font-semibold tracking-tight">{d.yourData}</h2>
          <p className="-mt-2 text-sm text-muted">{d.noAccountHint}</p>

          {message && (
            <div role="alert" className="animate-fade-in rounded-xl border border-[#f2b8be] bg-[#fdf1f2] px-4 py-3 text-sm font-medium text-sale">
              {message}{" "}
              {state.error === "unavailable" && (
                <Link href={`/${lang}/cart`} className="font-semibold underline">
                  {d.goToCart}
                </Link>
              )}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">{d.name}</span>
              <input name="name" required autoComplete="name" value={values.name} onChange={set("name")} aria-invalid={!!errors.name} aria-describedby={errors.name ? "err-name" : undefined} maxLength={80} className={`${field} ${errors.name ? "border-sale" : "border-line"}`} />
              {errors.name && <span id="err-name" role="alert" className="mt-1 block text-sm font-medium text-sale">{d.errRequired}</span>}
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium">{d.phone}</span>
              <input name="phone" type="tel" inputMode="tel" required autoComplete="tel" placeholder="+7 700 123 45 67" value={values.phone} onChange={set("phone")} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? "err-phone" : undefined} maxLength={30} className={`${field} ${errors.phone ? "border-sale" : "border-line"}`} />
              {errors.phone && <span id="err-phone" role="alert" className="mt-1 block text-sm font-medium text-sale">{d.errPhone}</span>}
            </label>
          </div>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">{d.city} <span className="font-normal text-muted">({d.optional})</span></span>
            <input name="city" autoComplete="address-level2" value={values.city} onChange={set("city")} maxLength={80} className={`${field} border-line`} />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">{d.address}</span>
            <textarea name="address" required rows={2} autoComplete="street-address" value={values.address} onChange={set("address")} aria-invalid={!!errors.address} aria-describedby={errors.address ? "err-address" : undefined} maxLength={300} className={`${field} h-auto min-h-[88px] py-3 ${errors.address ? "border-sale" : "border-line"}`} />
            {errors.address && <span id="err-address" role="alert" className="mt-1 block text-sm font-medium text-sale">{d.errRequired}</span>}
          </label>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium">{d.comment} <span className="font-normal text-muted">({d.optional})</span></span>
            <textarea name="comment" rows={2} value={values.comment} onChange={set("comment")} maxLength={500} className={`${field} h-auto min-h-[76px] py-3 border-line`} />
          </label>

          <button type="submit" disabled={pending} className="press h-12 w-full rounded-xl bg-brand font-medium text-white hover:bg-brand-dark disabled:opacity-60">
            {pending ? d.placing : d.placeOrder}
          </button>
        </form>

        <aside className="space-y-3 rounded-2xl border border-line bg-white p-5 lg:sticky lg:top-[84px]">
          <h2 className="text-lg font-semibold tracking-tight">{d.orderSummary}</h2>
          <ul className="divide-y divide-line">
            {items.map((item) => {
              const bad = state.unavailableIds?.includes(item.id);
              return (
                <li key={`${item.id}-${item.size ?? ""}`} className="flex gap-3 py-3 first:pt-0">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg bg-page">
                    {item.image && <Image src={item.image} alt="" fill sizes="48px" unoptimized className="object-cover" />}
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="line-clamp-2 font-medium leading-snug">{item.title}</p>
                    {item.size && <p className="text-muted">{item.size}</p>}
                    <p className={`tabular ${bad ? "font-medium text-sale" : "text-muted"}`}>
                      {bad ? d.outOfStock : `${item.qty} × ${formatPrice(item.price)}`}
                    </p>
                  </div>
                  <p className="tabular shrink-0 text-sm font-semibold">{formatPrice(item.price * item.qty)}</p>
                </li>
              );
            })}
          </ul>
          <div className="flex items-baseline justify-between border-t border-line pt-3 text-xl font-semibold tracking-tight">
            <span>{d.total}</span>
            <span className="tabular">{formatPrice(cartTotal(items))}</span>
          </div>
          <p className="text-sm text-muted">{d.deliveryHint}</p>
        </aside>
      </div>
    </div>
  );
}
