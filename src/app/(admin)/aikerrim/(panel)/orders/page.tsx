import Link from "next/link";
import { EmptyState, OrderStatusPill, ORDER_STATUS_LABEL, PageHeader, Pagination, Panel, first, formatDateTime, ui } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";
import { ORDER_STATUSES, isOrderStatus } from "@/lib/validation";

export const metadata = { title: "Заказы" };

const PAGE_SIZE = 25;

export default async function OrdersPage({ searchParams }: PageProps<"/aikerrim/orders">) {
  await requireAdmin();
  const sp = await searchParams;
  const rawStatus = first(sp.status) ?? "";
  const status = isOrderStatus(rawStatus) ? rawStatus : "";
  const q = (first(sp.q) ?? "").trim().slice(0, 80);
  const page = Math.max(1, Number.parseInt(first(sp.page) ?? "1", 10) || 1);

  // Phone is stored as digits only; search by digits when the query looks like a number.
  const digits = q.replace(/\D/g, "");
  const idQuery = /^№?\s*\d{1,9}$/.test(q) ? Number.parseInt(q.replace(/\D/g, ""), 10) : null;
  const where = {
    ...(status ? { status } : {}),
    ...(q
      ? {
          OR: [
            { name: { contains: q } },
            ...(digits.length >= 3 ? [{ phone: { contains: digits } }] : []),
            ...(idQuery !== null ? [{ id: idQuery }] : []),
          ],
        }
      : {}),
  };

  const [orders, total, counts] = await Promise.all([
    db.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
      include: { _count: { select: { items: true } } },
    }),
    db.order.count({ where }),
    db.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const countOf = (s: string) => counts.find((c) => c.status === s)?._count._all ?? 0;
  const all = counts.reduce((n, c) => n + c._count._all, 0);
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const href = (params: Record<string, string>) => {
    const sp2 = new URLSearchParams(params);
    return `/aikerrim/orders${sp2.size ? `?${sp2}` : ""}`;
  };
  const pageHref = (n: number) => href({ ...(status ? { status } : {}), ...(q ? { q } : {}), page: String(n) });

  const tabs: [string, string, number][] = [
    ["", "Все", all],
    ...ORDER_STATUSES.map((s): [string, string, number] => [s, ORDER_STATUS_LABEL[s], countOf(s)]),
  ];

  return (
    <div>
      <PageHeader title="Заказы" description="Заказы гостей. Оплата вне сайта: менеджер связывается с клиентом сам." />

      <nav aria-label="Статус заказа" className="-mx-3 mb-3 flex gap-1 overflow-x-auto px-3 sm:mx-0 sm:px-0">
        {tabs.map(([value, label, count]) => {
          const active = status === value;
          return (
            <Link
              key={value || "all"}
              href={href({ ...(value ? { status: value } : {}), ...(q ? { q } : {}) })}
              aria-current={active ? "page" : undefined}
              className={`press flex h-9 shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-normal transition-colors ${
                active ? "bg-navy text-white" : "bg-white text-muted ring-1 ring-line hover:text-navy"
              }`}
            >
              {label}
              <span className={`tabular text-xs ${active ? "text-white/70" : "text-muted"}`}>{count}</span>
            </Link>
          );
        })}
      </nav>

      <form role="search" className="mb-4 flex gap-2">
        {status && <input type="hidden" name="status" value={status} />}
        <input name="q" defaultValue={q} placeholder="Имя, телефон или номер заказа" aria-label="Поиск заказа" className={`${ui.input} max-w-sm`} />
        <button className={ui.secondary}>Найти</button>
        {q && <Link href={href(status ? { status } : {})} className={ui.ghost}>Сбросить</Link>}
      </form>

      <Panel flush>
        {orders.length === 0 ? (
          <EmptyState
            title={q || status ? "Ничего не найдено" : "Заказов пока нет"}
            description={q || status ? "Измените поиск или статус." : "Когда покупатель оформит заказ на сайте, он появится здесь."}
          />
        ) : (
          <>
            <table className="hidden w-full text-sm md:table">
              <thead className="border-b border-line bg-page/60">
                <tr>
                  <th className={ui.th}>№</th>
                  <th className={ui.th}>Дата</th>
                  <th className={ui.th}>Клиент</th>
                  <th className={ui.th}>Позиций</th>
                  <th className={ui.th}>Сумма</th>
                  <th className={ui.th}>Статус</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.id} className="transition-colors hover:bg-page/50">
                    <td className={`${ui.td} tabular font-normal`}>
                      <Link href={`/aikerrim/orders/${o.id}`} className="text-brand hover:underline">№{o.id}</Link>
                    </td>
                    <td className={`${ui.td} tabular whitespace-nowrap text-muted`}>{formatDateTime(o.createdAt)}</td>
                    <td className={ui.td}>
                      <p className="font-normal text-navy">{o.name}</p>
                      <p className="tabular text-xs text-muted">+{o.phone}</p>
                    </td>
                    <td className={`${ui.td} tabular`}>{o._count.items}</td>
                    <td className={`${ui.td} tabular font-normal text-navy`}>{formatPrice(o.total)}</td>
                    <td className={ui.td}><OrderStatusPill status={o.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="divide-y divide-line md:hidden">
              {orders.map((o) => (
                <li key={o.id}>
                  <Link href={`/aikerrim/orders/${o.id}`} className="flex items-start gap-3 p-3 transition-colors hover:bg-page">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-normal text-navy">№{o.id} · {o.name}</p>
                      <p className="tabular text-xs text-muted">{formatDateTime(o.createdAt)} · +{o.phone}</p>
                      <p className="tabular mt-1 text-sm font-normal text-navy">{formatPrice(o.total)}</p>
                    </div>
                    <OrderStatusPill status={o.status} />
                  </Link>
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
