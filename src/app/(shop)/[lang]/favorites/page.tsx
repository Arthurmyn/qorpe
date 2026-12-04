import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { FavoritesView } from "@/components/shop/favorites-view";

export default async function Page({ params }: PageProps<"/[lang]/favorites">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <FavoritesView lang={lang} />;
}
