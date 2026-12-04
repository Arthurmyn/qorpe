import { BarChart } from "@/components/admin/bar-chart";
import { EmptyState, ORDER_STATUS_LABEL, PageHeader, Panel } from "@/components/admin/ui";
import { lastDays } from "@/lib/admin-stats";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUSES } from "@/lib/validation";

export const metadata = { title: "Аналитика" };

export default async function AnalyticsPage() {
  await requireAdmin();
  const days = lastDays(30);

  const [orders, statusCounts, topItems, categories] = await Promise.all([
    db.order.findMany({ where: { createdAt: { gte: days[0].start } }, select: { createdAt: true, total: true, status: true } }),
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
    db.orderItem.groupBy({
      by: ["title"],
      where: { order: { status: { not: "CANCELLED" } } },
      _sum: { qty: true },
      orderBy: { _sum: { qty: "desc" } },
      take: 8,
    }),
    db.category.findMany({
      orderBy: [{ sortOrder: "asc" }, { id: "asc" }],
      select: { id: true, nameRu: true, _count: { select: { products: true } } },
    }),
  ]);

  const live = orders.filter((o) => o.status !== "CANCELLED");
  const revenue = live.reduce((n, o) => n + o.total, 0);
  const average = live.length ? Math.round(revenue / live.length) : 0;
  const perDayRevenue = days.map((day) => ({
    label: day.label,
    value: live.filter((o) => o.createdAt >= day.start && o.createdAt < day.end).reduce((n, o) => n + o.total, 0),
  }));
  const perDayOrders = days.map((day) => ({
    label: day.label,
    value: live.filter((o) => o.createdAt >= day.start && o.createdAt < day.end).length,
  }));
  const totalOrders = statusCounts.reduce((n, c) => n + c._count._all, 0);
  const maxTop = Math.max(...topItems.map((t) => t._sum.qty ?? 0), 1);
  const maxCat = Math.max(...categories.map((c) => c._count.products), 1);

  return (
    <div className="space-y-5">
      <PageHeader title="Аналитика" description="Только реальные данные из заказов и каталога. Посещаемость сайт не отслеживает." />

      {totalOrders === 0 ? (
        <Panel>
          <EmptyState title="Пока нет заказов" description="Выручка, средний чек и графики появятся после первых заказов." />
        </Panel>
      ) : (
        <>
          <section aria-label="Показатели за 30 дней" className="grid grid-cols-1 overflow-hidden rounded-xl border border-line bg-white sm:grid-cols-3">
            {[
              ["Заказов за 30 дней", String(live.length)],
              ["Выручка за 30 дней", formatPrice(revenue)],
              ["Средний чек", live.length ? formatPrice(average) : "—"],
            ].map(([label, value]) => (
              <div key={label} className="-mb-px -mr-px border-b border-r border-line px-4 py-4">
                <p className="text-xs font-medium text-muted">{label}</p>
                <p className="tabular mt-1 text-2xl font-bold tracking-tight text-navy">{value}</p>
              </div>
            ))}
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="Заказы по дням">
              <BarChart data={perDayOrders} unit="зак." />
            </Panel>
            <Panel title="Выручка по дням, ₸">
              <BarChart data={perDayRevenue} unit="₸" format={(n) => (n >= 1000 ? `${Math.round(n / 1000)}к` : String(n))} />
            </Panel>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Panel title="Самые продаваемые товары">
              {topItems.length === 0 ? (
                <p className="text-sm text-muted">Нет данных</p>
              ) : (
                <ol className="space-y-3">
                  {topItems.map((t) => (
                    <li key={t.title}>
                      <div className="flex items-baseline justify-between gap-3 text-sm">
                        <span className="min-w-0 truncate font-medium text-navy">{t.title}</span>
                        <span className="tabular shrink-0 font-semibold text-navy">{t._sum.qty ?? 0} шт.</span>
                      </div>
                      <div className="mt-1 h-1.5 rounded-full bg-line">
                        <div className="h-full rounded-full bg-brand" style={{ width: `${((t._sum.qty ?? 0) / maxTop) * 100}%` }} />
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Panel>

            <Panel title="Заказы по статусам">
              <ul className="divide-y divide-line">
                {ORDER_STATUSES.map((s) => {
                  const n = statusCounts.find((c) => c.status === s)?._count._all ?? 0;
                  return (
                    <li key={s} className="flex items-center justify-between py-2 text-sm">
                      <span className="text-navy">{ORDER_STATUS_LABEL[s]}</span>
                      <span className="tabular font-semibold text-navy">{n}</span>
                    </li>
                  );
                })}
              </ul>
            </Panel>
          </div>
        </>
      )}

      <Panel title="Товаров по категориям">
        {categories.length === 0 ? (
          <p className="text-sm text-muted">Категорий пока нет</p>
        ) : (
          <ul className="space-y-3">
            {categories.map((c) => (
              <li key={c.id}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="truncate font-medium text-navy">{c.nameRu}</span>
                  <span className="tabular shrink-0 font-semibold text-navy">{c._count.products}</span>
                </div>
                <div className="mt-1 h-1.5 rounded-full bg-line">
                  <div className="h-full rounded-full bg-navy" style={{ width: `${(c._count.products / maxCat) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  );
}
