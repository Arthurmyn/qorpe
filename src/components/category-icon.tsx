import type { SVGProps } from "react";

export const CATEGORY_ICONS = {
  korpe: "Корпе",
  blankets: "Одеяла",
  pillows: "Подушки",
  bedding: "Постельное бельё",
  bedspreads: "Покрывала",
  plaids: "Пледы",
  mattresses: "Матрасы",
  wholesale: "Опт",
} as const;

export type CategoryIconKey = keyof typeof CATEGORY_ICONS;

export function isCategoryIcon(value: string): value is CategoryIconKey {
  return value in CATEGORY_ICONS;
}

const base = {
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

/** One drawn set: 24px grid, 1.75 stroke, rounded joins. Unknown keys fall back to the quilt icon. */
export function CategoryIcon({ name, ...props }: { name: string } & SVGProps<SVGSVGElement>) {
  const key: CategoryIconKey = isCategoryIcon(name) ? name : "korpe";
  return (
    <svg {...base} {...props}>
      {PATHS[key]}
    </svg>
  );
}

const PATHS: Record<CategoryIconKey, React.ReactNode> = {
  // Quilted blanket: rounded sheet with a diamond stitch lattice.
  korpe: (
    <>
      <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
      <path d="M12 4.5 3.5 12 12 19.5 20.5 12 12 4.5ZM7.8 8.3l8.4 7.4M16.2 8.3l-8.4 7.4" />
    </>
  ),
  // Duvet: soft rolled bundle with a band.
  blankets: (
    <>
      <path d="M4 9.5c0-2 1.6-3.5 3.6-3.5h8.8c2 0 3.6 1.5 3.6 3.5v5c0 2-1.6 3.5-3.6 3.5H7.6C5.6 18 4 16.5 4 14.5v-5Z" />
      <path d="M9 6v12M15 6v12" />
    </>
  ),
  pillows: (
    <>
      <path d="M5.5 6.5c4-1.3 9-1.3 13 0 1 3.5 1 7.5 0 11-4 1.3-9 1.3-13 0-1-3.5-1-7.5 0-11Z" />
      <path d="M5.5 6.5l2 2M18.5 6.5l-2 2M5.5 17.5l2-2M18.5 17.5l-2-2" />
    </>
  ),
  bedding: (
    <>
      <path d="M3.5 19V6M3.5 15h17v4M20.5 15v-3a2.5 2.5 0 0 0-2.5-2.5H11V15" />
      <rect x="5.5" y="9.5" width="4" height="3" rx="1.2" />
    </>
  ),
  bedspreads: (
    <>
      <path d="M3.5 8.5 12 5l8.5 3.5v3L12 15l-8.5-3.5v-3Z" />
      <path d="M3.5 11.5v3L12 18l8.5-3.5v-3M12 15v3" />
    </>
  ),
  plaids: (
    <>
      <rect x="4" y="4.5" width="16" height="12" rx="1.5" />
      <path d="M4 9h16M9.3 4.5v12M14.7 4.5v12M7 16.5v3.5M12 16.5v3.5M17 16.5v3.5" />
    </>
  ),
  mattresses: (
    <>
      <rect x="3.5" y="8" width="17" height="8" rx="2.2" />
      <path d="M7 8v8M12 8v8M17 8v8M6 19.5h.01M18 19.5h.01" />
    </>
  ),
  wholesale: (
    <>
      <path d="M3.5 10 8 8l4.5 2v5L8 17l-4.5-2v-5ZM8 12v5M3.5 10 8 12l4.5-2" />
      <path d="M12.5 12.5 17 10.5l3.5 1.6v4.4L17 18l-4.5-2" />
    </>
  ),
};
