import Link from "next/link";
import { CategoryIcon } from "@/components/category-icon";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import type { CategoryData } from "@/lib/products";

export function CategoryTiles({ lang, categories }: { lang: Locale; categories: CategoryData[] }) {
  if (categories.length === 0) return null;
  const d = getDictionary(lang);
  return (
    <section aria-labelledby="categories-heading">
      <h2 id="categories-heading" className="display-lg mb-3">
        {d.categoriesTitle}
      </h2>
      {/* Horizontal scroller on phones, wrapping grid from sm up. */}
      <ul className="-mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:grid sm:grid-cols-4 sm:gap-3 sm:overflow-visible sm:px-0 lg:grid-cols-8">
        {categories.map((c) => (
          <li key={c.id} className="w-[104px] shrink-0 sm:w-auto">
            <Link
              href={`/${lang}/catalog?category=${c.slug}`}
              className="press group flex h-full flex-col items-center gap-2.5 rounded-2xl border border-line bg-white px-2 py-4 text-center hover:border-brand/40 hover:shadow-[0_6px_16px_-8px_rgba(7,85,201,0.35)]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-tint text-brand transition-colors duration-150 group-hover:bg-brand group-hover:text-white">
                <CategoryIcon name={c.icon} width={26} height={26} />
              </span>
              <span className="text-[13px] font-semibold leading-tight sm:text-sm">{c.name}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
