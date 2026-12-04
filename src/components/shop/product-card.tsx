import Image from "next/image";
import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { formatPrice } from "@/lib/format";
import type { ProductCardData } from "@/lib/products";
import { FavoriteButton } from "./favorite-button";

export function ProductCard({ product, lang, priority = false }: { product: ProductCardData; lang: Locale; priority?: boolean }) {
  const d = getDictionary(lang);
  const onSale = product.discount !== null;

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-[box-shadow,border-color] duration-200 ease-out hover:border-brand/30 hover:shadow-[0_12px_28px_-14px_rgba(11,35,72,0.35)]">
      <Link href={`/${lang}/p/${product.slug}`} className="flex flex-1 flex-col rounded-2xl">
        <div className="relative aspect-[3/4] overflow-hidden bg-page">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.title}
              fill
              sizes="(min-width:1280px) 260px, (min-width:1024px) 22vw, (min-width:640px) 30vw, 46vw"
              unoptimized
              priority={priority}
              className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl font-extrabold text-line">Q</div>
          )}
          {onSale && (
            <span className="absolute left-2 top-2 rounded-md bg-sale px-1.5 py-1 text-xs font-bold leading-none text-white tabular">
              −{product.discount}%
            </span>
          )}
          {product.badge && (
            <span className="absolute bottom-2 left-2 rounded-md bg-navy/90 px-2 py-1 text-xs font-semibold leading-none text-white">
              {product.badge}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1 px-3 pb-3.5 pt-2.5">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="tabular text-[19px] font-bold leading-6 tracking-tight">{formatPrice(product.price)}</span>
            {onSale && product.oldPrice && (
              <s className="tabular text-[13px] text-muted">{formatPrice(product.oldPrice)}</s>
            )}
          </div>
          <h3 className="line-clamp-2 text-[14px] leading-[1.35] text-ink">{product.title}</h3>
          <p className={`mt-auto flex items-center gap-1.5 pt-1 text-xs font-medium ${product.inStock ? "text-ok" : "text-muted"}`}>
            <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${product.inStock ? "bg-ok" : "bg-muted/60"}`} />
            {product.inStock ? d.inStock : d.outOfStock}
          </p>
        </div>
      </Link>

      <FavoriteButton
        productId={product.id}
        addLabel={d.addToFavorites}
        removeLabel={d.removeFromFavorites}
        className="absolute right-2 top-2"
      />
    </article>
  );
}

export function ProductGrid({ children, dense = false }: { children: React.ReactNode; dense?: boolean }) {
  return (
    <div
      className={`grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3.5 ${
        dense ? "lg:grid-cols-3 xl:grid-cols-4" : "lg:grid-cols-4 xl:grid-cols-5"
      }`}
    >
      {children}
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden className="overflow-hidden rounded-2xl border border-line bg-white">
      <div className="animate-shimmer aspect-[3/4] bg-page" />
      <div className="space-y-2 p-3">
        <div className="animate-shimmer h-5 w-24 rounded bg-page" />
        <div className="animate-shimmer h-4 w-full rounded bg-page" />
        <div className="animate-shimmer h-3 w-16 rounded bg-page" />
      </div>
    </div>
  );
}
