import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { getDictionary, t } from "@/i18n/dictionaries";
import { formatPrice } from "@/lib/format";
import { getProduct, getRelated } from "@/lib/products";
import { getContacts } from "@/lib/settings";
import { BuyBox } from "@/components/shop/buy-box";
import { ProductCard } from "@/components/shop/product-card";
import { ProductGallery } from "@/components/shop/product-gallery";
import { JsonLd } from "@/components/seo/json-ld";
import { SITE_URL, absoluteUrl, localeAlternates } from "@/lib/site";

export async function generateMetadata({ params }: PageProps<"/[lang]/p/[slug]">): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isLocale(lang)) return {};
  const product = await getProduct(lang, slug);
  if (!product) return {};
  return {
    title: product.title,
    description: product.description.slice(0, 160) || undefined,
    alternates: localeAlternates(lang, `/p/${slug}`),
    openGraph: { type: "website", title: product.title, images: product.image ? [absoluteUrl(product.image)] : undefined },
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
  const [related, contacts] = await Promise.all([getRelated(lang, product.category.slug, product.id), getContacts()]);
  const onSale = product.discount !== null;

  const productUrl = `${SITE_URL}/${lang}/p/${product.slug}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.title,
      url: productUrl,
      ...(product.description ? { description: product.description.slice(0, 500) } : {}),
      image: product.images.map(absoluteUrl),
      category: product.category.name,
      offers: {
        "@type": "Offer",
        url: productUrl,
        priceCurrency: "KZT",
        price: product.price,
        availability: product.inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        itemCondition: "https://schema.org/NewCondition",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: d.home, item: `${SITE_URL}/${lang}` },
        { "@type": "ListItem", position: 2, name: product.category.name, item: `${SITE_URL}/${lang}/catalog?category=${product.category.slug}` },
        { "@type": "ListItem", position: 3, name: product.title, item: productUrl },
      ],
    },
  ];

  return (
    <div className="space-y-8">
      <JsonLd data={jsonLd} />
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

        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,460px)_minmax(0,1fr)_300px] lg:gap-8">
          <ProductGallery images={product.images} alt={product.title} />

          <div className="min-w-0 space-y-5">
            <div>
              <Link
                href={`/${lang}/catalog?category=${product.category.slug}`}
                className="inline-block rounded-lg bg-page px-2.5 py-1 text-xs font-normal text-ink hover:text-brand"
              >
                {product.category.name}
              </Link>
              <h1 className="mt-2.5 text-xl font-medium leading-snug tracking-tight sm:text-2xl">{product.title}</h1>
              <p className={`mt-2 flex items-center gap-2 text-sm font-normal ${product.inStock ? "text-ok" : "text-muted"}`}>
                <span aria-hidden className={`h-2 w-2 rounded-full ${product.inStock ? "bg-ok" : "bg-muted"}`} />
                {product.inStock ? (product.stock <= 5 ? t(d.stockLeft, { n: product.stock }) : t(d.stockTotal, { n: product.stock })) : d.outOfStock}
              </p>
            </div>

            {product.specs.length > 0 && (
              <section>
                <h2 className="mb-2 text-base font-medium">{d.specs}</h2>
                <dl className="space-y-2 text-sm">
                  {product.specs.map((spec, i) => (
                    <div key={`${spec.name}-${i}`} className="flex items-baseline gap-2">
                      <dt className="shrink-0 text-muted">{spec.name}</dt>
                      <span aria-hidden className="min-w-4 flex-1 translate-y-[-3px] border-b border-dotted border-[#c9ccd3]" />
                      <dd className="max-w-[55%] text-right font-normal">{spec.value}</dd>
                    </div>
                  ))}
                </dl>
              </section>
            )}

            {product.description && (
              <section>
                <h2 className="mb-2 text-base font-medium">{d.description}</h2>
                <p className="max-w-[68ch] whitespace-pre-line text-sm leading-relaxed text-ink">{product.description}</p>
              </section>
            )}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="space-y-4 rounded-2xl border border-line bg-white p-4 shadow-[0_4px_16px_-6px_rgba(0,0,0,0.12)] sm:p-5">
              <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="tabular text-[28px] font-medium leading-none text-price">{formatPrice(product.price)}</span>
                {onSale && product.oldPrice && (
                  <>
                    <s className="tabular text-sm text-muted">{formatPrice(product.oldPrice)}</s>
                    <span className="tabular rounded-md bg-sale px-1.5 py-0.5 text-xs font-normal leading-none text-white">−{product.discount}%</span>
                  </>
                )}
              </div>
              <BuyBox
                lang={lang}
                whatsapp={contacts.whatsapp}
                phone={contacts.phone}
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
            </div>
          </aside>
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
