"use client";

import Image from "next/image";
import Link from "next/link";
import { useActionState, useRef, useState, type ReactNode } from "react";
import { saveProduct, type FormState } from "@/app/(admin)/admin/actions";
import { ui } from "@/components/admin/ui";
import { ArrowLeftIcon, ArrowRightIcon, PlusIcon, TrashIcon } from "@/components/icons";
import { discountPercent, formatPrice } from "@/lib/format";

type Attribute = { nameRu: string; nameKk: string; valueRu: string; valueKk: string };
type Img = { key: string; url: string };

export type ProductFormValues = {
  id?: number;
  titleRu: string;
  titleKk: string;
  descriptionRu: string;
  descriptionKk: string;
  price: string;
  oldPrice: string;
  stock: string;
  categoryId: string;
  badge: string;
  material: string;
  materialKk: string;
  color: string;
  colorKk: string;
  density: string;
  weight: string;
  published: boolean;
  sizes: string;
  attributes: Attribute[];
  images: Img[];
};

export const EMPTY_PRODUCT: ProductFormValues = {
  titleRu: "",
  titleKk: "",
  descriptionRu: "",
  descriptionKk: "",
  price: "",
  oldPrice: "",
  stock: "0",
  categoryId: "",
  badge: "",
  material: "",
  materialKk: "",
  color: "",
  colorKk: "",
  density: "",
  weight: "",
  published: false,
  sizes: "",
  attributes: [],
  images: [],
};

const MAX_IMAGES = 10;

function Section({ id, title, hint, children }: { id: string; title: string; hint?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="rounded-xl border border-line bg-white">
      <div className="border-b border-line px-5 py-3.5">
        <h2 id={id} className="text-base font-semibold text-navy">{title}</h2>
        {hint && <p className="mt-0.5 text-sm text-muted">{hint}</p>}
      </div>
      <div className="space-y-4 p-5">{children}</div>
    </section>
  );
}

function Field({ label, error, hint, children }: { label: string; error?: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-navy">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span role="alert" className="mt-1 block text-xs font-semibold text-sale">{error}</span>}
    </label>
  );
}

