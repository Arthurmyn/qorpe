import { Suspense } from "react";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { CatalogSkeleton, CatalogView } from "@/components/shop/catalog-view";

export default async function CatalogPage({ params, searchParams }: PageProps<"/[lang]/catalog">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return (
    <Suspense fallback={<CatalogSkeleton />}>
      <CatalogView lang={lang} searchParams={searchParams} />
    </Suspense>
  );
}
