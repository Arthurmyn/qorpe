"use client";

import { createLocalStore } from "./local-store";

export type CartItem = {
  id: number;
  slug: string;
  title: string;
  price: number;
  image: string | null;
  size: string | null;
  qty: number;
};

const MAX_QTY = 99;

function isCart(value: unknown): value is CartItem[] {
  return (
    Array.isArray(value) &&
    value.every(
      (i) =>
        i &&
        typeof i === "object" &&
        Number.isInteger((i as CartItem).id) &&
        typeof (i as CartItem).slug === "string" &&
        typeof (i as CartItem).title === "string" &&
        Number.isFinite((i as CartItem).price) &&
        Number.isInteger((i as CartItem).qty),
    )
  );
}

const store = createLocalStore<CartItem[]>("qorpe:cart", [], isCart);

export const useCart = store.useStore;

const same = (a: CartItem, id: number, size: string | null) => a.id === id && a.size === size;

export function addToCart(item: Omit<CartItem, "qty">, qty = 1) {
  const items = store.read();
  const existing = items.find((i) => same(i, item.id, item.size));
  store.write(
    existing
      ? items.map((i) => (i === existing ? { ...i, qty: Math.min(MAX_QTY, i.qty + qty) } : i))
      : [...items, { ...item, qty }],
  );
}

export function setCartQty(id: number, size: string | null, qty: number) {
  const next = Math.min(MAX_QTY, Math.max(0, Math.floor(qty)));
  const items = store.read();
  store.write(
    next === 0
      ? items.filter((i) => !same(i, id, size))
      : items.map((i) => (same(i, id, size) ? { ...i, qty: next } : i)),
  );
}

export function removeFromCart(id: number, size: string | null) {
  setCartQty(id, size, 0);
}

/** Refresh titles/prices from the server and drop products that are no longer published. */
export function syncCart(fresh: { id: number; title: string; price: number; image: string | null; slug: string }[]) {
  const items = store.read();
  if (items.length === 0) return;
  const byId = new Map(fresh.map((p) => [p.id, p]));
  const next = items
    .filter((i) => byId.has(i.id))
    .map((i) => {
      const p = byId.get(i.id)!;
      return { ...i, title: p.title, price: p.price, image: p.image, slug: p.slug };
    });
  if (JSON.stringify(next) !== JSON.stringify(items)) store.write(next);
}

export const cartCount = (items: CartItem[]) => items.reduce((n, i) => n + i.qty, 0);
export const cartTotal = (items: CartItem[]) => items.reduce((n, i) => n + i.qty * i.price, 0);

export function clearCart() {
  store.write([]);
}
