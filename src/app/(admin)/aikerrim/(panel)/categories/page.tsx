import { ConfirmButton } from "@/components/admin/confirm-button";
import { EmptyState, Notice, PageHeader, Panel, first, ui } from "@/components/admin/ui";
import { CATEGORY_ICONS, CategoryIcon } from "@/components/category-icon";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { createCategory, createDefaultCategories, deleteCategory, updateCategory } from "../../actions";

export const metadata = { title: "Категории" };

const ERRORS: Record<string, string> = {
  invalid: "Проверьте название категории (минимум 2 символа).",
  "in-use": "Нельзя удалить категорию, в которой есть товары. Сначала перенесите или удалите товары.",
  missing: "Категория не найдена.",
};

function IconSelect({ defaultValue = "", label }: { defaultValue?: string; label: string }) {
  return (
    <select name="icon" defaultValue={defaultValue} aria-label={label} className={ui.input}>
      <option value="">Иконка по умолчанию</option>
      {Object.entries(CATEGORY_ICONS).map(([key, name]) => (
        <option key={key} value={key}>{name}</option>
      ))}
    </select>
  );
}

export default async function CategoriesPage({ searchParams }: PageProps<"/aikerrim/categories">) {
  await requireAdmin();
  const sp = await searchParams;
  const errorCode = first(sp.error);
  const error = errorCode ? ERRORS[errorCode] : undefined;

  const categories = await db.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Категории"
        description="Показываются в меню «Каталог» и плитках на главной в заданном порядке"
        actions={
          <form action={createDefaultCategories}>
            <button className={ui.secondary}>Добавить стандартные категории</button>
          </form>
        }
      />
      {error && <Notice>{error}</Notice>}

      <Panel title="Новая категория">
        <form action={createCategory} className="grid gap-2 md:grid-cols-[1fr_1fr_190px_100px_auto]">
          <input name="nameRu" placeholder="Название (рус) *" aria-label="Название (рус)" required maxLength={80} className={ui.input} />
          <input name="nameKk" placeholder="Название (қаз)" aria-label="Название (қаз)" maxLength={80} className={ui.input} />
          <IconSelect label="Иконка" />
          <input name="sortOrder" type="number" min={0} placeholder="Порядок" aria-label="Порядок" className={ui.input} />
          <button className={ui.primary}>Добавить</button>
        </form>
      </Panel>

      <Panel flush>
        {categories.length === 0 ? (
          <EmptyState
            title="Категорий пока нет"
            description="Добавьте категорию выше или создайте стандартный набор: Корпе, Одеяла, Подушки, Постельное бельё, Покрывала, Пледы, Матрасы, Текстиль оптом."
          />
        ) : (
          <ul className="divide-y divide-line">
            {categories.map((c) => (
              <li key={c.id} className="flex flex-wrap items-center gap-3 p-3 sm:flex-nowrap">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-tint text-brand">
                  <CategoryIcon name={c.icon} width={22} height={22} />
                </span>
                <form action={updateCategory} className="grid min-w-0 flex-1 gap-2 md:grid-cols-[1fr_1fr_190px_100px_auto]">
                  <input type="hidden" name="id" value={c.id} />
                  <input name="nameRu" defaultValue={c.nameRu} aria-label="Название (рус)" required maxLength={80} className={ui.input} />
                  <input name="nameKk" defaultValue={c.nameKk} aria-label="Название (қаз)" maxLength={80} className={ui.input} />
                  <IconSelect defaultValue={c.icon} label="Иконка" />
                  <input name="sortOrder" type="number" min={0} defaultValue={c.sortOrder} aria-label="Порядок" className={ui.input} />
                  <button className={ui.secondary}>Сохранить</button>
                </form>
                <form action={deleteCategory} className="flex items-center gap-2">
                  <input type="hidden" name="id" value={c.id} />
                  <span className="tabular whitespace-nowrap text-xs text-muted">{c._count.products} тов.</span>
                  <ConfirmButton message={`Удалить категорию «${c.nameRu}»?`} className={ui.danger}>Удалить</ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
