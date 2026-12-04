import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon } from "@/components/icons";
import { isLocale, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Benefits } from "@/components/shop/benefits";
import { CategoryTiles } from "@/components/shop/category-tiles";
import { Hero } from "@/components/shop/hero";
import { ProductCard, ProductGrid } from "@/components/shop/product-card";
import { getBanners, getCatalog, getCategories } from "@/lib/products";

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
  const products = latest.products.slice(0, 10);

  return (
    <div className="space-y-7 sm:space-y-9">
      <Hero lang={lang} banners={banners} />
      <Benefits lang={lang} />
      <CategoryTiles lang={lang} categories={categories} />

      <section aria-labelledby="popular-heading">
        <div className="mb-3 flex items-baseline justify-between gap-4">
          <h2 id="popular-heading" className="display-lg">
            {d.popular}
          </h2>
          {products.length > 0 && (
            <Link href={`/${lang}/catalog`} className="press flex shrink-0 items-center gap-1.5 rounded-lg py-2 text-sm font-semibold text-brand hover:underline">
              {d.viewAll}
              <ArrowRightIcon width={16} height={16} />
            </Link>
          )}
        </div>
        {products.length === 0 ? (
          <p className="rounded-2xl border border-line bg-white p-10 text-center text-muted">{d.noProducts}</p>
        ) : (
          <ProductGrid>
            {products.map((p, i) => (
              <ProductCard key={p.id} product={p} lang={lang} priority={i < 5} />
            ))}
          </ProductGrid>
        )}
      </section>
    </div>
  );
}
