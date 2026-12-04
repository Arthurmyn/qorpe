"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { CategoryIcon } from "@/components/category-icon";
import { LayersIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { activeFilterCount, filtersToQuery, type CatalogFilters } from "@/lib/catalog-params";
import type { Facets } from "@/lib/products";

type Option = { value: string; label: string; count: number };

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-line pt-4 first:border-0 first:pt-0">
      <legend className="mb-2.5 text-[15px] font-bold tracking-tight">{title}</legend>
      {children}
    </fieldset>
  );
}

function CheckGroup({
  options,
  selected,
  onToggle,
}: {
  options: Option[];
  selected: string[];
  onToggle: (value: string) => void;
}) {
  return (
    <ul className="space-y-0.5">
      {options.map((o) => (
        <li key={o.value}>
          <label className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-1 py-1 text-[14px] hover:bg-tint">
            <input
              type="checkbox"
              checked={selected.includes(o.value)}
              onChange={() => onToggle(o.value)}
              className="h-[18px] w-[18px] shrink-0 rounded border-line"
            />
            <span className="min-w-0 flex-1 truncate">{o.label}</span>
            <span className="tabular text-xs text-muted">{o.count}</span>
          </label>
        </li>
      ))}
    </ul>
  );
}

export function FilterPanel({
  lang,
  facets,
  filters,
}: {
  lang: Locale;
  facets: Facets;
  filters: CatalogFilters;
}) {
  const d = getDictionary(lang);
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function navigate(patch: Partial<CatalogFilters>) {
    const next = { ...filters, ...patch, page: 1 };
    startTransition(() => {
      router.push(`/${lang}/catalog${filtersToQuery(next)}`, { scroll: false });
    });
  }

  const toggle = (list: string[], value: string) =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  function commitPrice(form: HTMLElement) {
    const read = (name: string) => {
      const raw = (form.querySelector(`input[name="${name}"]`) as HTMLInputElement).value.replace(/\D/g, "");
      return raw ? Number.parseInt(raw, 10) : undefined;
    };
    let min = read("min");
    let max = read("max");
    if (min !== undefined && max !== undefined && min > max) [min, max] = [max, min];
    if (min !== filters.min || max !== filters.max) navigate({ min, max });
  }

  const hasActive = activeFilterCount(filters) > 0 || !!filters.q;

  return (
    <div className={`space-y-4 transition-opacity duration-150 ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
      {facets.categories.length > 0 && (
        <Section title={d.category}>
          <ul className="space-y-0.5">
            <li>
              <Link
                href={`/${lang}/catalog${filtersToQuery({ ...filters, category: undefined, page: 1 })}`}
                scroll={false}
                className={`flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1 text-[14px] hover:bg-tint ${
                  !filters.category ? "bg-tint font-semibold text-brand" : ""
                }`}
              >
                <LayersIcon width={18} height={18} />
                {d.allCategories}
              </Link>
            </li>
            {facets.categories.map((c) => (
              <li key={c.slug}>
                <Link
                  href={`/${lang}/catalog${filtersToQuery({ ...filters, category: c.slug, page: 1 })}`}
                  scroll={false}
                  aria-current={filters.category === c.slug}
                  className={`flex min-h-9 items-center gap-2.5 rounded-lg px-2 py-1 text-[14px] hover:bg-tint ${
                    filters.category === c.slug ? "bg-tint font-semibold text-brand" : ""
                  }`}
                >
                  <CategoryIcon name={c.icon} width={18} height={18} />
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                  <span className="tabular text-xs text-muted">{c.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}

      {facets.price && (
        <Section title={d.price}>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commitPrice(e.currentTarget);
            }}
            className="grid grid-cols-2 gap-2"
          >
            {(["min", "max"] as const).map((name) => (
              <input
                key={`${name}-${filters[name] ?? ""}`}
                name={name}
                inputMode="numeric"
                autoComplete="off"
                defaultValue={filters[name] ?? ""}
                placeholder={`${name === "min" ? d.priceFrom : d.priceTo} ${(name === "min" ? facets.price!.min : facets.price!.max).toLocaleString("ru-RU")}`}
                aria-label={`${d.price}: ${name === "min" ? d.priceFrom : d.priceTo}`}
                onBlur={(e) => commitPrice(e.currentTarget.form!)}
                className="tabular h-10 w-full rounded-lg border border-line bg-white px-3 text-sm outline-none transition-[border-color,box-shadow] duration-150 placeholder:text-muted focus:border-brand focus:shadow-[0_0_0_3px_rgba(7,85,201,0.14)]"
              />
            ))}
            <button type="submit" className="sr-only">{d.search}</button>
          </form>
        </Section>
      )}

      {facets.materials.length > 0 && (
        <Section title={d.material}>
          <CheckGroup options={facets.materials} selected={filters.materials} onToggle={(v) => navigate({ materials: toggle(filters.materials, v) })} />
        </Section>
      )}

      {facets.sizes.length > 0 && (
        <Section title={d.size}>
          <CheckGroup
            options={facets.sizes.map((s) => ({ value: s.value, label: s.value, count: s.count }))}
            selected={filters.sizes}
            onToggle={(v) => navigate({ sizes: toggle(filters.sizes, v) })}
          />
        </Section>
      )}

      {facets.colors.length > 0 && (
        <Section title={d.color}>
          <CheckGroup options={facets.colors} selected={filters.colors} onToggle={(v) => navigate({ colors: toggle(filters.colors, v) })} />
        </Section>
      )}

      <Section title={d.discount}>
        <label className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-1 text-[14px] hover:bg-tint">
          <input type="checkbox" checked={filters.discount} onChange={() => navigate({ discount: !filters.discount })} className="h-[18px] w-[18px] rounded border-line" />
          {d.discountFrom10}
        </label>
      </Section>

      <Section title={d.availability}>
        <label className="flex min-h-9 cursor-pointer items-center gap-2.5 rounded-lg px-1 text-[14px] hover:bg-tint">
          <input type="checkbox" checked={filters.inStock} onChange={() => navigate({ inStock: !filters.inStock })} className="h-[18px] w-[18px] rounded border-line" />
          {d.onlyInStock}
        </label>
      </Section>

      {hasActive && (
        <Link
          href={`/${lang}/catalog`}
          scroll={false}
          className="press flex h-10 items-center justify-center rounded-xl border border-line text-sm font-semibold text-ink hover:border-brand hover:text-brand"
        >
          {d.reset}
        </Link>
      )}
    </div>
  );
}
