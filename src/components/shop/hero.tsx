"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRightIcon, ChevronIcon, ChevronLeftIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { getDictionary, t } from "@/i18n/dictionaries";

const AUTOPLAY_MS = 5000;
/** Shown until the admin uploads banners of their own (Settings → Banners). */
const DEFAULT_BANNERS = ["/banner-1.webp", "/banner-2.webp", "/banner-3.webp"];

export function Hero({ lang, banners }: { lang: Locale; banners: string[] }) {
  const d = getDictionary(lang);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const slides = banners.length > 0 ? banners : DEFAULT_BANNERS;
  const count = slides.length;

  const go = useCallback((n: number) => setIndex((n + count) % Math.max(count, 1)), [count]);

  useEffect(() => {
    if (count < 2 || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setIndex((i) => (i + 1) % count), AUTOPLAY_MS);
    return () => window.clearTimeout(id);
  }, [index, count, paused]);

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label={d.siteName}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className="relative isolate overflow-hidden rounded-[17px] bg-navy text-white"
    >
      {slides.map((src, i) => (
        <Image
          key={src}
          src={src}
          alt=""
          fill
          sizes="(min-width:1560px) 1300px, 100vw"
          unoptimized
          priority={i === 0}
          className={`object-cover transition-opacity duration-500 ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
          aria-hidden={i !== index}
        />
      ))}
      {/* Legibility scrim for the copy: dark at the text side, clear toward the photo. */}
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(80_8_25/0.78)_0%,rgb(80_8_25/0.45)_42%,transparent_72%)] max-sm:bg-[linear-gradient(180deg,rgb(58_5_17/0.55),rgb(58_5_17/0.8))]" />

      <div className="relative flex min-h-[240px] flex-col justify-center gap-4 px-6 py-8 sm:px-12 lg:h-[250px] lg:min-h-0 lg:gap-[18px] lg:px-14 lg:py-0">
        <h1 className="max-w-[16ch] text-[27px] font-semibold leading-[1.1] tracking-[-0.01em] sm:max-w-[20ch] sm:text-[34px] lg:max-w-[10em] lg:text-[36px]">{d.heroTitle}</h1>
        <p className="max-w-[44ch] whitespace-pre-line text-base leading-[1.3] text-white sm:text-lg">{d.heroSubtitle}</p>
        <div className="mt-1">
          <Link
            href={`/${lang}/catalog`}
            className="press inline-flex h-11 items-center gap-3 rounded-[10px] bg-white px-6 text-[15px] font-medium text-ink hover:bg-tint"
          >
            {d.heroCta}
            <ArrowRightIcon width={20} height={20} strokeWidth={2.2} />
          </Link>
        </div>
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label={d.prevSlide}
            onClick={() => go(index - 1)}
            className="press absolute left-4 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink hover:bg-white sm:flex"
          >
            <ChevronLeftIcon width={22} height={22} strokeWidth={2.4} />
          </button>
          <button
            type="button"
            aria-label={d.nextSlide}
            onClick={() => go(index + 1)}
            className="press absolute right-4 top-1/2 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white text-ink hover:bg-white sm:flex"
          >
            <ChevronIcon width={22} height={22} strokeWidth={2.4} />
          </button>
          <div className="absolute bottom-[9px] left-1/2 flex -translate-x-1/2">
            {slides.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={t(d.slide, { n: i + 1 })}
                aria-current={i === index}
                onClick={() => go(i)}
                // 44px hit area around a 8px dot.
                className="group flex h-8 w-[21.5px] items-center justify-center"
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full transition-colors duration-200 ease-out ${
                    i === index ? "bg-white" : "bg-[#b9a0a6] group-hover:bg-[#e6d6da]"
                  }`}
                />
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
