"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { filtersToQuery } from "@/lib/catalog-params";

const nf = new Intl.NumberFormat("ru-RU");
const fmt = (n: number) => nf.format(n).replace(/\s/g, " ");

/** "140x200" -> "140 × 200" for display only; the raw value is what the catalogue filters by. */
const prettySize = (value: string) => value.replace(/(\d)\s*[xх×]\s*(\d)/gi, "$1 × $2");

type Props = {
  lang: Locale;
  price: { min: number; max: number } | null;
  sizes: { value: string; count: number }[];
};

/**
 * Filters on the home sidebar. Every change opens the catalogue with the filter applied,
 * so the home page stays a landing page while the results live in one place.
 */
export function HomeFilters({ lang, price, sizes }: Props) {
  const d = getDictionary(lang);
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [range, setRange] = useState<[number, number]>(price ? [price.min, price.max] : [0, 0]);
  const [minText, setMinText] = useState<string | null>(null);
  const [maxText, setMaxText] = useState<string | null>(null);
  const [discount, setDiscount] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);

  function go(next: { range?: [number, number]; discount?: boolean; sizes?: string[] }) {
    const [lo, hi] = next.range ?? range;
    const query = filtersToQuery({
      min: price && lo > price.min ? lo : undefined,
      max: price && hi < price.max ? hi : undefined,
      discount: next.discount ?? discount,
      sizes: next.sizes ?? picked,
    });
    startTransition(() => router.push(`/${lang}/catalog${query}`));
  }

  function commitText(which: "min" | "max", text: string) {
    if (!price) return;
    const digits = text.replace(/\D/g, "");
    if (which === "min") setMinText(null);
    else setMaxText(null);
    if (!digits) return;
    const value = Math.min(price.max, Math.max(price.min, Number.parseInt(digits, 10)));
    const next: [number, number] = which === "min" ? [Math.min(value, range[1]), range[1]] : [range[0], Math.max(value, range[0])];
    setRange(next);
    go({ range: next });
  }

  function setThumb(which: 0 | 1, value: number) {
    setMinText(null);
    setMaxText(null);
    setRange((r) => (which === 0 ? [Math.min(value, r[1]), r[1]] : [r[0], Math.max(value, r[0])]));
  }

  const pct = (v: number) => (price && price.max > price.min ? ((v - price.min) / (price.max - price.min)) * 100 : 0);
  const labelCls = "text-[15px] font-normal leading-[22px]";

  return (
    <div className={`transition-opacity duration-150 ${pending ? "opacity-60" : ""}`} aria-busy={pending}>
      {price && price.max > price.min && (
        <fieldset className="mt-1.5 min-w-0">
          <legend className={`${labelCls} mb-1.5`}>{d.price}</legend>
          <div className="grid grid-cols-[minmax(0,92fr)_minmax(0,98fr)] gap-3">
            {(["min", "max"] as const).map((which) => {
              const value = which === "min" ? range[0] : range[1];
              const text = which === "min" ? minText : maxText;
              const set = which === "min" ? setMinText : setMaxText;
              return (
                <label
                  key={which}
                  className="flex h-[35px] min-w-0 items-center gap-1 rounded-lg border border-line bg-white px-2 transition-shadow focus-within:border-brand focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_16%,transparent)]"
                >
                  <span className="shrink-0 text-xs text-muted">{which === "min" ? d.priceFrom : d.priceTo}</span>
                  <input
                    inputMode="numeric"
                    autoComplete="off"
                    aria-label={`${d.price}: ${which === "min" ? d.priceFrom : d.priceTo}`}
                    value={text ?? fmt(value)}
                    onChange={(e) => set(e.target.value)}
                    onFocus={(e) => e.currentTarget.select()}
                    onBlur={(e) => commitText(which, e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && commitText(which, e.currentTarget.value)}
                    className="tabular w-full min-w-0 flex-1 bg-transparent text-sm outline-none"
                  />
                </label>
              );
            })}
          </div>

          <div className="dual-range relative mt-3 h-[21px]">
            <div className="absolute inset-x-[10.5px] top-1/2 h-[5px] -translate-y-1/2 rounded-full bg-line" />
            <div
              className="absolute top-1/2 h-[5px] -translate-y-1/2 rounded-full bg-brand"
              style={{ left: `calc(10.5px + (100% - 21px) * ${pct(range[0]) / 100})`, right: `calc(10.5px + (100% - 21px) * ${1 - pct(range[1]) / 100})` }}
            />
            {([0, 1] as const).map((which) => (
              <input
                key={which}
                type="range"
                min={price.min}
                max={price.max}
                step={Math.max(1, Math.round((price.max - price.min) / 200))}
                value={range[which]}
                aria-label={`${d.price}: ${which === 0 ? d.priceFrom : d.priceTo}`}
                onChange={(e) => setThumb(which, Number(e.target.value))}
                onPointerUp={() => go({})}
                onKeyUp={(e) => ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key) && go({})}
                style={{ zIndex: which === 0 && range[0] > price.max - (price.max - price.min) * 0.1 ? 2 : 1 }}
              />
            ))}
          </div>
        </fieldset>
      )}

      <fieldset className="mt-[26px] min-w-0">
        <legend className={`${labelCls} mb-1.5`}>{d.discount}</legend>
        <label className="flex h-[28.4px] cursor-pointer items-center gap-3 text-base">
          <input
            type="checkbox"
            className="check"
            checked={discount}
            onChange={(e) => {
              setDiscount(e.target.checked);
              go({ discount: e.target.checked });
            }}
          />
          {d.discountFrom10}
        </label>
      </fieldset>

      {sizes.length > 0 && (
        <fieldset className="mt-[17px] min-w-0">
          <legend className={`${labelCls} mb-1.5`}>{d.size}</legend>
          <ul>
            {sizes.slice(0, 8).map((s) => (
              <li key={s.value}>
                <label className="flex h-[28.4px] cursor-pointer items-center gap-3 text-base">
                  <input
                    type="checkbox"
                    className="check"
                    checked={picked.includes(s.value)}
                    onChange={() => {
                      const next = picked.includes(s.value) ? picked.filter((v) => v !== s.value) : [...picked, s.value];
                      setPicked(next);
                      go({ sizes: next });
                    }}
                  />
                  <span className="tabular">{prettySize(s.value)}</span>
                </label>
              </li>
            ))}
          </ul>
        </fieldset>
      )}
    </div>
  );
}
