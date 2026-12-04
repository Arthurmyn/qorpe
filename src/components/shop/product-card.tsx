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
    <article className="group relative flex flex-col">
      <Link href={`/${lang}/p/${product.slug}`} className="flex flex-1 flex-col rounded-xl">
        <div className="relative aspect-[5/4] overflow-hidden rounded-xl bg-tint">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.title}
              fill
              sizes="(min-width:1280px) 190px, (min-width:1024px) 22vw, (min-width:640px) 30vw, 46vw"
              unoptimized
              priority={priority}
              className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-4xl font-semibold text-line">Q</div>
          )}
          {onSale && (
            <span className="tabular absolute bottom-1 left-[7px] flex h-[22px] items-center rounded-lg bg-sale px-2 text-sm font-medium leading-none text-white">
              −{product.discount}%
            </span>
          )}
          {product.badge && (
            <span className="absolute left-[7px] top-[7px] rounded-md bg-navy px-2 py-1 text-xs font-normal leading-none text-white">
              {product.badge}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-0.5 pt-2.5">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <span className="tabular text-[15px] font-medium leading-6 tracking-tight text-price">{formatPrice(product.price)}</span>
            {onSale && product.oldPrice && (
              <s className="tabular text-sm text-muted">{formatPrice(product.oldPrice)}</s>
            )}
          </div>
          <h3 className="mt-0.5 line-clamp-2 text-base leading-[1.3] text-ink">{product.title}</h3>
          <p className={`mt-auto flex items-center gap-1.5 pt-1 text-xs font-normal ${product.inStock ? "text-ok" : "text-muted"}`}>
            <span aria-hidden className={`h-1.5 w-1.5 rounded-full ${product.inStock ? "bg-ok" : "bg-muted"}`} />
            {product.inStock ? d.inStock : d.outOfStock}
          </p>
        </div>
      </Link>

      <FavoriteButton
        productId={product.id}
        addLabel={d.addToFavorites}
        removeLabel={d.removeFromFavorites}
        className="absolute right-[7px] top-[7px] !h-8 !w-8"
      />
    </article>
  );
}

export function ProductGrid({ children, dense = false }: { children: React.ReactNode; dense?: boolean }) {
  return (
    <div
      className={`grid grid-cols-2 gap-x-2.5 gap-y-5 sm:grid-cols-3 sm:gap-x-4 ${
        dense ? "lg:grid-cols-3 xl:grid-cols-4" : "lg:grid-cols-3 xl:grid-cols-4"
      }`}
    >
      {children}
    </div>
  );
}

export function ProductCardSkeleton() {
  return (
    <div aria-hidden>
      <div className="animate-shimmer aspect-[5/4] rounded-xl bg-tint" />
      <div className="space-y-2 pt-2.5">
        <div className="animate-shimmer h-5 w-24 rounded bg-page" />
        <div className="animate-shimmer h-4 w-full rounded bg-page" />
        <div className="animate-shimmer h-3 w-16 rounded bg-page" />
      </div>
    </div>
  );
}
