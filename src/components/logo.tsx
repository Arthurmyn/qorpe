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

export function Logo({ className = "", tone = "brand" }: { className?: string; tone?: "brand" | "light" }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark className="h-8 w-8 shrink-0" />
      <span
        className={`text-[26px] font-extrabold leading-none tracking-[-0.035em] ${
          tone === "light" ? "text-white" : "text-brand"
        }`}
      >
        Qorpe
      </span>
    </span>
  );
}
