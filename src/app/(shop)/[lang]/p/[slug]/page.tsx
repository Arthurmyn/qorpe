import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, t } from "@/i18n/dictionaries";
import { formatPrice } from "@/lib/format";
import { getProduct, getRelated } from "@/lib/products";
import { BuyBox } from "@/components/shop/buy-box";
import { ProductCard } from "@/components/shop/product-card";
import { ProductGallery } from "@/components/shop/product-gallery";

export async function generateMetadata({ params }: PageProps<"/[lang]/p/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const product = await getProduct(lang, slug);
  if (!product) return {};
  return {
    title: product.title,
    description: product.description.slice(0, 160) || undefined,
    openGraph: product.image ? { images: [product.image] } : undefined,
  };
}

export default function ProductPage({ params }: PageProps<"/[lang]/p/[slug]">) {
  return (
    <Suspense fallback={<div aria-hidden className="animate-shimmer h-[620px] rounded-2xl border border-line bg-white" />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({ params }: Pick<PageProps<"/[lang]/p/[slug]">, "params">) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const product = await getProduct(lang, slug);
  if (!product) notFound();
  const d = getDictionary(lang);
  const related = await getRelated(lang, product.category.slug, product.id);
  const onSale = product.discount !== null;

  return (
    <div className="space-y-8">
      <article className="rounded-2xl border border-line bg-white p-4 sm:p-6 lg:rounded-3xl">
        <nav aria-label="Breadcrumb" className="mb-4 text-sm text-muted">
          <Link href={`/${lang}`} className="hover:text-brand">
            {d.home}
          </Link>
          <span aria-hidden> / </span>
          <Link href={`/${lang}/catalog?category=${product.category.slug}`} className="hover:text-brand">
            {product.category.name}
          </Link>
        </nav>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10">
          <ProductGallery images={product.images} alt={product.title} />

          <div className="space-y-5">
            <h1 className="display-lg">{product.title}</h1>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
              <span className="tabular text-[32px] font-extrabold leading-none tracking-tight">{formatPrice(product.price)}</span>
              {onSale && product.oldPrice && (
                <>
                  <s className="tabular text-lg text-muted">{formatPrice(product.oldPrice)}</s>
                  <span className="tabular rounded-md bg-sale px-2 py-1 text-sm font-bold leading-none text-white">−{product.discount}%</span>
                </>
              )}
            </div>

            <p className={`flex items-center gap-2 text-sm font-semibold ${product.inStock ? "text-ok" : "text-muted"}`}>
              <span aria-hidden className={`h-2 w-2 rounded-full ${product.inStock ? "bg-ok" : "bg-muted/60"}`} />
              {product.inStock ? (product.stock <= 5 ? t(d.stockLeft, { n: product.stock }) : t(d.stockTotal, { n: product.stock })) : d.outOfStock}
            </p>

            <BuyBox
              lang={lang}
              product={{
                id: product.id,
                slug: product.slug,
                title: product.title,
                price: product.price,
                image: product.image,
                sizes: product.sizes,
                stock: product.stock,
              }}
            />

            {product.specs.length > 0 && (
              <section>
                <h2 className="mb-2 text-lg font-bold tracking-tight">{d.specs}</h2>
                <dl className="divide-y divide-line overflow-hidden rounded-xl border border-line">
                  {product.specs.map((spec, i) => (
                    <div key={`${spec.name}-${i}`} className="grid grid-cols-[2fr_3fr] gap-3 px-4 py-2.5 text-sm odd:bg-page/60">
                      <dt className="text-muted">{spec.name}</dt>
                      <dd className="font-medium">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {product.description && (
              <section>
                <h2 className="mb-2 text-lg font-bold tracking-tight">{d.description}</h2>
                <p className="max-w-[68ch] whitespace-pre-line leading-relaxed text-ink/90">{product.description}</p>
              </section>
            )}
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-heading">
          <h2 id="related-heading" className="display-lg mb-3">
            {d.related}
          </h2>
          <ul className="-mx-3 flex gap-3 overflow-x-auto px-3 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-6">
            {related.map((p) => (
              <li key={p.id} className="w-[170px] shrink-0 sm:w-auto">
                <ProductCard product={p} lang={lang} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
