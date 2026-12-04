import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { StoreLogo } from "@/components/logo";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { LangSwitcher } from "./lang-switcher";
import { phoneNumber, whatsappNumber } from "@/lib/client/whatsapp";
import { getCategories } from "@/lib/products";

const link = "w-fit text-xs text-muted transition-colors hover:text-brand";
const heading = "mb-2.5 text-sm font-semibold text-ink";

export async function Footer({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  const wa = whatsappNumber();
  const phone = phoneNumber();
  const categories = await getCategories(lang);

  return (
    <footer className="mt-auto border-t border-line bg-white">
      <div className="mx-auto grid max-w-[1560px] gap-7 px-4 py-7 sm:px-5 md:grid-cols-[1.6fr_1fr_1fr] lg:px-10">
        <div className="space-y-2.5">
          <StoreLogo compact />
          <p className="max-w-[34ch] whitespace-pre-line text-xs text-muted">{d.heroSubtitle}</p>
          <div className="flex flex-col items-start gap-1.5 pt-1">
            {wa && (
              <a href={`https://wa.me/${wa}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-xs font-medium text-ink hover:text-brand">
                <WhatsAppIcon width={16} height={16} className="text-[#1ea952]" />
                {d.writeWhatsApp}
              </a>
            )}
            {phone && (
              <a href={`tel:${phone}`} className="flex items-center gap-2 text-xs font-medium text-ink hover:text-brand">
                <PhoneIcon width={16} height={16} className="text-brand" />
                {phone}
              </a>
            )}
          </div>
        </div>

        <nav aria-label={d.catalog} className="flex flex-col gap-2">
          <h2 className={heading}>{d.catalog}</h2>
          <Link href={`/${lang}/catalog`} className={link}>{d.allProducts}</Link>
          {categories.slice(0, 5).map((c) => (
            <Link key={c.id} href={`/${lang}/catalog?category=${c.slug}`} className={link}>{c.name}</Link>
          ))}
        </nav>

        <nav aria-label="Qorpe" className="flex flex-col gap-2">
          <h2 className={heading}>{d.siteName}</h2>
          <Link href={`/${lang}/favorites`} className={link}>{d.favorites}</Link>
          <Link href={`/${lang}/cart`} className={link}>{d.cart}</Link>
          <LangSwitcher lang={lang} className="!h-auto !w-fit !rounded-none !px-0 !text-xs !font-normal !text-muted hover:!bg-transparent hover:!text-brand" />
        </nav>
      </div>
      <div className="mx-auto max-w-[1560px] px-4 pb-5 text-xs text-muted sm:px-5 lg:px-10">© Qorpe 2026</div>
    </footer>
  );
}
