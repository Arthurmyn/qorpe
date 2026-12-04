"use client";

import { useEffect, useRef, useState } from "react";
import { CloseIcon, FilterIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { getDictionary, t } from "@/i18n/dictionaries";
import type { CatalogFilters } from "@/lib/catalog-params";
import { activeFilterCount } from "@/lib/catalog-params";
import type { Facets } from "@/lib/products";
import { FilterPanel } from "./filter-panel";

/** Mobile/tablet drawer holding the same filters as the desktop sidebar. */
export function FilterSheet({
  lang,
  facets,
  filters,
  total,
}: {
  lang: Locale;
  facets: Facets;
  filters: CatalogFilters;
  total: number;
}) {
  const d = getDictionary(lang);
  const [open, setOpen] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);
  const active = activeFilterCount(filters);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    sheetRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="press flex h-10 items-center gap-2 rounded-xl border border-line bg-white px-4 text-sm font-medium hover:border-brand hover:text-brand"
      >
        <FilterIcon width={18} height={18} />
        {d.filters}
        {active > 0 && <span className="tabular flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-xs text-white">{active}</span>}
      </button>

      <div data-open={open} onClick={() => setOpen(false)} className="scrim fixed inset-0 z-50 bg-navy/45" />
      <div
        ref={sheetRef}
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label={d.filters}
        tabIndex={-1}
        inert={!open}
        className="sheet fixed inset-x-0 bottom-0 z-[51] flex max-h-[88dvh] translate-y-full flex-col rounded-t-3xl bg-white outline-none data-[open=true]:translate-y-0"
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <h2 className="text-lg font-semibold tracking-tight">{d.filters}</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label={d.close} className="press flex h-11 w-11 items-center justify-center rounded-full hover:bg-tint">
            <CloseIcon width={22} height={22} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          <FilterPanel lang={lang} facets={facets} filters={filters} />
        </div>
        <div className="border-t border-line p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="press h-12 w-full rounded-xl bg-brand font-medium text-white hover:bg-brand-dark"
          >
            {t(d.showResults, { n: total })}
          </button>
        </div>
      </div>
    </div>
  );
}
