import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon } from "@/components/icons";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Benefits } from "@/components/shop/benefits";
import { CategoryTiles } from "@/components/shop/category-tiles";
import { Advantages } from "@/components/shop/advantages";
import { Clients } from "@/components/shop/clients";
import { Hero } from "@/components/shop/hero";
import { HomeSidebar } from "@/components/shop/home-sidebar";
import { ProductCard, ProductGrid } from "@/components/shop/product-card";
import { JsonLd } from "@/components/seo/json-ld";
import { getBanners, getCatalog, getCategories } from "@/lib/products";
import { SITE_URL, absoluteUrl, localeAlternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return { alternates: localeAlternates(lang) };
}

export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <Home lang={lang} />;
}

async function Home({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  const [banners, categories, latest] = await Promise.all([
    getBanners(),
    getCategories(lang),
    getCatalog({ lang, materials: [], colors: [], sizes: [], discount: false, inStock: false, sort: "new", page: 1 }),
  ]);
  const products = latest.products.slice(0, 12);

  const homeUrl = `${SITE_URL}/${lang}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: d.siteName,
      url: SITE_URL,
      logo: absoluteUrl("/icon-512.png"),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: d.siteName,
      url: homeUrl,
      inLanguage: lang,
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}/${lang}/catalog?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ];

  return (
    <>
    <JsonLd data={jsonLd} />
    <div className="lg:grid lg:grid-cols-[216px_minmax(0,1fr)] lg:items-start lg:gap-5">
      <HomeSidebar lang={lang} />

      <div className="min-w-0 space-y-7 sm:space-y-9 lg:space-y-5">
        <Hero lang={lang} banners={banners} />
        <Benefits lang={lang} />
        {/* The sidebar carries the categories on desktop; phones and tablets get the tiles. */}
        <div className="lg:hidden">
          <CategoryTiles lang={lang} categories={categories} />
        </div>

        <section aria-labelledby="popular-heading" className="lg:!mt-[30px]">
          <div className="mb-3 flex items-baseline justify-between gap-4 lg:mb-[18px]">
            <h2 id="popular-heading" className="text-2xl font-medium leading-[34px] tracking-[-0.01em] sm:text-[28px]">
              {d.popular}
            </h2>
            {products.length > 0 && (
              <Link href={`/${lang}/catalog`} className="press flex shrink-0 items-center gap-2 rounded-lg py-2 text-[15px] font-normal text-brand hover:underline">
                {d.viewAll}
                <ArrowRightIcon width={18} height={18} strokeWidth={2.2} />
              </Link>
            )}
          </div>
          {products.length === 0 ? (
            <p className="rounded-2xl border border-line bg-white p-10 text-center text-muted">{d.noProducts}</p>
          ) : (
            <ProductGrid>
              {products.map((p, i) => (
                <ProductCard key={p.id} product={p} lang={lang} priority={i < 6} />
              ))}
            </ProductGrid>
          )}
        </section>

        <Advantages lang={lang} />
        <Clients lang={lang} />
      </div>
    </div>
    </>
  );
}
