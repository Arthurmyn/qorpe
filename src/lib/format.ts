const nf = new Intl.NumberFormat("ru-RU");

/** 1693 -> "1 693 ₸" (non-breaking spaces). */
export function formatPrice(value: number): string {
  return `${nf.format(value).replace(/\s/g, " ")} ₸`;
}

export function discountPercent(price: number, oldPrice: number | null): number | null {
  if (!oldPrice || oldPrice <= price) return null;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}