export function ProductForm({
  initial,
  categories,
}: {
  initial: ProductFormValues;
  categories: { id: number; nameRu: string }[];
}) {
  const [state, action, pending] = useActionState<FormState, FormData>(saveProduct, {});
  // Every field is controlled: a React form action resets uncontrolled fields after it settles,
  // which would wipe the admin's input whenever validation fails.
  const [v, setV] = useState(initial);
  const [images, setImages] = useState(initial.images);
  const [attributes, setAttributes] = useState(initial.attributes);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const errors = state.fieldErrors ?? {};

  const set = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) => setV((p) => ({ ...p, [key]: value }));
  const bind = (key: keyof ProductFormValues & string) => ({
    name: key,
    value: v[key] as string,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(key, e.target.value as never),
  });

  const price = Number(v.price);
  const oldPrice = Number(v.oldPrice);
  const percent = price > 0 && oldPrice > 0 ? discountPercent(price, oldPrice) : null;
  const badDiscount = v.oldPrice !== "" && price > 0 && oldPrice <= price;

  async function upload(files: FileList | File[] | null) {
    const list = files ? Array.from(files) : [];
    if (list.length === 0) return;
    const room = MAX_IMAGES - images.length;
    if (room <= 0) {
      setUploadError(`Максимум ${MAX_IMAGES} фото`);
      return;
    }
    setUploading(true);
    setUploadError(null);
    try {
      const body = new FormData();
      list.slice(0, room).forEach((f) => body.append("files", f));
      const res = await fetch("/admin/api/upload", { method: "POST", body });
      const data = (await res.json().catch(() => ({}))) as { images?: Img[]; error?: string };
      if (!res.ok || !data.images) throw new Error(data.error ?? `Ошибка загрузки (${res.status})`);
      setImages((prev) => [...prev, ...data.images!]);
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Не удалось загрузить");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  function moveImage(from: number, to: number) {
    setImages((prev) => {
      if (to < 0 || to >= prev.length) return prev;
      const next = [...prev];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  }

  const updateAttr = (index: number, patch: Partial<Attribute>) =>
    setAttributes((prev) => prev.map((a, i) => (i === index ? { ...a, ...patch } : a)));

  return (
    <form action={action} className="space-y-5">
      {initial.id && <input type="hidden" name="id" value={initial.id} />}
      <input type="hidden" name="images" value={JSON.stringify(images.map((i) => i.key))} />
      <input type="hidden" name="attributes" value={JSON.stringify(attributes)} />
      <input type="hidden" name="published" value={v.published ? "1" : "0"} />

      {state.error && (
        <p role="alert" className="rounded-lg border border-sale/25 bg-sale/5 px-3 py-2.5 text-sm font-medium text-sale">
          {state.error}
        </p>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[1fr_300px]">
        <div className="space-y-5">
          <Section id="sec-basic" title="Основное">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Название (русский) *" error={errors.titleRu}>
                <input {...bind("titleRu")} required maxLength={200} aria-invalid={!!errors.titleRu} className={ui.input} />
              </Field>
              <Field label="Название (қазақша)" hint="Если пусто, на казахской версии покажется русское">
                <input {...bind("titleKk")} maxLength={200} className={ui.input} />
              </Field>
              <Field label="Описание (русский)">
                <textarea {...bind("descriptionRu")} rows={5} maxLength={5000} className={ui.textarea} />
              </Field>
              <Field label="Описание (қазақша)">
                <textarea {...bind("descriptionKk")} rows={5} maxLength={5000} className={ui.textarea} />
              </Field>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Категория *" error={errors.categoryId}>
                <select {...bind("categoryId")} required aria-invalid={!!errors.categoryId} className={ui.input}>
                  <option value="" disabled>Выберите категорию…</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.nameRu}</option>
                  ))}
                </select>
              </Field>
              <Field label="Плашка на фото" hint="Например: Хит, Новинка">
                <input {...bind("badge")} maxLength={30} className={ui.input} />
              </Field>
            </div>
          </Section>

          <Section id="sec-price" title="Цена" hint="Скидка считается автоматически по старой и новой цене.">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Цена, ₸ *" error={errors.price}>
                <input {...bind("price")} type="number" inputMode="numeric" min={1} step={1} required aria-invalid={!!errors.price} className={ui.input} />
              </Field>
              <Field label="Старая цена, ₸" error={errors.oldPrice} hint="Заполните, чтобы показать скидку. Должна быть больше цены.">
                <input {...bind("oldPrice")} type="number" inputMode="numeric" min={1} step={1} aria-invalid={!!errors.oldPrice || badDiscount} className={ui.input} />
              </Field>
            </div>
            <p className="rounded-lg bg-page px-3 py-2.5 text-sm" aria-live="polite">
              {percent ? (
                <>
                  Скидка: <b className="tabular text-sale">−{percent}%</b>
                  <span className="text-muted"> · покупатель экономит {formatPrice(oldPrice - price)}</span>
                </>
              ) : badDiscount ? (
                <span className="font-medium text-sale">Старая цена должна быть больше текущей</span>
              ) : (
                <span className="text-muted">Скидка не задана</span>
              )}
            </p>
          </Section>

          <Section id="sec-images" title="Изображения" hint={`До ${MAX_IMAGES} фото, до 8 МБ каждое. Первое фото станет обложкой.`}>
            {images.length > 0 && (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-5">
                {images.map((img, i) => (
                  <li key={img.key} className="space-y-1.5">
                    <div className="relative aspect-[3/4] overflow-hidden rounded-lg border border-line bg-tint">
                      <Image src={img.url} alt={`Фото ${i + 1}`} fill sizes="160px" unoptimized className="object-cover" />
                      {i === 0 && (
                        <span className="absolute left-1.5 top-1.5 rounded-md bg-navy px-1.5 py-0.5 text-[11px] font-semibold text-white">Обложка</span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <button type="button" onClick={() => moveImage(i, i - 1)} disabled={i === 0} aria-label={`Фото ${i + 1}: сдвинуть влево`} className={`${ui.ghost} !h-8 !px-2`}>
                        <ArrowLeftIcon width={16} height={16} />
                      </button>
                      <button type="button" onClick={() => setImages((p) => p.filter((_, j) => j !== i))} aria-label={`Фото ${i + 1}: убрать`} className={`${ui.danger} !h-8 !px-2`}>
                        <TrashIcon width={16} height={16} />
                      </button>
                      <button type="button" onClick={() => moveImage(i, i + 1)} disabled={i === images.length - 1} aria-label={`Фото ${i + 1}: сдвинуть вправо`} className={`${ui.ghost} !h-8 !px-2`}>
                        <ArrowRightIcon width={16} height={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
            <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                void upload(e.dataTransfer.files);
              }}
              disabled={uploading || images.length >= MAX_IMAGES}
              className={`press flex w-full flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-6 text-sm transition-colors disabled:opacity-50 ${
                dragging ? "border-brand bg-tint" : "border-line bg-page/50 hover:border-brand hover:bg-tint/50"
              }`}
            >
              <PlusIcon width={22} height={22} className="text-brand" />
              <span className="font-semibold text-navy">{uploading ? "Загружаем…" : "Выбрать или перетащить фото"}</span>
              <span className="text-xs text-muted">JPG, PNG, WebP. Конвертируются в WebP автоматически.</span>
            </button>
            {(uploadError || errors.images) && (
              <p role="alert" className="text-sm font-semibold text-sale">{uploadError ?? errors.images}</p>
            )}
          </Section>

          <Section id="sec-specs" title="Характеристики текстиля" hint="Эти поля работают как фильтры на сайте: материал, размер, цвет.">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Материал (русский)" hint="Например: хлопок, верблюжья шерсть">
                <input {...bind("material")} maxLength={60} className={ui.input} />
              </Field>
              <Field label="Материал (қазақша)">
                <input {...bind("materialKk")} maxLength={60} className={ui.input} />
              </Field>
              <Field label="Цвет (русский)">
                <input {...bind("color")} maxLength={60} className={ui.input} />
              </Field>
              <Field label="Цвет (қазақша)">
                <input {...bind("colorKk")} maxLength={60} className={ui.input} />
              </Field>
              <Field label="Плотность" hint="Например: 200 г/м²">
                <input {...bind("density")} maxLength={40} className={ui.input} />
              </Field>
              <Field label="Вес" hint="Например: 1,5 кг">
                <input {...bind("weight")} maxLength={40} className={ui.input} />
              </Field>
            </div>
            <Field label="Размеры" hint="Через запятую: 140x200, 160x220, 200x220. Покупатель выберет размер на странице товара.">
              <input {...bind("sizes")} className={ui.input} />
            </Field>

            <div className="space-y-2 border-t border-line pt-4">
              <p className="text-sm font-medium text-navy">Дополнительные характеристики</p>
              {attributes.map((a, i) => (
                <div key={i} className="grid grid-cols-2 gap-2 md:grid-cols-[1fr_1fr_1fr_1fr_auto]">
                  <input aria-label="Название (рус)" placeholder="Название (рус)" value={a.nameRu} onChange={(e) => updateAttr(i, { nameRu: e.target.value })} maxLength={80} className={ui.input} />
                  <input aria-label="Название (қаз)" placeholder="Название (қаз)" value={a.nameKk} onChange={(e) => updateAttr(i, { nameKk: e.target.value })} maxLength={80} className={ui.input} />
                  <input aria-label="Значение (рус)" placeholder="Значение (рус)" value={a.valueRu} onChange={(e) => updateAttr(i, { valueRu: e.target.value })} maxLength={200} className={ui.input} />
                  <input aria-label="Значение (қаз)" placeholder="Значение (қаз)" value={a.valueKk} onChange={(e) => updateAttr(i, { valueKk: e.target.value })} maxLength={200} className={ui.input} />
                  <button type="button" onClick={() => setAttributes((p) => p.filter((_, j) => j !== i))} aria-label="Удалить характеристику" className={`${ui.danger} col-span-2 !h-10 md:col-span-1`}>
                    <TrashIcon width={17} height={17} />
                  </button>
                </div>
              ))}
              {attributes.length < 30 && (
                <button type="button" onClick={() => setAttributes((p) => [...p, { nameRu: "", nameKk: "", valueRu: "", valueKk: "" }])} className={ui.secondary}>
                  <PlusIcon width={16} height={16} /> Добавить характеристику
                </button>
              )}
            </div>
          </Section>

          <Section id="sec-stock" title="Наличие">
            <div className="max-w-xs">
              <Field label="Остаток на складе, шт" error={errors.stock} hint="0 — товар отображается как «нет в наличии» и не добавляется в корзину.">
                <input {...bind("stock")} type="number" inputMode="numeric" min={0} step={1} required className={ui.input} />
              </Field>
            </div>
          </Section>
        </div>

        <aside className="xl:sticky xl:top-5">
          <Section id="sec-publish" title="Публикация">
            <fieldset>
              <legend className="sr-only">Статус на сайте</legend>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-page p-1" role="radiogroup" aria-label="Статус на сайте">
                {([
                  [false, "Черновик"],
                  [true, "Опубликован"],
                ] as const).map(([value, label]) => (
                  <button
                    key={label}
                    type="button"
                    role="radio"
                    aria-checked={v.published === value}
                    onClick={() => set("published", value)}
                    className={`press h-9 rounded-md text-sm font-semibold transition-colors ${
                      v.published === value ? "bg-white text-navy shadow-[0_0_0_1px_var(--color-line)]" : "text-muted hover:text-navy"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </fieldset>
            <p className="text-sm text-muted">
              {v.published
                ? "Товар виден покупателям сразу после сохранения. Нужно хотя бы одно фото."
                : "Черновик не показывается на сайте. Можно вернуться и опубликовать позже."}
            </p>
            {errors.images && <p role="alert" className="text-sm font-semibold text-sale">{errors.images}</p>}
          </Section>
        </aside>
      </div>

      <div className="sticky bottom-0 z-10 -mx-3 flex items-center justify-end gap-2 border-t border-line bg-white/95 px-3 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
        <Link href="/admin/products" className={ui.secondary}>Отмена</Link>
        <button type="submit" disabled={pending || uploading} className={ui.primary}>
          {pending ? "Сохраняем…" : initial.id ? "Сохранить изменения" : "Создать товар"}
        </button>
      </div>
    </form>
  );
}
