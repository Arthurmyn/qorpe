import { NextResponse, type NextRequest } from "next/server";
import { isLocale } from "@/i18n/config";
import { getProductsByIds } from "@/lib/products";

const MAX_IDS = 50;

// Fresh public product data for ids kept in the browser (favourites, cart).
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const lang = searchParams.get("lang") ?? "ru";
  if (!isLocale(lang)) return NextResponse.json({ error: "Invalid lang" }, { status: 400 });

  const ids = (searchParams.get("ids") ?? "")
    .split(",")
    .map((s) => Number.parseInt(s, 10))
    .filter((n) => Number.isSafeInteger(n) && n > 0)
    .slice(0, MAX_IDS);

  const products = await getProductsByIds(lang, ids);
  return NextResponse.json({ products });
}
