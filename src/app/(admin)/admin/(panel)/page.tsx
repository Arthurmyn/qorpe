import Link from "next/link";
import { OrderStatusPill, EmptyState, PageHeader, Panel, formatDateTime, ui } from "@/components/admin/ui";
import { BarChart } from "@/components/admin/bar-chart";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { lastDays } from "@/lib/admin-stats";

export const metadata = { title: "Обзор" };

export default async function OverviewPage() {
  await requireAdmin(); // never rely on the layout guard alone: pages render in parallel with it

  const [total, published, outOfStock, orderCount, newOrders, recent] = await Promise.all([
    db.product.count(),
    db.product.count({ where: { published: true } }),
    db.product.count({ where: { stock: 0 } }),
    db.order.count(),
    db.order.count({ where: { status: "NEW" } }),
    db.order.findMany({ orderBy: { createdAt: "desc" }, take: 6, include: { _count: { select: { items: true } } } }),
  ]);
  const draft = total - published;

  const days = lastDays(14);
  const since = days[0].start;
  const recentOrders = orderCount
    ? await db.order.findMany({ where: { createdAt: { gte: since }, status: { not: "CANCELLED" } }, select: { createdAt: true, total: true } })
    : [];
  const perDay = days.map((day) => ({
    label: day.label,
    value: recentOrders.filter((o) => o.createdAt >= day.start && o.createdAt < day.end).length,
  }));
  const hasChart = perDay.some((d) => d.value > 0);

  const stats = [
    { label: "Всего товаров", value: total, href: "/admin/products" },
    { label: "Опубликовано", value: published, href: "/admin/products?status=published" },
    { label: "Черновики", value: draft, href: "/admin/products?status=draft" },
    { label: "Нет в наличии", value: outOfStock, href: "/admin/products?status=out" },
    { label: "Всего заказов", value: orderCount, href: "/admin/orders" },
    { label: "Новые заказы", value: newOrders, href: "/admin/orders?status=NEW", highlight: newOrders > 0 },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Обзор"
        description="Сводка по каталогу и заказам"
        actions={
          <Link href="/admin/products/new" className={ui.primary}>
            + Добавить товар
          </Link>
        }
      />

      <section aria-label="Показатели" className="grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-3 xl:grid-cols-6">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="press -mb-px -mr-px border-b border-r border-line px-4 py-4 transition-colors hover:bg-tint/60"
          >
            <p className="text-xs font-medium text-muted">{s.label}</p>
            <p className={`tabular mt-1 text-3xl font-bold tracking-tight ${s.highlight ? "text-brand" : "text-navy"}`}>{s.value}</p>
          </Link>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
        <Panel title="Последние заказы" actions={<Link href="/admin/orders" className="text-sm font-semibold text-brand hover:underline">Все заказы</Link>} flush>
          {recent.length === 0 ? (
            <EmptyState title="Заказов пока нет" description="Здесь появятся заказы, оформленные покупателями на сайте." />
          ) : (
            <ul className="divide-y divide-line">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link href={`/admin/orders/${o.id}`} className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-page">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-navy">
                        №{o.id} · {o.name}
                      </p>
                      <p className="tabular text-xs text-muted">
                        {formatDateTime(o.createdAt)} · {o._count.items} поз.
                      </p>
                    </div>
                    <span className="tabular text-sm font-semibold text-navy">{formatPrice(o.total)}</span>
                    <OrderStatusPill status={o.status} />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Заказы за 14 дней">
          {hasChart ? (
            <BarChart data={perDay} unit="зак." />
          ) : (
            <EmptyState title="Пока нет данных" description="График появится, когда будут первые заказы." />
          )}
        </Panel>
      </div>
    </div>
  );
}
