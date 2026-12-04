import Link from "next/link";
import { EmptyState, PageHeader, Panel, first, formatDateTime, ui } from "@/components/admin/ui";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";
import { formatPrice } from "@/lib/format";

export const metadata = { title: "Клиенты" };

const LIMIT = 500;

type Client = { phone: string; name: string; city: string; orders: number; spent: number; last: Date };

export default async function ClientsPage({ searchParams }: PageProps<"/aikerrim/clients">) {
  await requireAdmin();
  const sp = await searchParams;
  const q = (first(sp.q) ?? "").trim().toLowerCase().slice(0, 80);
  const digits = q.replace(/\D/g, "");

  // Guests have no accounts: a "client" is just the contact left on orders, grouped by phone.
  const orders = await db.order.findMany({
    orderBy: { createdAt: "desc" },
    select: { phone: true, name: true, city: true, total: true, status: true, createdAt: true },
    take: 5000,
  });
  const byPhone = new Map<string, Client>();
  for (const o of orders) {
    const existing = byPhone.get(o.phone);
    if (existing) {
      existing.orders += 1;
      if (o.status !== "CANCELLED") existing.spent += o.total;
    } else {
      // Rows are newest first, so the first one seen carries the latest name and city.
      byPhone.set(o.phone, { phone: o.phone, name: o.name, city: o.city, orders: 1, spent: o.status === "CANCELLED" ? 0 : o.total, last: o.createdAt });
    }
  }
  const all = [...byPhone.values()];
  const clients = all
    .filter((c) => !q || c.name.toLowerCase().includes(q) || (digits.length >= 3 && c.phone.includes(digits)))
    .slice(0, LIMIT);

  return (
    <div>
      <PageHeader title="Клиенты" description="Контакты из заказов. Аккаунтов на сайте нет, данные нужны только для связи." />

      <form role="search" className="mb-4 flex gap-2">
        <input name="q" defaultValue={q} placeholder="Имя или телефон" aria-label="Поиск клиента" className={`${ui.input} max-w-sm`} />
        <button className={ui.secondary}>Найти</button>
        {q && <Link href="/aikerrim/clients" className={ui.ghost}>Сбросить</Link>}
      </form>

      <Panel flush>
        {clients.length === 0 ? (
          <EmptyState
            title={q ? "Ничего не найдено" : "Клиентов пока нет"}
            description={q ? "Проверьте имя или номер телефона." : "Контакты появятся после первых заказов."}
          />
        ) : (
          <>
            <table className="hidden w-full text-sm md:table">
              <thead className="border-b border-line bg-page/60">
                <tr>
                  <th className={ui.th}>Клиент</th>
                  <th className={ui.th}>Телефон</th>
                  <th className={ui.th}>Город</th>
                  <th className={ui.th}>Заказов</th>
                  <th className={ui.th}>Сумма</th>
                  <th className={ui.th}>Последний заказ</th>
                  <th className={ui.th}><span className="sr-only">Связаться</span></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {clients.map((c) => (
                  <tr key={c.phone} className="transition-colors hover:bg-page/50">
                    <td className={`${ui.td} font-normal text-navy`}>{c.name}</td>
                    <td className={`${ui.td} tabular`}>+{c.phone}</td>
                    <td className={`${ui.td} text-muted`}>{c.city || "—"}</td>
                    <td className={`${ui.td} tabular`}>
                      <Link href={`/aikerrim/orders?q=${c.phone}`} className="font-normal text-brand hover:underline">{c.orders}</Link>
                    </td>
                    <td className={`${ui.td} tabular font-normal text-navy`}>{formatPrice(c.spent)}</td>
                    <td className={`${ui.td} tabular whitespace-nowrap text-muted`}>{formatDateTime(c.last)}</td>
                    <td className={ui.td}><Contact phone={c.phone} name={c.name} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ul className="divide-y divide-line md:hidden">
              {clients.map((c) => (
                <li key={c.phone} className="p-3">
                  <p className="text-sm font-normal text-navy">{c.name}</p>
                  <p className="tabular text-xs text-muted">+{c.phone}{c.city ? ` · ${c.city}` : ""}</p>
                  <p className="tabular mt-1 text-xs text-muted">
                    Заказов: <Link href={`/aikerrim/orders?q=${c.phone}`} className="font-normal text-brand">{c.orders}</Link> · {formatPrice(c.spent)}
                  </p>
                  <div className="mt-2"><Contact phone={c.phone} name={c.name} /></div>
                </li>
              ))}
            </ul>
          </>
        )}
      </Panel>
      {all.length > LIMIT && !q && <p className="mt-3 text-center text-xs text-muted">Показаны первые {LIMIT}. Уточните поиск.</p>}
    </div>
  );
}

function Contact({ phone, name }: { phone: string; name: string }) {
  const text = `Здравствуйте, ${name}! Это Qorpe.`;
  return (
    <div className="flex gap-1">
      <a href={`https://wa.me/${phone}?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer" aria-label={`WhatsApp: ${name}`} className={ui.ghost}>
        <WhatsAppIcon width={17} height={17} />
      </a>
      <a href={`tel:+${phone}`} aria-label={`Позвонить: ${name}`} className={ui.ghost}>
        <PhoneIcon width={16} height={16} />
      </a>
    </div>
  );
}
