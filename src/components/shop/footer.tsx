import Link from "next/link";
import type { Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Logo } from "@/components/logo";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { phoneNumber, whatsappNumber } from "@/lib/client/whatsapp";

export function Footer({ lang }: { lang: Locale }) {
  const d = getDictionary(lang);
  const wa = whatsappNumber();
  const phone = phoneNumber();

  return (
    <footer className="mt-auto bg-navy text-white">
      <div className="mx-auto grid max-w-[1400px] gap-8 px-4 py-9 sm:px-5 md:grid-cols-[1.3fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo tone="light" />
          <p className="max-w-[36ch] text-sm text-white/70">{d.heroSubtitle}</p>
        </div>
        <nav aria-label="Qorpe" className="flex flex-col gap-2 text-sm">
          <Link href={`/${lang}/catalog`} className="w-fit text-white/80 hover:text-white">{d.catalog}</Link>
          <Link href={`/${lang}/favorites`} className="w-fit text-white/80 hover:text-white">{d.favorites}</Link>
          <Link href={`/${lang}/cart`} className="w-fit text-white/80 hover:text-white">{d.cart}</Link>
        </nav>
        <div className="flex flex-col items-start gap-2.5 text-sm">
          {wa && (
            <a
              href={`https://wa.me/${wa}`}
              target="_blank"
              rel="noopener noreferrer"
              className="press flex h-11 items-center gap-2 rounded-xl bg-white px-4 font-semibold text-navy hover:bg-tint"
            >
              <WhatsAppIcon width={20} height={20} />
              {d.writeWhatsApp}
            </a>
          )}
          {phone && (
            <a href={`tel:${phone}`} className="press flex h-11 items-center gap-2 rounded-xl border border-white/25 px-4 font-semibold hover:bg-white/10">
              <PhoneIcon width={20} height={20} />
              {phone}
            </a>
          )}
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/55">© Qorpe</div>
    </footer>
  );
}
