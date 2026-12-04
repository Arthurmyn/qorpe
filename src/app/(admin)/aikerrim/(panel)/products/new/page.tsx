import { requireAdmin } from "@/lib/auth";
import { ProductForm, EMPTY_PRODUCT } from "@/components/admin/product-form";
import { EmptyState, PageHeader, Panel, ui } from "@/components/admin/ui";
import { db } from "@/lib/db";
import Link from "next/link";

export const metadata = { title: "Новый товар" };

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    select: { id: true, nameRu: true },
  });

  if (categories.length === 0) {
    return (
      <>
        <PageHeader title="Новый товар" />
        <Panel>
          <EmptyState
            title="Сначала создайте категорию"
            description="Каждый товар относится к категории. Можно добавить стандартный набор одной кнопкой."
            action={<Link href="/aikerrim/categories" className={ui.primary}>Перейти к категориям</Link>}
          />
        </Panel>
      </>
    );
  }

  return (
    <div>
      <PageHeader title="Новый товар" description="После публикации товар сразу появится на сайте" />
      <ProductForm initial={EMPTY_PRODUCT} categories={categories} />
    </div>
  );
}
