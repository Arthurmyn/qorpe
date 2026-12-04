"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { SORTS, filtersToQuery, type CatalogFilters, type Sort } from "@/lib/catalog-params";

export function SortSelect({ lang, filters }: { lang: Locale; filters: CatalogFilters }) {
  const d = getDictionary(lang);
  const router = useRouter();
  const [, startTransition] = useTransition();
  const labels: Record<Sort, string> = {
    new: d.sortNew,
    price_asc: d.sortPriceAsc,
    price_desc: d.sortPriceDesc,
    discount: d.sortDiscount,
  };
  return (
    <label className="flex items-center gap-2 text-sm text-muted">
      <span className="hidden sm:inline">{d.sort}:</span>
      <select
        value={filters.sort}
        aria-label={d.sort}
        onChange={(e) =>
          startTransition(() =>
            router.push(`/${lang}/catalog${filtersToQuery({ ...filters, sort: e.target.value as Sort, page: 1 })}`, { scroll: false }),
          )
        }
        className="h-10 rounded-xl border border-line bg-white px-3 text-sm font-medium text-ink outline-none transition-[border-color,box-shadow] duration-150 focus:border-brand focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]"
      >
        {SORTS.map((s) => (
          <option key={s} value={s}>
            {labels[s]}
          </option>
        ))}
      </select>
    </label>
  );
}
