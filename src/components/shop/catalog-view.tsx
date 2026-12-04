import Link from "next/link";
import { CloseIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { getDictionary, t } from "@/i18n/dictionaries";
import { filtersToQuery, parseFilters, type CatalogFilters } from "@/lib/catalog-params";
import { getCatalog, getFacets } from "@/lib/products";
import { formatPrice } from "@/lib/format";
import { FilterPanel } from "./filter-panel";
import { FilterSheet } from "./filter-sheet";
import { ProductCard, ProductCardSkeleton, ProductGrid } from "./product-card";
import { SortSelect } from "./sort-select";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Reads searchParams (runtime data): render inside <Suspense>. */
export async function CatalogView({ lang, searchParams }: { lang: Locale; searchParams: SearchParams }) {
  const d = getDictionary(lang);
  const filters = parseFilters(await searchParams);
  const [facets, { products, total, pages }] = await Promise.all([
    getFacets(lang),
    getCatalog({ lang, ...filters }),
  ]);

  const category = facets.categories.find((c) => c.slug === filters.category);
  const heading = filters.q ? t(d.searchResults, { q: filters.q }) : (category?.name ?? d.catalog);

  const href = (patch: Partial<CatalogFilters>) => `/${lang}/catalog${filtersToQuery({ ...filters, ...patch, page: patch.page ?? 1 })}`;

  const chips: { label: string; href: string }[] = [
    ...(filters.q ? [{ label: `«${filters.q}»`, href: href({ q: undefined }) }] : []),
    ...(category ? [{ label: category.name, href: href({ category: undefined }) }] : []),
    ...(filters.min !== undefined || filters.max !== undefined
      ? [{
          label: `${filters.min !== undefined ? `${d.priceFrom} ${formatPrice(filters.min)}` : ""} ${filters.max !== undefined ? `${d.priceTo} ${formatPrice(filters.max)}` : ""}`.trim(),
          href: href({ min: undefined, max: undefined }),
        }]
      : []),
    ...filters.materials.map((v) => ({ label: facets.materials.find((m) => m.value === v)?.label ?? v, href: href({ materials: filters.materials.filter((x) => x !== v) }) })),
    ...filters.sizes.map((v) => ({ label: v, href: href({ sizes: filters.sizes.filter((x) => x !== v) }) })),
    ...filters.colors.map((v) => ({ label: facets.colors.find((c) => c.value === v)?.label ?? v, href: href({ colors: filters.colors.filter((x) => x !== v) }) })),
    ...(filters.discount ? [{ label: d.discountFrom10, href: href({ discount: false }) }] : []),
    ...(filters.inStock ? [{ label: d.onlyInStock, href: href({ inStock: false }) }] : []),
  ];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[260px_1fr] xl:grid-cols-[280px_1fr]">
      <aside aria-label={d.filters} className="sticky top-[84px] hidden max-h-[calc(100dvh-100px)] overflow-y-auto rounded-2xl border border-line bg-white p-5 lg:block">
        <FilterPanel lang={lang} facets={facets} filters={filters} />
      </aside>

      <section aria-labelledby="catalog-heading" className="min-w-0">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
          <div className="min-w-0">
            <h1 id="catalog-heading" className="display-lg break-words">
              {heading}
            </h1>
            <p className="mt-0.5 text-sm text-muted tabular" aria-live="polite">
              {t(d.resultsCount, { n: total })}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <FilterSheet lang={lang} facets={facets} filters={filters} total={total} />
            <SortSelect lang={lang} filters={filters} />
          </div>
        </div>

        {chips.length > 0 && (
          <ul className="mb-4 flex flex-wrap gap-2">
            {chips.map((c) => (
              <li key={`${c.label}-${c.href}`}>
                <Link
                  href={c.href}
                  scroll={false}
                  className="press flex h-8 items-center gap-1.5 rounded-full bg-tint pl-3 pr-2 text-[13px] font-medium text-brand hover:bg-brand hover:text-white"
                >
                  {c.label}
                  <CloseIcon width={14} height={14} aria-label={d.remove} />
                </Link>
              </li>
            ))}
          </ul>
        )}

        {products.length === 0 ? (
          <div className="rounded-2xl border border-line bg-white p-10 text-center">
            <p className="text-lg font-bold">{d.nothingFoundFilters}</p>
            <p className="mt-1 text-muted">{filters.q || chips.length ? d.nothingFoundHint : d.noProducts}</p>
            {chips.length > 0 && (
              <Link href={`/${lang}/catalog`} className="press mt-5 inline-flex h-11 items-center rounded-xl bg-brand px-6 font-semibold text-white hover:bg-brand-dark">
                {d.reset}
              </Link>
            )}
          </div>
        ) : (
          <ProductGrid dense>
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} lang={lang} priority={i < 4} />
            ))}
          </ProductGrid>
        )}

        {pages > 1 && (
          <nav aria-label="Pagination" className="mt-7 flex items-center justify-center gap-3">
            {filters.page > 1 ? (
              <Link href={href({ page: filters.page - 1 })} className="press flex h-11 items-center rounded-xl border border-line bg-white px-5 font-semibold hover:border-brand hover:text-brand">
                {d.prev}
              </Link>
            ) : (
              <span className="flex h-11 items-center rounded-xl border border-line px-5 font-semibold text-line">{d.prev}</span>
            )}
            <span className="tabular text-sm text-muted">{t(d.page, { n: filters.page, m: pages })}</span>
            {filters.page < pages ? (
              <Link href={href({ page: filters.page + 1 })} className="press flex h-11 items-center rounded-xl bg-brand px-5 font-semibold text-white hover:bg-brand-dark">
                {d.next}
              </Link>
            ) : (
              <span className="flex h-11 items-center rounded-xl border border-line px-5 font-semibold text-line">{d.next}</span>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}

export function CatalogSkeleton() {
  return (
    <div aria-hidden className="grid items-start gap-6 lg:grid-cols-[260px_1fr] xl:grid-cols-[280px_1fr]">
      <div className="animate-shimmer hidden h-[520px] rounded-2xl border border-line bg-white lg:block" />
      <div>
        <div className="animate-shimmer mb-4 h-9 w-56 rounded-xl bg-line/60" />
        <ProductGrid dense>
          {Array.from({ length: 8 }, (_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </ProductGrid>
      </div>
    </div>
  );
}
