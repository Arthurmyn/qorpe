"use client";

import { useRouter } from "next/navigation";
import type { Locale } from "@/i18n/config";

const LABEL: Record<Locale, string> = { ru: "RU", kk: "ҚАЗ" };

export function LangSwitcher({ lang }: { lang: Locale }) {
  const router = useRouter();
  const target: Locale = lang === "ru" ? "kk" : "ru";

  function switchLang() {
    const rest = window.location.pathname.replace(/^\/(ru|kk)(?=\/|$)/, "");
    document.cookie = `lang=${target}; path=/; max-age=31536000; samesite=lax`;
    router.push(`/${target}${rest}${window.location.search}`);
  }

  return (
    <button
      type="button"
      onClick={switchLang}
      aria-label={`${LABEL[target]}`}
      className="press h-10 rounded-xl px-2 text-sm font-bold text-muted hover:bg-tint hover:text-brand"
    >
      {LABEL[target]}
    </button>
  );
}
