"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@/generated/prisma/client";
import {
  checkPassword,
  clearLoginFailures,
  createSession,
  destroySession,
  isLoginBlocked,
  recordLoginFailure,
  requireAdmin,
} from "@/lib/auth";
import { db } from "@/lib/db";
import { buildSearchText } from "@/lib/search-text";
import { SETTING_KEYS, cleanPhone, cleanWhatsapp } from "@/lib/settings";
import { slugify } from "@/lib/slug";
import { deleteImage } from "@/lib/storage";
import { IMAGE_KEY_PATTERN } from "@/lib/storage-keys";
import { categorySchema, isOrderStatus, productSchema } from "@/lib/validation";

export type FormState = { error?: string; fieldErrors?: Record<string, string>; saved?: boolean };

// ---------- auth ----------

export async function login(_prev: FormState, formData: FormData): Promise<FormState> {
  if (await isLoginBlocked()) {
    return { error: "Слишком много попыток. Попробуйте через 15 минут." };
  }
  const password = String(formData.get("password") ?? "");
  if (!checkPassword(password)) {
    await recordLoginFailure();
    return { error: "Неверный пароль" };
  }
  await clearLoginFailures();
  await createSession();
  redirect("/aikerrim");
}

export async function logout(): Promise<void> {
  await destroySession();
  redirect("/aikerrim/login");
}

// ---------- products ----------

function parseJsonField(formData: FormData, name: string): unknown {
  const raw = String(formData.get(name) ?? "[]");
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function zodFieldErrors(issues: { path: PropertyKey[]; message: string }[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message;
  }
  return out;
}

/** Order items keep a snapshot of the product photo, so files an order still references are kept. */
async function deleteUnusedImages(keys: string[]): Promise<void> {
  if (keys.length === 0) return;
  const referenced = new Set(
    (await db.orderItem.findMany({ where: { imageKey: { in: keys } }, select: { imageKey: true } })).map((i) => i.imageKey),
  );
  await Promise.all(keys.filter((key) => !referenced.has(key)).map(deleteImage));
}

async function uniqueSlug(base: string): Promise<string> {
  const root = base || "product";
  let candidate = root;
  for (let attempt = 0; attempt < 20; attempt++) {
    const clash = await db.product.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!clash) return candidate;
    candidate = `${root}-${Math.random().toString(36).slice(2, 6)}`;
  }
  throw new Error("Could not allocate a unique slug");
}

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();

  const sizesRaw = String(formData.get("sizes") ?? "");
  const attributes = parseJsonField(formData, "attributes");
  const images = parseJsonField(formData, "images");
  if (!Array.isArray(attributes) || !Array.isArray(images)) {
    return { error: "Некорректные данные формы. Обновите страницу и попробуйте снова." };
  }

  const parsed = productSchema.safeParse({
    titleRu: formData.get("titleRu") ?? "",
    titleKk: formData.get("titleKk") ?? "",
    descriptionRu: formData.get("descriptionRu") ?? "",
    descriptionKk: formData.get("descriptionKk") ?? "",
    price: formData.get("price") ?? "",
    oldPrice: formData.get("oldPrice") ?? "",
    stock: formData.get("stock") ?? 0,
    categoryId: formData.get("categoryId") ?? "",
    badge: formData.get("badge") ?? "",
    material: formData.get("material") ?? "",
    materialKk: formData.get("materialKk") ?? "",
    color: formData.get("color") ?? "",
    colorKk: formData.get("colorKk") ?? "",
    density: formData.get("density") ?? "",
    weight: formData.get("weight") ?? "",
    published: formData.get("published") === "1",
    sizes: sizesRaw.split(/[,\n]/).map((s) => s.trim()).filter(Boolean),
    attributes: attributes.filter(
      (a: { nameRu?: string; valueRu?: string }) => (a?.nameRu ?? "").trim() || (a?.valueRu ?? "").trim(),
    ),
    images,
  });
  if (!parsed.success) {
    return { error: "Проверьте поля формы", fieldErrors: zodFieldErrors(parsed.error.issues) };
  }
  const input = parsed.data;

  const category = await db.category.findUnique({ where: { id: input.categoryId } });
  if (!category) return { fieldErrors: { categoryId: "Категория не найдена" }, error: "Проверьте поля формы" };

  const idRaw = formData.get("id");
  const id = idRaw ? Number.parseInt(String(idRaw), 10) : null;

  const searchText = buildSearchText({
    titleRu: input.titleRu,
    titleKk: input.titleKk,
    descriptionRu: input.descriptionRu,
    descriptionKk: input.descriptionKk,
    material: input.material,
    materialKk: input.materialKk,
    color: input.color,
    colorKk: input.colorKk,
    categoryNames: [category.nameRu, category.nameKk],
    attributeValues: input.attributes.flatMap((a) => [a.nameRu, a.nameKk, a.valueRu, a.valueKk]),
  });

  const data = {
    titleRu: input.titleRu,
    titleKk: input.titleKk,
    descriptionRu: input.descriptionRu,
    descriptionKk: input.descriptionKk,
    price: input.price,
    oldPrice: input.oldPrice,
    stock: input.stock,
    sizes: JSON.stringify(input.sizes),
    attributes: JSON.stringify(input.attributes),
    searchText,
    badge: input.badge,
    material: input.material,
    materialKk: input.materialKk,
    color: input.color,
    colorKk: input.colorKk,
    density: input.density,
    weight: input.weight,
    discountPercent: input.oldPrice ? Math.round(((input.oldPrice - input.price) / input.oldPrice) * 100) : 0,
    published: input.published,
    categoryId: input.categoryId,
  };
  const imageRows = input.images.map((key, position) => ({ key, position }));

  try {
    if (id !== null) {
      const existing = await db.product.findUnique({ where: { id }, include: { images: true } });
      if (!existing) return { error: "Товар не найден" };
      await db.product.update({
        where: { id },
        data: { ...data, images: { deleteMany: {}, create: imageRows } },
      });
      const removed = existing.images.map((i) => i.key).filter((key) => !input.images.includes(key));
      await deleteUnusedImages(removed);
    } else {
      const slug = await uniqueSlug(slugify(input.titleRu));
      await db.product.create({ data: { ...data, slug, images: { create: imageRows } } });
    }
  } catch (error) {
    console.error("[admin] saveProduct failed", error);
    return { error: "Не удалось сохранить товар. Подробности в логах сервера." };
  }

  updateTag("products");
  redirect("/aikerrim/products");
}

