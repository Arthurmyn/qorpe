"use server";

import { randomBytes } from "node:crypto";
import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { db } from "@/lib/db";
import { normalizePhone, orderSchema } from "@/lib/validation";

export type CheckoutState = {
  /** Machine-readable problem; the UI maps it to a translated message. */
  error?: "invalid" | "empty" | "unavailable" | "rate_limited" | "failed";
  fieldErrors?: Partial<Record<"name" | "phone" | "address", true>>;
  /** Cart lines that can no longer be fulfilled as requested (stock changed / unpublished). */
  unavailableIds?: number[];
};

// Per-process throttle: stops a script from flooding the orders table from one address.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_ORDERS_PER_WINDOW = 5;
const recent = new Map<string, number[]>();

async function throttled(): Promise<boolean> {
  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  const now = Date.now();
  if (recent.size > 5000) {
    for (const [k, v] of recent) if (v.every((t) => now - t >= WINDOW_MS)) recent.delete(k);
    if (recent.size > 5000) recent.clear();
  }
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_ORDERS_PER_WINDOW) {
    recent.set(ip, hits);
    return true;
  }
  recent.set(ip, [...hits, now]);
  return false;
}

export async function createOrder(_prev: CheckoutState, formData: FormData): Promise<CheckoutState> {
  // Honeypot: real people never see or fill this field.
  if (String(formData.get("website") ?? "") !== "") return { error: "failed" };

  const langRaw = String(formData.get("lang") ?? "ru");
  const lang = isLocale(langRaw) ? langRaw : "ru";

  let items: unknown;
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {
    return { error: "invalid" };
  }

  const parsed = orderSchema.safeParse({
    name: formData.get("name") ?? "",
    phone: formData.get("phone") ?? "",
    city: formData.get("city") ?? "",
    address: formData.get("address") ?? "",
    comment: formData.get("comment") ?? "",
    items,
  });
  const phone = normalizePhone(String(formData.get("phone") ?? ""));
  if (!parsed.success || !phone) {
    const fieldErrors: CheckoutState["fieldErrors"] = {};
    if (!phone) fieldErrors.phone = true;
    for (const issue of parsed.success ? [] : parsed.error.issues) {
      const key = issue.path[0];
      if (key === "name" || key === "address") fieldErrors[key] = true;
      if (key === "items") return { error: "empty" };
    }
    return { error: "invalid", fieldErrors };
  }
  const input = parsed.data;

  if (await throttled()) return { error: "rate_limited" };

  // Merge duplicate lines, then price everything from the database, never from the browser.
  const lines = new Map<string, { id: number; size: string | null; qty: number }>();
  for (const it of input.items) {
    const key = `${it.id}|${it.size ?? ""}`;
    const existing = lines.get(key);
    lines.set(key, existing ? { ...existing, qty: Math.min(99, existing.qty + it.qty) } : it);
  }

  const products = await db.product.findMany({
    where: { id: { in: [...new Set(input.items.map((i) => i.id))] }, published: true },
    include: { images: { orderBy: { position: "asc" }, take: 1 } },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  const unavailableIds: number[] = [];
  const priced = [...lines.values()].flatMap((line) => {
    const product = byId.get(line.id);
    const sizes: string[] = product ? safeSizes(product.sizes) : [];
    const sizeOk = sizes.length === 0 ? line.size === null || line.size === "" : line.size !== null && sizes.includes(line.size);
    if (!product || !sizeOk) {
      unavailableIds.push(line.id);
      return [];
    }
    return [{ product, size: line.size || null, qty: line.qty }];
  });
  // Stock is shared by all sizes of a product: compare against the total requested.
  const requested = new Map<number, number>();
  for (const l of priced) requested.set(l.product.id, (requested.get(l.product.id) ?? 0) + l.qty);
  for (const [id, qty] of requested) {
    if ((byId.get(id)?.stock ?? 0) < qty) unavailableIds.push(id);
  }
  if (unavailableIds.length > 0) return { error: "unavailable", unavailableIds: [...new Set(unavailableIds)] };

  const total = priced.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  const token = randomBytes(9).toString("base64url");

  try {
    await db.$transaction(async (tx) => {
      // Guarded decrement: fails (count 0) if someone else bought the last items meanwhile.
      for (const [id, qty] of requested) {
        const res = await tx.product.updateMany({ where: { id, stock: { gte: qty } }, data: { stock: { decrement: qty } } });
        if (res.count !== 1) throw new StockError(id);
      }
      await tx.order.create({
        data: {
          token,
          name: input.name,
          phone,
          city: input.city,
          address: input.address,
          comment: input.comment,
          total,
          lang,
          items: {
            create: priced.map((l) => ({
              productId: l.product.id,
              title: l.product.titleRu,
              size: l.size,
              price: l.product.price,
              qty: l.qty,
              imageKey: l.product.images[0]?.key ?? null,
            })),
          },
        },
      });
    });
  } catch (error) {
    if (error instanceof StockError) return { error: "unavailable", unavailableIds: [error.productId] };
    console.error("[checkout] createOrder failed", error);
    return { error: "failed" };
  }

  updateTag("products"); // stock changed
  redirect(`/${lang}/order/${token}`);
}

class StockError extends Error {
  constructor(public productId: number) {
    super(`Insufficient stock for product ${productId}`);
  }
}

function safeSizes(raw: string): string[] {
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}
