import Image from "next/image";
import Link from "next/link";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { EmptyState, Notice, PageHeader, Pagination, Panel, PublishPill, first, ui } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { normalizeSearch } from "@/lib/slug";
import { imageUrl } from "@/lib/storage";
import { deleteProduct, togglePublished } from "../../actions";

export const metadata = { title: "Товары" };

const PAGE_SIZE = 25;
const STATUSES = [
  ["", "Все статусы"],
  ["published", "Опубликованные"],
  ["draft", "Черновики"],
  ["out", "Нет в наличии"],
] as const;

export default async function AdminProductsPage({ searchParams }: PageProps<"/aikerrim/products">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = normalizeSearch(first(sp.q) ?? "").slice(0, 100);
  const status = STATUSES.some(([v]) => v === first(sp.status)) ? (first(sp.status) ?? "") : "";
  const categoryId = Number.parseInt(first(sp.category) ?? "", 10);
  const page = Math.max(1, Number.parseInt(first(sp.page) ?? "1", 10) || 1);

  const where = {
    ...(q ? { searchText: { contains: q } } : {}),
    ...(Number.isSafeInteger(categoryId) ? { categoryId } : {}),
    ...(status === "published" ? { published: true } : {}),
    ...(status === "draft" ? { published: false } : {}),
    ...(status === "out" ? { stock: 0 } : {}),
  };

  const [products, total, categories] = await Promise.all([
    db.product.findMany({
      where,
      include: { category: true, images: { orderBy: { position: "asc" }, take: 1 } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    db.product.count({ where }),
    db.category.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }], select: { id: true, nameRu: true } }),
  ]);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const filtered = Boolean(q || status || Number.isSafeInteger(categoryId));
  const pageHref = (n: number) => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (Number.isSafeInteger(categoryId)) params.set("category", String(categoryId));
    params.set("page", String(n));
    return `/aikerrim/products?${params}`;
  };

  return (
    <div>
      <PageHeader
        title="Товары"
        description={`${total} ${filtered ? "по фильтру" : "в каталоге"}`}
        actions={
          <Link href="/aikerrim/products/new" className={ui.primary}>
            + Добавить товар
          </Link>
        }
      />

      {first(sp.error) === "no-images" && (
        <Notice>Нельзя опубликовать товар без фото. Откройте товар и добавьте изображение.</Notice>
      )}

      <form role="search" className="mb-4 grid gap-2 sm:grid-cols-[1fr_200px_180px_auto]">
        <input name="q" defaultValue={q} placeholder="Поиск по названию, материалу, категории" aria-label="Поиск" className={ui.input} />
        <select name="category" defaultValue={Number.isSafeInteger(categoryId) ? String(categoryId) : ""} aria-label="Категория" className={ui.input}>
          <option value="">Все категории</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.nameRu}</option>
          ))}
        </select>
        <select name="status" defaultValue={status} aria-label="Статус" className={ui.input}>
          {STATUSES.map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <div className="flex gap-2">
          <button className={ui.secondary}>Найти</button>
          {filtered && <Link href="/aikerrim/products" className={ui.ghost}>Сбросить</Link>}
        </div>
      </form>

      <Panel flush>
        {products.length === 0 ? (
          <EmptyState
            title={filtered ? "Ничего не найдено" : "Товаров пока нет"}
            description={filtered ? "Измените поиск или сбросьте фильтры." : "Добавьте первый товар, и он сразу появится на сайте после публикации."}
            action={!filtered && <Link href="/aikerrim/products/new" className={ui.primary}>+ Добавить товар</Link>}
          />
        ) : (
          <>
            <table className="hidden w-full text-sm md:table">
              <thead className="border-b border-line bg-page/60">
                <tr>
                  <th className={ui.th}>Товар</th>
                  <th className={ui.th}>Категория</th>
                  <th className={ui.th}>Цена</th>
                  <th className={ui.th}>Остаток</th>
                  <th className={ui.th}>Статус</th>
                  <th className={ui.th}><span className="sr-only">Действия</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {products.map((p) => (
                  <tr key={p.id} className="transition-colors hover:bg-page/50">
                    <td className={ui.td}>
                      <div className="flex items-center gap-3">
                        <Thumb imageKey={p.images[0]?.key} />
                        <Link href={`/aikerrim/products/${p.id}`} className="line-clamp-2 max-w-[220px] font-normal text-navy hover:text-brand">
                          {p.titleRu}
                        </Link>
                      </div>
                    </td>
                    <td className={`${ui.td} text-muted`}>{p.category.nameRu}</td>
                    <td className={`${ui.td} tabular whitespace-nowrap`}>
                      <span className="font-normal text-navy">{formatPrice(p.price)}</span>
                      {p.oldPrice && p.oldPrice > p.price && (
                        <span className="ml-2 text-xs text-muted line-through">{formatPrice(p.oldPrice)}</span>
                      )}
                    </td>
                    <td className={`${ui.td} tabular ${p.stock === 0 ? "font-normal text-sale" : ""}`}>{p.stock === 0 ? "Нет" : p.stock}</td>
                    <td className={ui.td}><PublishPill published={p.published} /></td>
                    <td className={`${ui.td} whitespace-nowrap`}>
                      <RowActions id={p.id} title={p.titleRu} published={p.published} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <ul className="divide-y divide-line md:hidden">
              {products.map((p) => (
                <li key={p.id} className="p-3">
                  <div className="flex gap-3">
                    <Thumb imageKey={p.images[0]?.key} />
                    <div className="min-w-0 flex-1">
                      <Link href={`/aikerrim/products/${p.id}`} className="line-clamp-2 text-sm font-normal text-navy">{p.titleRu}</Link>
                      <p className="mt-0.5 text-xs text-muted">{p.category.nameRu}</p>
                      <p className="tabular mt-1 text-sm">
                        <span className="font-normal text-navy">{formatPrice(p.price)}</span>
                        {p.oldPrice && p.oldPrice > p.price && <span className="ml-2 text-xs text-muted line-through">{formatPrice(p.oldPrice)}</span>}
                      </p>
                      <p className="mt-1.5 flex items-center gap-2 text-xs">
                        <PublishPill published={p.published} />
                        <span className={`tabular ${p.stock === 0 ? "font-normal text-sale" : "text-muted"}`}>
                          {p.stock === 0 ? "Нет в наличии" : `Остаток: ${p.stock}`}
                        </span>
                      </p>
                    </div>
                  </div>
                  <div className="mt-2 flex justify-end">
                    <RowActions id={p.id} title={p.titleRu} published={p.published} />
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Panel>

      <Pagination page={page} pages={pages} href={pageHref} />
    </div>
  );
}

function Thumb({ imageKey }: { imageKey?: string }) {
  return (
    <div className="relative h-14 w-11 shrink-0 overflow-hidden rounded-lg border border-line bg-tint">
      {imageKey && <Image src={imageUrl(imageKey)} alt="" fill sizes="44px" unoptimized className="object-cover" />}
    </div>
  );
}

function RowActions({ id, title, published }: { id: number; title: string; published: boolean }) {
  return (
    <div className="flex flex-wrap items-center justify-end gap-0.5 md:flex-nowrap">
      <Link href={`/aikerrim/products/${id}`} className={`${ui.ghost} !px-2`}>Изменить</Link>
      <form action={togglePublished}>
        <input type="hidden" name="id" value={id} />
        <button className={`${ui.ghost} !px-2`}>{published ? "Снять" : "Опубликовать"}</button>
      </form>
      <form action={deleteProduct}>
        <input type="hidden" name="id" value={id} />
        <ConfirmButton message={`Удалить «${title}»? Это действие нельзя отменить.`} className={`${ui.danger} !px-2`}>
          Удалить
        </ConfirmButton>
      </form>
    </div>
  );
}
