import Link from "next/link";
import type { ReactNode } from "react";
import type { OrderStatus } from "@/lib/validation";

/** Shared class strings so every admin control looks and behaves the same. */
export const ui = {
  input:
    "h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 hover:border-slate-300 focus:border-brand focus:ring-2 focus:ring-brand/15 aria-[invalid=true]:border-sale",
  textarea:
    "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm text-ink outline-none transition-colors placeholder:text-muted/70 hover:border-slate-300 focus:border-brand focus:ring-2 focus:ring-brand/15",
  primary:
    "press inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60",
  secondary:
    "press inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-line bg-white px-4 text-sm font-semibold text-ink hover:border-brand hover:text-brand disabled:opacity-50",
  ghost:
    "press inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-brand hover:bg-tint disabled:opacity-40",
  danger:
    "press inline-flex h-9 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-sale hover:bg-sale/10",
  th: "px-4 py-2.5 text-left text-xs font-semibold text-muted",
  td: "px-4 py-3 align-middle",
};

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-bold tracking-tight text-navy">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Panel({
  title,
  actions,
  children,
  className = "",
  flush = false,
}: {
  title?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
  /** No inner padding, for tables that run edge to edge. */
  flush?: boolean;
}) {
  return (
    <section className={`min-w-0 rounded-xl border border-line bg-white ${className}`}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          {title && <h2 className="text-base font-semibold text-navy">{title}</h2>}
          {actions}
        </div>
      )}
      <div className={flush ? "" : "p-4"}>{children}</div>
    </section>
  );
}

export function Notice({ tone = "error", children }: { tone?: "error" | "ok" | "info"; children: ReactNode }) {
  const styles = {
    error: "border-sale/25 bg-sale/5 text-sale",
    ok: "border-ok/25 bg-ok/5 text-ok",
    info: "border-brand/20 bg-tint text-navy",
  }[tone];
  return (
    <p role={tone === "error" ? "alert" : "status"} className={`mb-4 rounded-lg border px-3 py-2.5 text-sm font-medium ${styles}`}>
      {children}
    </p>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <p className="text-base font-semibold text-navy">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  NEW: "Новый",
  CONFIRMED: "Подтверждён",
  SHIPPED: "Отправлен",
  COMPLETED: "Выполнен",
  CANCELLED: "Отменён",
};

const ORDER_STATUS_STYLE: Record<OrderStatus, string> = {
  NEW: "bg-brand text-white",
  CONFIRMED: "bg-tint text-brand",
  SHIPPED: "bg-navy/10 text-navy",
  COMPLETED: "bg-ok/10 text-ok",
  CANCELLED: "bg-line text-muted",
};

export function OrderStatusPill({ status }: { status: string }) {
  const known = status in ORDER_STATUS_LABEL;
  const key = (known ? status : "NEW") as OrderStatus;
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${ORDER_STATUS_STYLE[key]}`}>
      {known ? ORDER_STATUS_LABEL[key] : status}
    </span>
  );
}

export function PublishPill({ published }: { published: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
        published ? "bg-ok/10 text-ok" : "bg-line text-muted"
      }`}
    >
      {published ? "Опубликован" : "Черновик"}
    </span>
  );
}

export function Pagination({ page, pages, href }: { page: number; pages: number; href: (page: number) => string }) {
  if (pages <= 1) return null;
  return (
    <nav aria-label="Страницы" className="mt-4 flex items-center justify-center gap-3 text-sm">
      {page > 1 ? (
        <Link href={href(page - 1)} className={ui.secondary}>← Назад</Link>
      ) : (
        <span className={`${ui.secondary} pointer-events-none opacity-40`}>← Назад</span>
      )}
      <span className="tabular text-muted">{page} / {pages}</span>
      {page < pages ? (
        <Link href={href(page + 1)} className={ui.secondary}>Вперёд →</Link>
      ) : (
        <span className={`${ui.secondary} pointer-events-none opacity-40`}>Вперёд →</span>
      )}
    </nav>
  );
}

const dateFmt = new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Almaty" });
const dayFmt = new Intl.DateTimeFormat("ru-RU", { day: "2-digit", month: "2-digit", timeZone: "Asia/Almaty" });

export const formatDateTime = (d: Date) => dateFmt.format(d);
export const formatDay = (d: Date) => dayFmt.format(d);

/** First value of a possibly repeated query parameter. */
export const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
