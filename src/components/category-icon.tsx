import { BedDouble, BedSingle, Cloud, Grid3x3, Layers, Layers2, Rows3, Warehouse, type LucideIcon, type LucideProps } from "lucide-react";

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

const ICONS: Record<CategoryIconKey, LucideIcon> = {
  korpe: Grid3x3,
  blankets: Layers,
  pillows: Cloud,
  bedding: BedDouble,
  bedspreads: Rows3,
  plaids: Layers2,
  mattresses: BedSingle,
  wholesale: Warehouse,
};

/** Category icons from Lucide (ISC licence). Unknown keys fall back to the quilt icon. */
export function CategoryIcon({ name, ...props }: { name: string } & LucideProps) {
  const Icon = ICONS[isCategoryIcon(name) ? name : "korpe"];
  return <Icon strokeWidth={1.75} {...props} />;
}
