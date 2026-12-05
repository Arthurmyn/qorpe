import Image from "next/image";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";

export function Clients({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  const items = [
    { src: "/clients/guesthouses.webp", label: d.client1 },
    { src: "/clients/dormitories.webp", label: d.client2 },
    { src: "/clients/shops.webp", label: d.client3 },
    { src: "/clients/kindergartens.webp", label: d.client4 },
  ];
  return (
    <section aria-labelledby="clients-heading">
      <h2 id="clients-heading" className="mb-3 text-2xl font-medium leading-[34px] tracking-[-0.01em] sm:text-[28px] lg:mb-[18px]">
        {d.clientsTitle}
      </h2>
      <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {items.map(({ src, label }) => (
          <li key={src}>
            <div className="relative aspect-[5/4] overflow-hidden rounded-2xl bg-[#f6f5f6]">
              <Image src={src} alt="" fill sizes="(min-width: 1024px) 22vw, 46vw" className="object-cover" />
            </div>
            <p className="mt-2 text-[15px] font-medium">{label}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
