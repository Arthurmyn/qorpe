import { formatPrice } from "@/lib/format";
import type { CartItem } from "./cart";
import type { Dictionary } from "@/i18n/dictionaries";

/** Digits only, international format without "+", e.g. 77001234567. */
export function whatsappNumber(): string | null {
  const raw = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.replace(/\D/g, "");
  return raw ? raw : null;
}

export function phoneNumber(): string | null {
  const raw = process.env.NEXT_PUBLIC_PHONE_NUMBER?.replace(/[^\d+]/g, "");
  return raw ? raw : null;
}

export function whatsappLink(text: string): string | null {
  const number = whatsappNumber();
  if (!number) return null;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export function buildOrderMessage(items: CartItem[], lang: string, origin: string, d: Dictionary): string {
  const lines = items.map((item, index) => {
    const size = item.size ? ` (${item.size})` : "";
    const sum = formatPrice(item.price * item.qty);
    return `${index + 1}. ${item.title}${size}: ${item.qty} × ${formatPrice(item.price)} = ${sum}\n${origin}/${lang}/p/${item.slug}`;
  });
  const total = items.reduce((n, i) => n + i.price * i.qty, 0);
  return [d.orderGreeting, "", ...lines, "", `${d.orderTotal}: ${formatPrice(total)}`].join("\n");
}
