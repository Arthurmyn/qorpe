import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DEFAULT_LOCALE, LOCALES, isLocale } from "@/i18n/config";
import { getDictionary } from "@/i18n/dictionaries";
import { Header } from "@/components/shop/header";
import { Footer } from "@/components/shop/footer";
import "../../globals.css";

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  const d = getDictionary(isLocale(lang) ? lang : DEFAULT_LOCALE);
  return {
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: `${d.siteName}: ${d.catalog}`, template: `%s | ${d.siteName}` },
    description: d.metaDescription,
  };
}

export default async function ShopLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();

  return (
    <html lang={lang === "kk" ? "kk" : "ru"} className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a
          href="#content"
          className="sr-only z-50 rounded-lg bg-brand px-4 py-2 font-semibold text-white focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          {getDictionary(lang).skipToContent}
        </a>
        <Header lang={lang} />
        <main id="content" className="mx-auto w-full max-w-[1400px] flex-1 px-3 pb-12 pt-4 sm:px-5 sm:pt-5">
          {children}
        </main>
        <Footer lang={lang} />
      </body>
    </html>
  );
}
