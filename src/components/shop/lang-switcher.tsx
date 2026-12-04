"use client";

import { useRouter } from "next/navigation";
import type { Locale } from "@/i18n/config";

const LABEL: Record<Locale, string> = { ru: "RU", kk: "ҚАЗ" };

export function LangSwitcher({ lang, className = "" }: { lang: Locale; className?: string }) {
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
      className={`press h-10 rounded-xl px-2 text-sm font-semibold text-muted hover:bg-tint hover:text-brand ${className}`}
    >
      {LABEL[target]}
    </button>
  );
}
