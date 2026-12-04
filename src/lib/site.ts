import { LOCALES, type Locale } from "@/i18n/config";

/** Canonical public origin. Override with NEXT_PUBLIC_SITE_URL (no trailing slash needed) for staging. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://qorpe.kz").replace(/\/+$/, "");

export const OG_LOCALE: Record<Locale, string> = { ru: "ru_KZ", kk: "kk_KZ" };

/** Absolute URL for a site path or an already absolute URL (e.g. S3 image). */
export function absoluteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * Canonical + hreflang alternates for a locale-prefixed path.
 * `path` is the part after the locale, e.g. "" (home), "/catalog", "/p/some-slug".
 */
export function localeAlternates(lang: Locale, path = "") {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = `/${l}${path}`;
  languages["x-default"] = `/ru${path}`;
  return { canonical: `/${lang}${path}`, languages };
}
