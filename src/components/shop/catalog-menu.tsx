"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CategoryIcon } from "@/components/category-icon";
import { ChevronIcon, CloseIcon, LayersIcon, SlidersIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import type { CategoryData } from "@/lib/products";

/** Catalog button: opens a left-hand category panel under the header, the rest of the page is dimmed. */
export function CatalogMenu({
  lang,
  categories,
  label,
  allLabel,
}: {
  lang: Locale;
  categories: CategoryData[];
  label: string;
  allLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(68);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const close = useCallback(() => setOpen(false), []);

  function toggle() {
    if (!open) {
      const header = buttonRef.current?.closest("header");
      if (header) setTop(Math.round(header.getBoundingClientRect().bottom));
    }
    setOpen((v) => !v);
  }

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    panelRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const row = "flex items-center gap-4 rounded-xl px-3 py-2.5 text-[15px] text-ink hover:bg-page";

  return (
    <div>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={label}
        onClick={toggle}
        className="press flex h-11 items-center gap-3 rounded-[12px] bg-brand px-3.5 text-[15px] font-normal text-white hover:bg-brand-dark sm:px-4 lg:h-[40px] lg:w-[116px] lg:justify-center lg:px-0"
      >
        {open ? <CloseIcon width={22} height={22} /> : <SlidersIcon width={22} height={22} />}
        <span className="hidden sm:inline">{label}</span>
      </button>

      {open && (
        <>
          <div onClick={close} aria-hidden className="animate-fade-in fixed inset-x-0 bottom-0 z-40 bg-navy/45" style={{ top }} />
          <nav
            ref={panelRef}
            tabIndex={-1}
            aria-label={label}
            style={{ top }}
            className="animate-menu-in fixed bottom-0 left-0 z-50 w-full overflow-y-auto bg-white px-3 py-4 outline-none sm:w-[360px] sm:rounded-tr-2xl sm:px-4 sm:shadow-[0_12px_32px_-8px_rgba(0,0,0,0.25)]"
          >
            <ul className="space-y-0.5">
              <li>
                <Link href={`/${lang}/catalog`} onClick={close} className={`${row} text-brand`}>
                  <LayersIcon width={24} height={24} />
                  <span className="flex-1">{allLabel}</span>
                </Link>
              </li>
              {categories.map((c) => (
                <li key={c.id}>
                  <Link href={`/${lang}/catalog?category=${c.slug}`} onClick={close} className={row}>
                    <CategoryIcon name={c.icon} width={24} height={24} strokeWidth={1.4} className="shrink-0 text-muted" />
                    <span className="flex-1">{c.name}</span>
                    <ChevronIcon width={16} height={16} className="text-muted" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </>
      )}
    </div>
  );
}
