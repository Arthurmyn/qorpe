import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Notice, OrderStatusPill, ORDER_STATUS_LABEL, PageHeader, Panel, first, formatDateTime, ui } from "@/components/admin/ui";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { imageUrl } from "@/lib/storage";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/validation";
import { updateOrderStatus } from "../../../actions";

export const metadata = { title: "Заказ" };

export default async function OrderPage({ params, searchParams }: PageProps<"/aikerrim/orders/[id]">) {
  await requireAdmin();
  const { id: idRaw } = await params;
  const sp = await searchParams;
  const id = Number.parseInt(idRaw, 10);
  if (!Number.isSafeInteger(id)) notFound();
  const order = await db.order.findUnique({ where: { id }, include: { items: { orderBy: { id: "asc" } } } });
  if (!order) notFound();

  const message = `Здравствуйте, ${order.name}! Это Qorpe. Ваш заказ №${order.id} на сумму ${formatPrice(order.total)} получен. Подтверждаем детали?`;
  const whatsapp = `https://wa.me/${order.phone}?text=${encodeURIComponent(message)}`;
  const cancelled = order.status === "CANCELLED";

  return (
    <div>
      <p className="mb-2 text-sm">
        <Link href="/aikerrim/orders" className="font-normal text-brand hover:underline">← Все заказы</Link>
      </p>
      <PageHeader
        title={`Заказ №${order.id}`}
        description={`Оформлен ${formatDateTime(order.createdAt)}`}
        actions={<OrderStatusPill status={order.status} />}
      />

      {first(sp.error) === "cancelled" && <Notice>Отменённый заказ нельзя вернуть в работу: товары уже возвращены на склад. Оформите новый заказ.</Notice>}

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
        <Panel title="Состав заказа" flush>
          <ul className="divide-y divide-line">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3 p-3">
                <div className="relative h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-line bg-tint">
                  {item.imageKey && <Image src={imageUrl(item.imageKey)} alt="" fill sizes="48px" unoptimized className="object-cover" />}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-sm font-normal text-navy">{item.title}</p>
                  {item.size && <p className="text-xs text-muted">Размер: {item.size}</p>}
                  <p className="tabular text-xs text-muted">{item.qty} × {formatPrice(item.price)}</p>
                </div>
                <p className="tabular text-sm font-normal text-navy">{formatPrice(item.price * item.qty)}</p>
              </li>
            ))}
          </ul>
          <div className="flex items-center justify-between border-t border-line px-4 py-3">
            <span className="text-sm font-normal text-muted">Итого</span>
            <span className="tabular text-xl font-medium text-navy">{formatPrice(order.total)}</span>
          </div>
        </Panel>

        <div className="space-y-5">
          <Panel title="Клиент">
            <dl className="space-y-3 text-sm">
              <div>
                <dt className="text-xs text-muted">Имя</dt>
                <dd className="font-normal text-navy">{order.name}</dd>
              </div>
              <div>
                <dt className="text-xs text-muted">Телефон</dt>
                <dd className="tabular font-normal text-navy">+{order.phone}</dd>
              </div>
              {order.city && (
                <div>
                  <dt className="text-xs text-muted">Город</dt>
                  <dd className="text-navy">{order.city}</dd>
                </div>
              )}
              <div>
                <dt className="text-xs text-muted">Адрес</dt>
                <dd className="text-navy">{order.address}</dd>
              </div>
              {order.comment && (
                <div>
                  <dt className="text-xs text-muted">Комментарий</dt>
                  <dd className="whitespace-pre-line text-navy">{order.comment}</dd>
                </div>
              )}
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <a href={whatsapp} target="_blank" rel="noreferrer" className={ui.primary}>
                <WhatsAppIcon width={18} height={18} /> WhatsApp
              </a>
              <a href={`tel:+${order.phone}`} className={ui.secondary}>
                <PhoneIcon width={17} height={17} /> Позвонить
              </a>
            </div>
          </Panel>

          <Panel title="Статус заказа">
            {cancelled ? (
              <p className="text-sm text-muted">Заказ отменён, товары возвращены на склад. Статус изменить нельзя.</p>
            ) : (
              <form action={updateOrderStatus} className="space-y-3">
                <input type="hidden" name="id" value={order.id} />
                <select name="status" defaultValue={order.status} aria-label="Статус" className={ui.input}>
                  {ORDER_STATUSES.map((s: OrderStatus) => (
                    <option key={s} value={s}>{ORDER_STATUS_LABEL[s]}</option>
                  ))}
                </select>
                <button className={`${ui.primary} w-full`}>Сохранить статус</button>
                <p className="text-xs text-muted">При отмене остатки товаров автоматически возвращаются на склад.</p>
              </form>
            )}
          </Panel>
        </div>
      </div>
    </div>
  );
}