export async function deleteProduct(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number.parseInt(String(formData.get("id") ?? ""), 10);
  if (!Number.isSafeInteger(id)) return;
  const product = await db.product.findUnique({ where: { id }, include: { images: true } });
  if (!product) return;
  await db.product.delete({ where: { id } });
  await deleteUnusedImages(product.images.map((i) => i.key));
  updateTag("products");
  redirect("/aikerrim/products");
}

export async function togglePublished(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number.parseInt(String(formData.get("id") ?? ""), 10);
  if (!Number.isSafeInteger(id)) return;
  const product = await db.product.findUnique({
    where: { id },
    select: { published: true, _count: { select: { images: true } } },
  });
  if (!product) return;
  if (!product.published && product._count.images === 0) {
    redirect("/aikerrim/products?error=no-images");
  }
  await db.product.update({ where: { id }, data: { published: !product.published } });
  updateTag("products");
  redirect("/aikerrim/products");
}

// ---------- categories (errors are reported via fixed codes in the query string) ----------

function parseCategory(formData: FormData) {
  return categorySchema.safeParse({
    nameRu: formData.get("nameRu") ?? "",
    nameKk: formData.get("nameKk") ?? "",
    sortOrder: formData.get("sortOrder") || 0,
    icon: formData.get("icon") ?? "",
  });
}

export async function createCategory(formData: FormData): Promise<void> {
  await requireAdmin();
  const parsed = parseCategory(formData);
  if (!parsed.success) redirect("/aikerrim/categories?error=invalid");
  const base = slugify(parsed.data.nameRu) || "category";
  let slug = base;
  for (let i = 0; i < 20 && (await db.category.findUnique({ where: { slug } })); i++) {
    slug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  }
  await db.category.create({ data: { ...parsed.data, slug } });
  updateTag("categories");
  updateTag("products");
  redirect("/aikerrim/categories");
}

