"use client";

import Link from "next/link";
import { useCallback, useRef, useState } from "react";
import { CategoryIcon } from "@/components/category-icon";
import { ChevronDownIcon, GridIcon, LayersIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import type { CategoryData } from "@/lib/products";
import { useDismiss } from "@/lib/client/use-dismiss";

export function CatalogMenu({
  lang,
  categories,
  label,
  allLabel,
}: {
  lang: Locale;
  categories: CategoryData[];
  label: string;
  allLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  return (
    <div ref={ref} className="lg:relative">
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={label}
        onClick={() => setOpen((v) => !v)}
        className="press flex h-11 items-center gap-2 rounded-xl bg-brand px-3.5 text-[15px] font-semibold text-white hover:bg-brand-dark sm:px-4"
      >
        <GridIcon width={20} height={20} />
        <span className="hidden sm:inline">{label}</span>
        <ChevronDownIcon
          width={16}
          height={16}
          className={`hidden transition-transform duration-200 ease-out sm:block ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <nav
          aria-label={label}
          // Anchored to its trigger on desktop; full-width under the header on small screens.
          className="animate-menu-in fixed inset-x-3 top-[60px] z-50 max-h-[calc(100dvh-76px)] overflow-y-auto rounded-2xl border border-line bg-white p-2 shadow-[0_12px_32px_-8px_rgba(11,35,72,0.25)] sm:inset-x-5 lg:absolute lg:inset-x-auto lg:left-0 lg:top-full lg:mt-2 lg:w-[360px] lg:origin-top-left"
        >
          <ul className="grid gap-0.5 sm:grid-cols-2 lg:grid-cols-1">
            <li>
              <Link
                href={`/${lang}/catalog`}
                onClick={close}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 font-semibold text-brand hover:bg-tint"
              >
                <LayersIcon width={22} height={22} />
                {allLabel}
              </Link>
            </li>
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/${lang}/catalog?category=${c.slug}`}
                  onClick={close}
                  className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-tint"
                >
                  <CategoryIcon name={c.icon} width={22} height={22} className="text-brand" />
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
