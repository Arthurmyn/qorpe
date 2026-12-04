"use client";

import { useRouter } from "next/navigation";
import { GlobeIcon } from "@/components/icons";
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
      className={`press inline-flex h-10 items-center gap-1.5 rounded-xl border border-line bg-white px-3 text-sm font-medium text-ink hover:border-brand hover:text-brand ${className}`}
    >
      <GlobeIcon width={17} height={17} />
      {LABEL[target]}
    </button>
  );
}
