import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";
import { pick, type Locale } from "@/i18n/config";
import { imageUrl } from "@/lib/storage";
import { normalizeSearch } from "@/lib/slug";
import { discountPercent } from "@/lib/format";
import type { CatalogFilters } from "@/lib/catalog-params";

/**
 * Storefront read layer. Everything here is cached with the "products"/"categories" tags;
 * admin mutations expire those tags with updateTag().
 */

export const PAGE_SIZE = 20;

export type ProductCardData = {
  id: number;
  slug: string;
  title: string;
  price: number;
  oldPrice: number | null;
  discount: number | null;
  badge: string | null;
  image: string | null;
  inStock: boolean;
};

export type ProductDetails = ProductCardData & {
  description: string;
  images: string[];
  sizes: string[];
  /** Fixed specs (material, colour, density, weight) followed by custom characteristics. */
  specs: { name: string; value: string }[];
  stock: number;
  category: { slug: string; name: string };
};

export type CategoryData = { id: number; slug: string; name: string; icon: string };

type CardRow = {
  id: number;
  slug: string;
  titleRu: string;
  titleKk: string;
  price: number;
  oldPrice: number | null;
  badge: string | null;
  stock: number;
  images: { key: string }[];
};

const CARD_SELECT = {
  id: true,
  slug: true,
  titleRu: true,
  titleKk: true,
  price: true,
  oldPrice: true,
  badge: true,
  stock: true,
  images: { select: { key: true }, orderBy: { position: "asc" as const }, take: 1 },
};

function toCard(row: CardRow, lang: Locale): ProductCardData {
  return {
    id: row.id,
    slug: row.slug,
    title: pick(lang, row.titleRu, row.titleKk),
    price: row.price,
    oldPrice: row.oldPrice,
    discount: discountPercent(row.price, row.oldPrice),
    badge: row.badge,
    image: row.images[0] ? imageUrl(row.images[0].key) : null,
    inStock: row.stock > 0,
  };
}

export async function getCategories(lang: Locale): Promise<CategoryData[]> {
  "use cache";
  cacheTag("categories");
  cacheLife("hours");
  const rows = await db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return rows.map((c) => ({ id: c.id, slug: c.slug, name: pick(lang, c.nameRu, c.nameKk), icon: c.icon }));
}

export type CatalogQuery = CatalogFilters & { lang: Locale };

function catalogWhere(f: CatalogFilters) {
  const terms = normalizeSearch(f.q ?? "").split(" ").filter(Boolean).slice(0, 6);
  const priceRange =
    f.min !== undefined || f.max !== undefined
      ? { price: { ...(f.min !== undefined ? { gte: f.min } : {}), ...(f.max !== undefined ? { lte: f.max } : {}) } }
      : {};
  return {
    published: true,
    ...(f.category ? { category: { slug: f.category } } : {}),
    ...priceRange,
    ...(f.materials.length ? { material: { in: f.materials } } : {}),
    ...(f.colors.length ? { color: { in: f.colors } } : {}),
    // sizes are stored as a JSON string array, so match the quoted element.
    ...(f.sizes.length ? { OR: f.sizes.map((size) => ({ sizes: { contains: JSON.stringify(size) } })) } : {}),
    ...(f.discount ? { discountPercent: { gte: 10 } } : {}),
    ...(f.inStock ? { stock: { gt: 0 } } : {}),
    ...(terms.length ? { AND: terms.map((t) => ({ searchText: { contains: t } })) } : {}),
  };
}

const ORDER_BY = {
  new: [{ createdAt: "desc" as const }, { id: "desc" as const }],
  price_asc: [{ price: "asc" as const }, { id: "desc" as const }],
  price_desc: [{ price: "desc" as const }, { id: "desc" as const }],
  discount: [{ discountPercent: "desc" as const }, { createdAt: "desc" as const }],
};