export async function updateCategory(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number.parseInt(String(formData.get("id") ?? ""), 10);
  const parsed = parseCategory(formData);
  if (!Number.isSafeInteger(id) || !parsed.success) redirect("/aikerrim/categories?error=invalid");
  try {
    await db.category.update({ where: { id }, data: parsed.data });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      redirect("/aikerrim/categories?error=missing");
    }
    throw error;
  }
  updateTag("categories");
  updateTag("products");
  redirect("/aikerrim/categories");
}

export async function deleteCategory(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number.parseInt(String(formData.get("id") ?? ""), 10);
  if (!Number.isSafeInteger(id)) redirect("/aikerrim/categories?error=invalid");
  if ((await db.product.count({ where: { categoryId: id } })) > 0) {
    redirect("/aikerrim/categories?error=in-use");
  }
  await db.category.deleteMany({ where: { id } });
  updateTag("categories");
  redirect("/aikerrim/categories");
}

const DEFAULT_CATEGORIES = [
  { slug: "korpe", nameRu: "Корпе", nameKk: "Көрпе", icon: "korpe" },
  { slug: "odeyala", nameRu: "Одеяла", nameKk: "Көрпелер", icon: "blankets" },
  { slug: "podushki", nameRu: "Подушки", nameKk: "Жастықтар", icon: "pillows" },
  { slug: "postelnoe-belyo", nameRu: "Постельное бельё", nameKk: "Төсек жаймалары", icon: "bedding" },
  { slug: "pokryvala", nameRu: "Покрывала", nameKk: "Төсек жапқыштары", icon: "bedspreads" },
  { slug: "pledy", nameRu: "Пледы", nameKk: "Пледтер", icon: "plaids" },
  { slug: "matrasy", nameRu: "Матрасы", nameKk: "Матрастар", icon: "mattresses" },
  { slug: "tekstil-optom", nameRu: "Текстиль оптом", nameKk: "Көтерме тоқыма", icon: "wholesale" },
];

/** One-click starter set; categories that already exist (by slug) are left untouched. */
export async function createDefaultCategories(): Promise<void> {
  await requireAdmin();
  const existing = new Set((await db.category.findMany({ select: { slug: true } })).map((c) => c.slug));
  let order = (await db.category.count()) + 1;
  for (const c of DEFAULT_CATEGORIES) {
    if (existing.has(c.slug)) continue;
    await db.category.create({ data: { ...c, sortOrder: order++ } });
  }
  updateTag("categories");
  redirect("/aikerrim/categories");
}

// ---------- orders ----------

export async function updateOrderStatus(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number.parseInt(String(formData.get("id") ?? ""), 10);
  const status = String(formData.get("status") ?? "");
  if (!Number.isSafeInteger(id) || !isOrderStatus(status)) redirect("/aikerrim/orders");

  const order = await db.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) redirect("/aikerrim/orders");
  if (order.status === status) redirect(`/aikerrim/orders/${id}`);
  // Cancelled is final: stock was returned once and must not be returned (or re-taken) again.
  if (order.status === "CANCELLED") redirect(`/aikerrim/orders/${id}?error=cancelled`);

  await db.$transaction(async (tx) => {
    await tx.order.update({ where: { id }, data: { status } });
    if (status === "CANCELLED") {
      for (const item of order.items) {
        if (item.productId !== null) {
          await tx.product.updateMany({ where: { id: item.productId }, data: { stock: { increment: item.qty } } });
        }
      }
    }
  });
  if (status === "CANCELLED") updateTag("products");
  redirect(`/aikerrim/orders/${id}`);
}

// ---------- banners ----------

export async function addBanners(keys: string[]): Promise<{ error?: string }> {
  await requireAdmin();
  const valid = keys.filter((k) => IMAGE_KEY_PATTERN.test(k)).slice(0, 10);
  if (valid.length === 0) return { error: "Нет загруженных изображений" };
  const last = await db.banner.aggregate({ _max: { position: true } });
  let position = (last._max.position ?? -1) + 1;
  await db.banner.createMany({ data: valid.map((imageKey) => ({ imageKey, position: position++ })) });
  updateTag("banners");
  return {};
}

