import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { StoreLogo } from "@/components/logo";
import { getCategories, getRecommended } from "@/lib/products";
import { CatalogMenu } from "./catalog-menu";
import { SearchBox } from "./search-box";
import { HeaderActions } from "./header-actions";
import { LangSwitcher } from "./lang-switcher";

export async function Header({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  const [categories, recommended] = await Promise.all([getCategories(lang), getRecommended(lang)]);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white">
      <div className="mx-auto grid max-w-[1560px] grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2.5 px-3 py-2.5 sm:px-5 lg:h-[68px] lg:grid-cols-[auto_auto_1fr_auto] lg:gap-x-4 lg:px-10 lg:py-0">
        <Link href={`/${lang}`} aria-label={`${d.siteName}: ${d.home}`} className="rounded-lg lg:mr-3">
          <StoreLogo />
        </Link>

        <div className="col-start-2 row-start-1 flex justify-end lg:col-start-2 lg:justify-start">
          <CatalogMenu lang={lang} categories={categories} label={d.catalog} allLabel={d.allProducts} />
        </div>

        <div className="order-last col-span-3 lg:order-none lg:col-span-1 lg:col-start-3 lg:row-start-1">
          <SearchBox lang={lang} recommended={recommended} />
        </div>

        <div className="col-start-3 row-start-1 flex items-center gap-0.5 lg:col-start-4 lg:ml-5">
          <HeaderActions lang={lang} />
          {/* On desktop the switcher lives in the footer so the header stays as designed. */}
          <LangSwitcher lang={lang} className="lg:hidden" />
        </div>
      </div>
    </header>
  );
}
