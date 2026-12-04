import type { MetadataRoute } from "next";
import { LOCALES } from "@/i18n/config";
import { getSitemapData } from "@/lib/products";
import { SITE_URL } from "@/lib/site";

type Entry = MetadataRoute.Sitemap[number];

function entry(path: string, lastModified?: Date, priority?: number): Entry {
  return {
    url: `${SITE_URL}/ru${path}`,
    lastModified,
    priority,
    alternates: { languages: Object.fromEntries(LOCALES.map((l) => [l, `${SITE_URL}/${l}${path}`])) },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories, products } = await getSitemapData();
  return [
    entry("", undefined, 1),
    entry("/catalog", undefined, 0.9),
    ...categories.map((slug) => entry(`/catalog?category=${slug}`, undefined, 0.7)),
    ...products.map((p) => entry(`/p/${p.slug}`, p.updatedAt, 0.8)),
  ];
}