export async function getCatalog({ lang, ...filters }: CatalogQuery) {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  const where = catalogWhere(filters);
  const [rows, total] = await Promise.all([
    db.product.findMany({
      where,
      select: CARD_SELECT,
      orderBy: ORDER_BY[filters.sort],
      skip: (filters.page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    db.product.count({ where }),
  ]);

  return {
    products: rows.map((r) => toCard(r, lang)),
    total,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export type Facets = {
  categories: { slug: string; name: string; icon: string; count: number }[];
  materials: { value: string; label: string; count: number }[];
  colors: { value: string; label: string; count: number }[];
  sizes: { value: string; count: number }[];
  price: { min: number; max: number } | null;
};

/** Filter options built from published products only (what a customer can actually pick). */
export async function getFacets(lang: Locale): Promise<Facets> {
  "use cache";
  cacheTag("products", "categories");
  cacheLife("hours");

  const [categories, products] = await Promise.all([
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    db.product.findMany({
      where: { published: true },
      select: { categoryId: true, price: true, material: true, materialKk: true, color: true, colorKk: true, sizes: true },
    }),
  ]);

  const counts = new Map<number, number>();
  const materials = new Map<string, { label: string; count: number }>();
  const colors = new Map<string, { label: string; count: number }>();
  const sizes = new Map<string, number>();
  let min = Infinity;
  let max = 0;

  for (const p of products) {
    counts.set(p.categoryId, (counts.get(p.categoryId) ?? 0) + 1);
    min = Math.min(min, p.price);
    max = Math.max(max, p.price);
    if (p.material) {
      const e = materials.get(p.material) ?? { label: pick(lang, p.material, p.materialKk), count: 0 };
      materials.set(p.material, { ...e, count: e.count + 1 });
    }
    if (p.color) {
      const e = colors.get(p.color) ?? { label: pick(lang, p.color, p.colorKk), count: 0 };
      colors.set(p.color, { ...e, count: e.count + 1 });
    }
    for (const size of parseJson<string[]>(p.sizes, [])) sizes.set(size, (sizes.get(size) ?? 0) + 1);
  }

  const toList = (m: Map<string, { label: string; count: number }>) =>
    [...m].map(([value, e]) => ({ value, ...e })).sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, lang));

  return {
    categories: categories
      .map((c) => ({ slug: c.slug, name: pick(lang, c.nameRu, c.nameKk), icon: c.icon, count: counts.get(c.id) ?? 0 }))
      .filter((c) => c.count > 0),
    materials: toList(materials),
    colors: toList(colors),
    sizes: [...sizes].map(([value, count]) => ({ value, count })).sort((a, b) => a.value.localeCompare(b.value, "ru", { numeric: true })),
    price: products.length ? { min, max } : null,
  };
}

/** Other published products from the same category, newest first. */
export async function getRelated(lang: Locale, categorySlug: string, excludeId: number, limit = 6): Promise<ProductCardData[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  const rows = await db.product.findMany({
    where: { published: true, category: { slug: categorySlug }, id: { not: excludeId } },
    select: CARD_SELECT,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit,
  });
  return rows.map((r) => toCard(r, lang));
}

export async function getRecommended(lang: Locale, limit = 4): Promise<ProductCardData[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");
  const rows = await db.product.findMany({
    where: { published: true },
    select: CARD_SELECT,
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: limit,
  });
  return rows.map((r) => toCard(r, lang));
}

/** Fresh data for favourites/cart (ids come from the browser's localStorage). */
export async function getProductsByIds(lang: Locale, ids: number[]): Promise<ProductCardData[]> {
  if (ids.length === 0) return [];
  const rows = await db.product.findMany({
    where: { published: true, id: { in: ids } },
    select: CARD_SELECT,
  });
  return rows.map((r) => toCard(r, lang));
}

function parseJson<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    console.error("[products] corrupt JSON column", raw.slice(0, 80));
    return fallback;
  }
}

export async function getProduct(lang: Locale, slug: string): Promise<ProductDetails | null> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  const row = await db.product.findFirst({
    where: { slug, published: true },
    include: { images: { orderBy: { position: "asc" } }, category: true },
  });
  if (!row) return null;

  const custom = parseJson<{ nameRu: string; nameKk: string; valueRu: string; valueKk: string }[]>(row.attributes, []);
  const fixed = [
    { name: "Материал", value: pick(lang, row.material, row.materialKk) },
    { name: lang === "kk" ? "Түсі" : "Цвет", value: pick(lang, row.color, row.colorKk) },
    { name: lang === "kk" ? "Тығыздығы" : "Плотность", value: row.density },
    { name: lang === "kk" ? "Салмағы" : "Вес", value: row.weight },
  ].filter((spec) => spec.value.trim());

  return {
    ...toCard({ ...row, images: row.images.slice(0, 1) }, lang),
    description: pick(lang, row.descriptionRu, row.descriptionKk),
    images: row.images.map((i) => imageUrl(i.key)),
    sizes: parseJson<string[]>(row.sizes, []),
    specs: [
      ...fixed,
      ...custom.map((a) => ({ name: pick(lang, a.nameRu, a.nameKk), value: pick(lang, a.valueRu, a.valueKk) })),
    ],
    stock: row.stock,
    category: { slug: row.category.slug, name: pick(lang, row.category.nameRu, row.category.nameKk) },
  };
}

export async function getBanners(): Promise<string[]> {
  "use cache";
  cacheTag("banners");
  cacheLife("hours");
  const rows = await db.banner.findMany({ where: { active: true }, orderBy: [{ position: "asc" }, { id: "asc" }] });
  return rows.map((b) => imageUrl(b.imageKey));
}

/** Slugs for sitemap.xml: every category and every published product that has a photo. */
export async function getSitemapData(): Promise<{ categories: string[]; products: { slug: string; updatedAt: Date }[] }> {
  "use cache";
  cacheTag("products", "categories");
  cacheLife("hours");
  const [categories, products] = await Promise.all([
    db.category.findMany({ select: { slug: true }, orderBy: [{ sortOrder: "asc" }, { id: "asc" }] }),
    db.product.findMany({
      where: { published: true, images: { some: {} } },
      select: { slug: true, updatedAt: true },
      orderBy: { updatedAt: "desc" },
    }),
  ]);
  return { categories: categories.map((c) => c.slug), products };
}
