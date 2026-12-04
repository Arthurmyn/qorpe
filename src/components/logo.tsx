import Image from "next/image";
import type { SVGProps } from "react";

/** Original Qorpe mark: a quilted diamond (korpe = quilted blanket) inside a rounded tile. */
export function LogoMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden {...props}>
      <rect width="32" height="32" rx="9" fill="#0755C9" />
      <path d="M16 6.5 25.5 16 16 25.5 6.5 16 16 6.5Z" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinejoin="round" />
      <path d="M11 11l10 10M21 11 11 21" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" opacity="0.75" />
    </svg>
  );
}

/** Compact logo for the admin: same ornament and serif wordmark as the storefront. */
export function Logo({ className = "", tone = "brand" }: { className?: string; tone?: "brand" | "light" }) {
  return <StoreLogo className={className} tone={tone} compact />;
}

/**
 * Storefront logo: the brand ornament (public/logo-mark-128.png) next to a serif wordmark.
 * `tone="light"` is for dark backgrounds (footer).
 */
export function StoreLogo({ className = "", tone = "brand", compact = false }: { className?: string; tone?: "brand" | "light"; compact?: boolean }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <span className={tone === "light" ? "shrink-0 rounded-lg bg-white p-1" : "shrink-0"}>
        <Image
          src="/logo-mark-128.png"
          alt=""
          width={59}
          height={59}
          priority
          className={`object-contain ${compact ? "h-8 w-8" : "h-[42px] w-[42px] max-lg:h-8 max-lg:w-8"}`}
        />
      </span>
      <span
        className={`font-sans font-semibold leading-none tracking-[-0.03em] ${
          compact ? "text-[22px]" : "text-[30px] max-lg:text-[24px]"
        } ${
          tone === "light" ? "text-white" : "text-brand"
        }`}
      >
        Qorpe
      </span>
    </span>
  );
}
