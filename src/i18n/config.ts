export const LOCALES = ["ru", "kk"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "ru";

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/** Pick the Russian or Kazakh variant of a field, falling back to Russian when Kazakh is empty. */
export function pick(lang: Locale, ru: string, kk: string): string {
  return lang === "kk" && kk.trim() ? kk : ru;
}
