import Image from "next/image";
import { BannerUploader } from "@/components/admin/banner-uploader";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { EmptyState, Notice, PageHeader, Panel, first, ui } from "@/components/admin/ui";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/icons";
import { ContactsForm } from "@/components/admin/contacts-form";
import { requireAdmin } from "@/lib/auth";
import { getContacts } from "@/lib/settings";
import { db } from "@/lib/db";
import { imageUrl } from "@/lib/storage";
import { deleteBanner, moveBanner, reindexSearch, toggleBanner } from "../../actions";

export const metadata = { title: "Настройки" };

export default async function SettingsPage({ searchParams }: PageProps<"/aikerrim/settings">) {
  await requireAdmin();
  const sp = await searchParams;
  const reindexed = first(sp.reindexed);
  const banners = await db.banner.findMany({ orderBy: [{ position: "asc" }, { id: "asc" }] });
  const contacts = await getContacts();
  const storage =
    process.env.STORAGE_DRIVER === "s3"
      ? "S3"
      : process.env.STORAGE_DRIVER === "blob" || (!process.env.STORAGE_DRIVER && process.env.BLOB_READ_WRITE_TOKEN)
        ? "Vercel Blob"
        : "Локально (UPLOADS_DIR)";

  return (
    <div className="space-y-5">
      <PageHeader title="Настройки" />
      {reindexed && <Notice tone="ok">Поисковый индекс обновлён: товаров {reindexed}.</Notice>}

      <Panel
        title="Баннеры на главной"
        actions={<BannerUploader />}
      >
        <p className="mb-4 text-sm text-muted">
          Рекомендуемый размер: 1600×640 пикселей, важное по центру и слева. Пока баннеров нет, на главной показывается фирменная графика Qorpe.
        </p>
        {banners.length === 0 ? (
          <EmptyState title="Баннеров нет" description="Загрузите свои фотографии: они появятся в слайдере на главной." />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {banners.map((b, i) => (
              <li key={b.id} className="overflow-hidden rounded-lg border border-line">
                <div className="relative aspect-[5/2] bg-tint">
                  <Image src={imageUrl(b.imageKey)} alt={`Баннер ${i + 1}`} fill sizes="(min-width:640px) 400px, 100vw" unoptimized className={`object-cover ${b.active ? "" : "opacity-40"}`} />
                  {!b.active && (
                    <span className="absolute left-2 top-2 rounded-md bg-navy px-2 py-0.5 text-xs font-normal text-white">Скрыт</span>
                  )}
                </div>
                <div className="flex items-center gap-1 p-2">
                  <form action={moveBanner}>
                    <input type="hidden" name="id" value={b.id} />
                    <input type="hidden" name="dir" value="up" />
                    <button disabled={i === 0} aria-label="Сдвинуть влево" className={`${ui.ghost} !px-2`}><ArrowLeftIcon width={16} height={16} /></button>
                  </form>
                  <form action={moveBanner}>
                    <input type="hidden" name="id" value={b.id} />
                    <input type="hidden" name="dir" value="down" />
                    <button disabled={i === banners.length - 1} aria-label="Сдвинуть вправо" className={`${ui.ghost} !px-2`}><ArrowRightIcon width={16} height={16} /></button>
                  </form>
                  <form action={toggleBanner} className="ml-auto">
                    <input type="hidden" name="id" value={b.id} />
                    <button className={ui.ghost}>{b.active ? "Скрыть" : "Показать"}</button>
                  </form>
                  <form action={deleteBanner}>
                    <input type="hidden" name="id" value={b.id} />
                    <ConfirmButton message="Удалить баннер?" className={ui.danger}>Удалить</ConfirmButton>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Поиск на сайте">
        <p className="mb-3 text-sm text-muted">
          Поиск идёт по названию, описанию, материалу, цвету, категории и характеристикам. Индекс обновляется при каждом сохранении товара.
          Если вы добавляли товары до обновления поиска, пересоберите индекс один раз.
        </p>
        <form action={reindexSearch}>
          <button className={ui.secondary}>Обновить поисковый индекс</button>
        </form>
      </Panel>

      <Panel title="Контакты магазина">
        <p className="mb-4 text-sm text-muted">Используются на сайте в кнопках «Написать в WhatsApp» и «Позвонить», в подвале и после оформления заказа.</p>
        <ContactsForm whatsapp={contacts.whatsapp ?? ""} phone={contacts.phone ?? ""} />
      </Panel>

      <Panel title="Окружение">
        <dl className="divide-y divide-line text-sm">
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-navy">Хранилище фото</dt>
            <dd className="font-normal text-navy">{storage}</dd>
          </div>
        </dl>
      </Panel>
    </div>
  );
}
