"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useId, useRef, useState, type FormEvent } from "react";
import { HistoryIcon, SearchIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { formatPrice } from "@/lib/format";
import type { ProductCardData } from "@/lib/products";
import { clearSearchHistory, pushSearch, useSearchHistory } from "@/lib/client/search-history";
import { useDismiss } from "@/lib/client/use-dismiss";

export function SearchBox({ lang, recommended }: { lang: Locale; recommended: ProductCardData[] }) {
  const d = getDictionary(lang);
  const router = useRouter();
  const history = useSearchHistory();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState("");
  const ref = useRef<HTMLDivElement>(null);
  const panelId = useId();
  const close = useCallback(() => setOpen(false), []);
  useDismiss(ref, open, close);

  function run(query: string) {
    const q = query.trim();
    if (!q) return;
    pushSearch(q);
    setValue(q);
    close();
    router.push(`/${lang}/catalog?q=${encodeURIComponent(q)}`);
  }

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    run(value);
  }

  const showPanel = open && (history.length > 0 || recommended.length > 0);

  return (
    <div ref={ref} className="relative">
      <form
        role="search"
        onSubmit={onSubmit}
        className="flex h-11 overflow-hidden rounded-[14px] border-2 border-brand bg-white transition-shadow duration-150 focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-brand)_18%,transparent)] lg:h-[40px]"
      >
        <input
          type="search"
          name="q"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          placeholder={d.searchPlaceholder}
          aria-label={d.search}
          aria-controls={panelId}
          autoComplete="off"
          maxLength={100}
          className="min-w-0 flex-1 bg-transparent px-4 text-base outline-none placeholder:text-muted focus-visible:outline-none"
        />
        <button
          type="submit"
          aria-label={d.search}
          className="press flex w-12 items-center justify-center bg-brand text-white hover:bg-brand-dark lg:w-12"
        >
          <SearchIcon width={24} height={24} strokeWidth={2} />
        </button>
      </form>

      {showPanel && (
        <div
          id={panelId}
          className="animate-menu-in absolute inset-x-0 top-full z-50 mt-3 grid max-h-[70vh] origin-top gap-6 overflow-y-auto rounded-2xl border border-line bg-white p-5 shadow-[0_12px_32px_-8px_rgba(0,0,0,0.2)] md:grid-cols-[1fr_1.4fr]"
        >
          {history.length > 0 && (
            <section>
              <div className="mb-3 flex items-baseline gap-3">
                <h2 className="text-lg font-semibold tracking-tight">{d.history}</h2>
                <button
                  type="button"
                  onClick={clearSearchHistory}
                  className="text-sm font-medium text-brand hover:underline"
                >
                  {d.clear}
                </button>
              </div>
              <ul>
                {history.map((q) => (
                  <li key={q}>
                    <button
                      type="button"
                      onClick={() => run(q)}
                      className="flex w-full items-center gap-3 rounded-xl px-1 py-2 text-left hover:bg-tint"
                    >
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tint text-brand">
                        <HistoryIcon width={18} height={18} />
                      </span>
                      <span className="truncate text-base">{q}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {recommended.length > 0 && (
            <section className={history.length === 0 ? "md:col-span-2" : undefined}>
              <h2 className="mb-3 text-lg font-semibold tracking-tight">{d.recommended}</h2>
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 md:grid-cols-2">
                {recommended.map((p) => (
                  <li key={p.id}>
                    <Link href={`/${lang}/p/${p.slug}`} onClick={close} className="block">
                      <div className="relative aspect-square overflow-hidden rounded-xl bg-page">
                        {p.image && (
                          <Image src={p.image} alt="" fill sizes="160px" unoptimized className="object-cover" />
                        )}
                      </div>
                      <p className="mt-1.5 text-base font-semibold">{formatPrice(p.price)}</p>
                      <p className="line-clamp-2 text-sm text-ink">{p.title}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
