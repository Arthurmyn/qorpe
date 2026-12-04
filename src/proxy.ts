import { NextResponse, type NextRequest } from "next/server";
import { DEFAULT_LOCALE, isLocale, type Locale } from "@/i18n/config";

// Storefront URLs are locale-prefixed (/ru/..., /kk/...). Redirect bare paths using the
// `lang` cookie (set by the language switcher), then Accept-Language, then Russian.
function detectLocale(request: NextRequest): Locale {
  const cookie = request.cookies.get("lang")?.value;
  if (cookie && isLocale(cookie)) return cookie;
  const accept = request.headers.get("accept-language")?.toLowerCase() ?? "";
  const preferred = accept.split(",").map((part) => part.trim().slice(0, 2));
  for (const code of preferred) {
    if (isLocale(code)) return code;
  }
  return DEFAULT_LOCALE;
}

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = `/${detectLocale(request)}${url.pathname === "/" ? "" : url.pathname}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip locale-prefixed paths, the admin panel, API, uploads, Next internals and anything with a file extension.
  matcher: ["/((?!ru(?:/|$)|kk(?:/|$)|aikerrim|api|uploads|_next|.*\\..*).*)"],
};