export async function toggleBanner(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number.parseInt(String(formData.get("id") ?? ""), 10);
  if (!Number.isSafeInteger(id)) return;
  const banner = await db.banner.findUnique({ where: { id } });
  if (!banner) return;
  await db.banner.update({ where: { id }, data: { active: !banner.active } });
  updateTag("banners");
  redirect("/aikerrim/settings");
}

export async function moveBanner(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number.parseInt(String(formData.get("id") ?? ""), 10);
  const dir = formData.get("dir") === "up" ? -1 : 1;
  const all = await db.banner.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
  const from = all.findIndex((b) => b.id === id);
  const to = from + dir;
  if (from < 0 || to < 0 || to >= all.length) redirect("/aikerrim/settings");
  const reordered = [...all];
  [reordered[from], reordered[to]] = [reordered[to], reordered[from]];
  await db.$transaction(reordered.map((b, position) => db.banner.update({ where: { id: b.id }, data: { position } })));
  updateTag("banners");
  redirect("/aikerrim/settings");
}

export async function deleteBanner(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = Number.parseInt(String(formData.get("id") ?? ""), 10);
  if (!Number.isSafeInteger(id)) return;
  const banner = await db.banner.findUnique({ where: { id } });
  if (!banner) return;
  await db.banner.delete({ where: { id } });
  await deleteImage(banner.imageKey);
  updateTag("banners");
  redirect("/aikerrim/settings");
}

// ---------- maintenance ----------

/** Rebuild every product's search text (needed once after the search fields changed). */
export async function reindexSearch(): Promise<void> {
  await requireAdmin();
  const products = await db.product.findMany({ include: { category: true } });
  for (const p of products) {
    let attrs: { nameRu?: string; nameKk?: string; valueRu?: string; valueKk?: string }[] = [];
    try {
      const v: unknown = JSON.parse(p.attributes);
      if (Array.isArray(v)) attrs = v;
    } catch {
      console.error("[admin] reindex: corrupt attributes JSON for product", p.id);
    }
    await db.product.update({
      where: { id: p.id },
      data: {
        searchText: buildSearchText({
          ...p,
          categoryNames: [p.category.nameRu, p.category.nameKk],
          attributeValues: attrs.flatMap((a) => [a.nameRu ?? "", a.nameKk ?? "", a.valueRu ?? "", a.valueKk ?? ""]),
        }),
        discountPercent: p.oldPrice && p.oldPrice > p.price ? Math.round(((p.oldPrice - p.price) / p.oldPrice) * 100) : 0,
      },
    });
  }
  updateTag("products");
  redirect(`/aikerrim/settings?reindexed=${products.length}`);
}

// ---------- contacts ----------

export async function saveContacts(_prev: FormState, formData: FormData): Promise<FormState> {
  await requireAdmin();
  const whatsapp = cleanWhatsapp(String(formData.get("whatsapp") ?? ""));
  const phone = cleanPhone(String(formData.get("phone") ?? ""));
  const fieldErrors: Record<string, string> = {};
  if (whatsapp && !/^\d{10,15}$/.test(whatsapp)) fieldErrors.whatsapp = "Номер в международном формате, 10–15 цифр, например 77001234567";
  if (phone && !/^\+?\d{7,15}$/.test(phone)) fieldErrors.phone = "Телефон: 7–15 цифр, например +77001234567";
  if (Object.keys(fieldErrors).length > 0) return { error: "Проверьте номера", fieldErrors };

  await db.$transaction([
    db.siteSetting.upsert({ where: { key: SETTING_KEYS.whatsapp }, create: { key: SETTING_KEYS.whatsapp, value: whatsapp }, update: { value: whatsapp } }),
    db.siteSetting.upsert({ where: { key: SETTING_KEYS.phone }, create: { key: SETTING_KEYS.phone, value: phone }, update: { value: phone } }),
  ]);
  updateTag("settings");
  return { saved: true };
}
