import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckIcon, WhatsAppIcon } from "@/components/icons";
import { ClearCart } from "@/components/shop/clear-cart";
import { isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { whatsappLink } from "@/lib/client/whatsapp";
import { getContacts } from "@/lib/settings";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { imageUrl } from "@/lib/storage";

// The confirmation URL contains an unguessable token; it must not be indexed or cached.
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function OrderPage({ params }: PageProps<"/[lang]/order/[token]">) {
  return (
    <Suspense fallback={<div aria-hidden className="animate-shimmer mx-auto h-96 max-w-2xl rounded-2xl border border-line bg-white" />}>
      <Confirmation params={params} />
    </Suspense>
  );
}

async function Confirmation({ params }: Pick<PageProps<"/[lang]/order/[token]">, "params">) {
  const { lang, token } = await params;
  if (!isLocale(lang) || !/^[A-Za-z0-9_-]{8,32}$/.test(token)) notFound();
  const d = getDictionary(lang);

  // Only what the customer already knows: items and total. Contact/address stay private.
  const order = await db.order.findUnique({
    where: { token },
    select: { id: true, total: true, items: { select: { title: true, size: true, price: true, qty: true, imageKey: true } } },
  });
  if (!order) notFound();

  const number = `Q-${String(order.id).padStart(4, "0")}`;
  const message = [
    `${d.orderGreeting} ${d.orderNumber} ${number}`,
    "",
    ...order.items.map(
      (i, n) => `${n + 1}. ${i.title}${i.size ? ` (${i.size})` : ""}: ${i.qty} × ${formatPrice(i.price)}`,
    ),
    "",
    `${d.orderTotal}: ${formatPrice(order.total)}`,
  ].join("\n");
  const wa = whatsappLink((await getContacts()).whatsapp, message);

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-line bg-white p-6 text-center sm:p-9">
      <ClearCart />
      <span className="animate-pop mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-ok text-white">
        <CheckIcon width={34} height={34} />
      </span>
      <h1 className="display-lg mt-5">{d.orderAccepted}</h1>
      <p className="tabular mt-1 text-muted">
        {d.orderNumber}: <span className="font-medium text-ink">{number}</span>
      </p>
      <p className="mx-auto mt-3 max-w-[46ch] text-ink">{d.orderSuccessText}</p>

      <ul className="mt-6 divide-y divide-line rounded-xl border border-line text-left">
        {order.items.map((i, n) => (
          <li key={n} className="flex items-center gap-3 p-3">
            <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg bg-page">
              {i.imageKey && <Image src={imageUrl(i.imageKey)} alt="" fill sizes="44px" unoptimized className="object-cover" />}
            </div>
            <div className="min-w-0 flex-1 text-sm">
              <p className="line-clamp-2 font-normal">{i.title}</p>
              <p className="tabular text-muted">{i.size ? `${i.size} · ` : ""}{i.qty} × {formatPrice(i.price)}</p>
            </div>
            <p className="tabular text-sm font-medium">{formatPrice(i.price * i.qty)}</p>
          </li>
        ))}
        <li className="tabular flex items-baseline justify-between p-3 text-lg font-medium">
          <span>{d.total}</span>
          <span>{formatPrice(order.total)}</span>
        </li>
      </ul>

      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="press flex h-12 items-center justify-center gap-2 rounded-xl bg-[#1ea952] px-6 font-normal text-white hover:brightness-95">
            <WhatsAppIcon width={22} height={22} />
            {d.sendWhatsApp}
          </a>
        )}
        <Link href={`/${lang}`} className="press flex h-12 items-center justify-center rounded-xl border border-line px-6 font-normal hover:border-brand hover:text-brand">
          {d.backToShop}
        </Link>
      </div>
    </div>
  );
}
