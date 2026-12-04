import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { CartView } from "@/components/shop/cart-view";

export default async function Page({ params }: PageProps<"/[lang]/cart">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <CartView lang={lang} />;
}
