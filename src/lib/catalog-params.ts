// Pure helpers shared by server pages and the client filter UI (no server-only imports).

export const SORTS = ["new", "price_asc", "price_desc", "discount"] as const;
export type Sort = (typeof SORTS)[number];

export type CatalogFilters = {
  category?: string;
  q?: string;
  min?: number;
  max?: number;
  materials: string[];
  colors: string[];
  sizes: string[];
  discount: boolean;
  inStock: boolean;
  sort: Sort;
  page: number;
};

type RawParams = Record<string, string | string[] | undefined>;

const all = (v: string | string[] | undefined): string[] =>
  (Array.isArray(v) ? v : v === undefined ? [] : [v]).map((s) => s.trim()).filter(Boolean);
const one = (v: string | string[] | undefined): string | undefined => all(v)[0];

function intParam(v: string | undefined, max = 100_000_000): number | undefined {
  if (v === undefined) return undefined;
  const n = Number.parseInt(v, 10);
  return Number.isSafeInteger(n) && n >= 0 && n <= max ? n : undefined;
}

/** Untrusted query string -> validated filters. Unknown/invalid values are dropped, never thrown. */
export function parseFilters(sp: RawParams): CatalogFilters {
  const sort = one(sp.sort);
  return {
    category: one(sp.category)?.slice(0, 80),
    q: one(sp.q)?.slice(0, 100),
    min: intParam(one(sp.min)),
    max: intParam(one(sp.max)),
    materials: all(sp.material).slice(0, 10).map((s) => s.slice(0, 60)),
    colors: all(sp.color).slice(0, 10).map((s) => s.slice(0, 60)),
    sizes: all(sp.size).slice(0, 10).map((s) => s.slice(0, 40)),
    discount: one(sp.discount) === "1",
    inStock: one(sp.stock) === "1",
    sort: (SORTS as readonly string[]).includes(sort ?? "") ? (sort as Sort) : "new",
    page: Math.min(1000, Math.max(1, intParam(one(sp.page), 1000) ?? 1)),
  };
}

/** Filters -> query string (omits defaults). `overrides` lets the UI toggle one value. */
export function filtersToQuery(f: Partial<CatalogFilters>): string {
  const p = new URLSearchParams();
  if (f.category) p.set("category", f.category);
  if (f.q) p.set("q", f.q);
  if (f.min !== undefined) p.set("min", String(f.min));
  if (f.max !== undefined) p.set("max", String(f.max));
  f.materials?.forEach((v) => p.append("material", v));
  f.colors?.forEach((v) => p.append("color", v));
  f.sizes?.forEach((v) => p.append("size", v));
  if (f.discount) p.set("discount", "1");
  if (f.inStock) p.set("stock", "1");
  if (f.sort && f.sort !== "new") p.set("sort", f.sort);
  if (f.page && f.page > 1) p.set("page", String(f.page));
  const qs = p.toString();
  return qs ? `?${qs}` : "";
}

export function activeFilterCount(f: CatalogFilters): number {
  return (
    (f.category ? 1 : 0) +
    (f.min !== undefined || f.max !== undefined ? 1 : 0) +
    f.materials.length +
    f.colors.length +
    f.sizes.length +
    (f.discount ? 1 : 0) +
    (f.inStock ? 1 : 0)
  );
}
