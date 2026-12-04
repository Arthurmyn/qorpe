import { requireAdmin } from "@/lib/auth";
import { notFound } from "next/navigation";
import { ProductForm, type ProductFormValues } from "@/components/admin/product-form";
import { PageHeader } from "@/components/admin/ui";
import { db } from "@/lib/db";
import { imageUrl } from "@/lib/storage";

export const metadata = { title: "Редактирование товара" };

function parseArray<T>(raw: string): T[] {
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? (v as T[]) : [];
  } catch {
    console.error("[admin] corrupt JSON column", raw.slice(0, 80));
    return [];
  }
}

export default async function EditProductPage({ params }: PageProps<"/aikerrim/products/[id]">) {
  await requireAdmin();
  const { id: idRaw } = await params;
  const id = Number.parseInt(idRaw, 10);
  if (!Number.isSafeInteger(id)) notFound();

  const [product, categories] = await Promise.all([
    db.product.findUnique({ where: { id }, include: { images: { orderBy: { position: "asc" } } } }),
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, nameRu: true } }),
  ]);
  if (!product) notFound();

  const initial: ProductFormValues = {
    id: product.id,
    titleRu: product.titleRu,
    titleKk: product.titleKk,
    descriptionRu: product.descriptionRu,
    descriptionKk: product.descriptionKk,
    price: String(product.price),
    oldPrice: product.oldPrice ? String(product.oldPrice) : "",
    stock: String(product.stock),
    categoryId: String(product.categoryId),
    badge: product.badge ?? "",
    material: product.material,
    materialKk: product.materialKk,
    color: product.color,
    colorKk: product.colorKk,
    density: product.density,
    weight: product.weight,
    published: product.published,
    sizes: parseArray<string>(product.sizes).join(", "),
    attributes: parseArray<ProductFormValues["attributes"][number]>(product.attributes),
    images: product.images.map((i) => ({ key: i.key, url: imageUrl(i.key) })),
  };

  return (
    <div>
      <PageHeader title="Редактирование товара" description={product.titleRu} />
      <ProductForm initial={initial} categories={categories} />
    </div>
  );
}
