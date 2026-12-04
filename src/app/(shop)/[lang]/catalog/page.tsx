import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { localeAlternates } from "@/lib/site";
import { getDictionary } from "@/i18n/dictionaries";
import { CatalogSkeleton, CatalogView } from "@/components/shop/catalog-view";

export async function generateMetadata({ params, searchParams }: PageProps<"/[lang]/catalog">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const sp = await searchParams;
  const category = typeof sp.category === "string" && /^[a-z0-9-]{1,80}$/.test(sp.category) ? sp.category : null;
  // Only the bare catalog and single-category views are indexable; search, filters and paging are not.
  const extra = Object.keys(sp).filter((k) => k !== "category");
  return {
    title: getDictionary(lang).catalog,
    alternates: localeAlternates(lang, `/catalog${category ? `?category=${category}` : ""}`),
    robots: extra.length > 0 ? { index: false, follow: true } : undefined,
  };
}

export default async function CatalogPage({ params, searchParams }: PageProps<"/[lang]/catalog">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CatalogView lang={lang} searchParams={searchParams} />
    </Suspense>
  );
}
