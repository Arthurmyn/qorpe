import { notFound } from "next/navigation";
import { isLocale } from "@/i18n/config";
import { CheckoutView } from "@/components/shop/checkout-view";

export default async function CheckoutPage({ params }: PageProps<"/[lang]/checkout">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  return <CheckoutView lang={lang} />;
}
