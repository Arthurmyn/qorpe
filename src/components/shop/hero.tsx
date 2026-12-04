"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRightIcon, ChevronIcon, ChevronLeftIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { getDictionary, t } from "@/i18n/dictionaries";

const AUTOPLAY_MS = 6000;

/** Quilted-fabric pattern: the korpe stitch lattice, drawn, no photography needed. */
function QuiltPattern() {
  return (
    <svg aria-hidden className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
      <defs>
        <pattern id="quilt" width="72" height="72" patternUnits="userSpaceOnUse" patternTransform="rotate(0)">
          <path d="M36 0 72 36 36 72 0 36Z" fill="none" stroke="#fff" strokeOpacity="0.16" strokeWidth="1.5" />
          <path d="M0 0 36 36 0 72M72 0 36 36 72 72" fill="none" stroke="#fff" strokeOpacity="0.07" strokeWidth="1" />
          <circle cx="36" cy="36" r="1.8" fill="#fff" fillOpacity="0.28" />
        </pattern>
        <linearGradient id="quilt-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0.25" stopColor="#0b2348" stopOpacity="1" />
          <stop offset="0.75" stopColor="#0b2348" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="100%" height="100%" fill="#0755c9" fillOpacity="0.55" />
      <rect width="100%" height="100%" fill="url(#quilt)" />
      <rect width="100%" height="100%" fill="url(#quilt-fade)" />
    </svg>
  );
}

export function Hero({ lang, banners }: { lang: Locale; banners: string[] }) {
  const d = getDictionary(lang);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const count = banners.length;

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
      className="relative isolate overflow-hidden rounded-2xl bg-navy text-white sm:rounded-3xl"
    >
      {count === 0 ? (
        <QuiltPattern />
      ) : (
        <>
          {banners.map((src, i) => (
            <Image
              key={src}
              src={src}
              alt=""
              fill
              sizes="(min-width:1400px) 1360px, 100vw"
              unoptimized
              priority={i === 0}
              className={`object-cover transition-opacity duration-500 ease-out ${i === index ? "opacity-100" : "opacity-0"}`}
              aria-hidden={i !== index}
            />
          ))}
          {/* Legibility scrim for the copy: solid navy at the text side, clear toward the photo. */}
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgb(11_35_72/0.92)_0%,rgb(11_35_72/0.78)_38%,rgb(11_35_72/0.1)_80%)] max-sm:bg-[linear-gradient(180deg,rgb(11_35_72/0.6),rgb(11_35_72/0.9))]" />
        </>
      )}

      <div className="relative flex min-h-[260px] flex-col justify-center gap-4 px-6 py-9 sm:min-h-[320px] sm:px-12 lg:min-h-[340px]">
        <h1 className="display-xl max-w-[16ch] sm:max-w-[20ch]">{d.heroTitle}</h1>
        <p className="max-w-[44ch] text-base text-white/85 sm:text-lg">{d.heroSubtitle}</p>
        <div className="mt-1">
          <Link
            href={`/${lang}/catalog`}
            className="press inline-flex h-12 items-center gap-2 rounded-xl bg-white px-6 font-semibold text-navy hover:bg-tint"
          >
            {d.heroCta}
            <ArrowRightIcon width={18} height={18} />
          </Link>
        </div>
      </div>

      {count > 1 && (
        <>
          <button
            type="button"
            aria-label={d.prevSlide}
            onClick={() => go(index - 1)}
            className="press absolute left-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy hover:bg-white sm:flex"
          >
            <ChevronLeftIcon width={22} height={22} />
          </button>
          <button
            type="button"
            aria-label={d.nextSlide}
            onClick={() => go(index + 1)}
            className="press absolute right-3 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-navy hover:bg-white sm:flex"
          >
            <ChevronIcon width={22} height={22} />
          </button>
          <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
            {banners.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={t(d.slide, { n: i + 1 })}
                aria-current={i === index}
                onClick={() => go(i)}
                // 44px hit area around a 8px dot.
                className="group flex h-8 w-6 items-center justify-center"
              >
                <span
                  className={`h-2 rounded-full transition-[width,background-color] duration-200 ease-out ${
                    i === index ? "w-6 bg-white" : "w-2 bg-white/50 group-hover:bg-white/80"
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
