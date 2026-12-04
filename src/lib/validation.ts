import { z } from "zod";
import { IMAGE_KEY_PATTERN } from "@/lib/storage-keys";

const attributeSchema = z.object({
  nameRu: z.string().trim().max(80),
  nameKk: z.string().trim().max(80),
  valueRu: z.string().trim().max(200),
  valueKk: z.string().trim().max(200),
});

const optionalInt = (max: number) =>
  z.preprocess(
    (v) => (v === "" || v === null || v === undefined ? null : Number(v)),
    z.number().int().min(1).max(max).nullable(),
  );

export const productSchema = z
  .object({
    titleRu: z.string().trim().min(2, "Введите название (рус)").max(200),
    titleKk: z.string().trim().max(200),
    descriptionRu: z.string().trim().max(5000),
    descriptionKk: z.string().trim().max(5000),
    price: z.coerce.number().int("Цена — целое число").min(1, "Цена должна быть больше 0").max(100_000_000),
    oldPrice: optionalInt(100_000_000),
    stock: z.coerce.number().int().min(0, "Остаток не может быть отрицательным").max(1_000_000),
    categoryId: z.coerce.number().int("Выберите категорию").min(1, "Выберите категорию"),
    badge: z.string().trim().max(30).transform((v) => v || null),
    material: z.string().trim().max(60),
    materialKk: z.string().trim().max(60),
    color: z.string().trim().max(60),
    colorKk: z.string().trim().max(60),
    density: z.string().trim().max(40),
    weight: z.string().trim().max(40),
    published: z.boolean(),
    sizes: z.array(z.string().trim().min(1).max(40)).max(30),
    attributes: z.array(attributeSchema).max(30),
    images: z.array(z.string().regex(IMAGE_KEY_PATTERN, "Некорректный файл изображения")).max(10),
  })
  .refine((p) => p.oldPrice === null || p.oldPrice > p.price, {
    path: ["oldPrice"],
    message: "Старая цена должна быть больше текущей",
  })
  .refine((p) => !p.published || p.images.length > 0, {
    path: ["images"],
    message: "Для публикации добавьте хотя бы одно фото",
  });

export type ProductInput = z.infer<typeof productSchema>;

export const categorySchema = z.object({
  nameRu: z.string().trim().min(2, "Введите название (рус)").max(80),
  nameKk: z.string().trim().max(80),
  sortOrder: z.coerce.number().int().min(0).max(10_000).default(0),
  icon: z.string().max(20).default(""),
});

export const ORDER_STATUSES = ["NEW", "CONFIRMED", "SHIPPED", "COMPLETED", "CANCELLED"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export const isOrderStatus = (v: string): v is OrderStatus => (ORDER_STATUSES as readonly string[]).includes(v);

/** Digits only; 8XXXXXXXXXX -> 7XXXXXXXXXX; 10 digits assumed Kazakhstan (+7). null when implausible. */
export function normalizePhone(input: string): string | null {
  let digits = input.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("8")) digits = `7${digits.slice(1)}`;
  if (digits.length === 10) digits = `7${digits}`;
  return digits.length >= 11 && digits.length <= 15 ? digits : null;
}

export const orderItemSchema = z.object({
  id: z.number().int().positive(),
  size: z.string().trim().max(40).nullable(),
  qty: z.number().int().min(1).max(99),
});

export const orderSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(30),
  city: z.string().trim().max(80),
  address: z.string().trim().min(5).max(300),
  comment: z.string().trim().max(500),
  items: z.array(orderItemSchema).min(1).max(50),
});
