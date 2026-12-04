import type { Metadata, Viewport } from "next";
import { notFound } from "next/navigation";
import { DEFAULT_LOCALE, LOCALES, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Header } from "@/components/shop/header";
import { Footer } from "@/components/shop/footer";
import { OG_LOCALE, SITE_URL } from "@/lib/site";
import "../../globals.css";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#7c031d" };

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const locale = isLocale(lang) ? lang : DEFAULT_LOCALE;
  const d = getDictionary(locale);
  const title = `${d.siteName}: ${d.heroTitle}`;
  return {
    metadataBase: new URL(SITE_URL),
    applicationName: d.siteName,
    title: { default: title, template: `%s | ${d.siteName}` },
    description: d.metaDescription,
    openGraph: {
      type: "website",
      siteName: d.siteName,
      title,
      description: d.metaDescription,
      locale: OG_LOCALE[locale],
      alternateLocale: Object.values(OG_LOCALE).filter((l) => l !== OG_LOCALE[locale]),
      images: [{ url: "/og-image.jpg", width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description: d.metaDescription, images: ["/og-image.jpg"] },
  };
}

export default async function ShopLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html lang={lang === "kk" ? "kk" : "ru"} className="h-full antialiased">
      <body className="theme-shop flex min-h-full flex-col">
        <a
          href="#content"
          className="sr-only z-50 rounded-lg bg-brand px-4 py-2 font-normal text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          {getDictionary(lang).skipToContent}
        </a>
        <Header lang={lang} />
        <main id="content" className="mx-auto w-full max-w-[1560px] flex-1 px-3 pb-12 pt-4 sm:px-[21px] lg:pt-[26px]">
          {children}
        </main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}
