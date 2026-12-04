import Link from "next/link";
import { CategoryIcon } from "@/components/category-icon";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { getCategories, getFacets } from "@/lib/products";
import { HomeFilters } from "./home-filters";

/** Left column of the home page (desktop): all categories, then quick filters. */
export async function HomeSidebar({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  const [categories, facets] = await Promise.all([getCategories(lang), getFacets(lang)]);

  return (
    <aside aria-label={d.categoriesTitle} className="hidden rounded-[14px] border border-line bg-white px-[18px] pb-6 pt-2.5 lg:block">
      {categories.length > 0 && (
        <>
          <h2 className="text-lg font-normal leading-[26px]">{d.categoriesTitle}</h2>
          <ul className="mt-1.5">
            {categories.map((c) => (
              <li key={c.id}>
                <Link
                  href={`/${lang}/catalog?category=${c.slug}`}
                  className="group flex h-[28.4px] items-center gap-4 text-[15px] font-light hover:text-brand"
                >
                  <CategoryIcon name={c.icon} width={22} height={22} strokeWidth={1.4} className="shrink-0 text-muted group-hover:text-brand" />
                  <span className="truncate">{c.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <hr className="mb-2.5 mt-3.5 border-line" />
        </>
      )}
      <h2 className="mb-2 text-lg font-normal leading-7">{d.filters}</h2>
      <HomeFilters lang={lang} price={facets.price} sizes={facets.sizes} />
    </aside>
  );
}
