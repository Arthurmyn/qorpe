"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { logout } from "@/app/(admin)/admin/actions";
import {
  ArrowLeftIcon,
  BoxIcon,
  ChartIcon,
  CloseIcon,
  ExternalIcon,
  GearIcon,
  HomeIcon,
  LayersIcon,
  MenuIcon,
  ReceiptIcon,
  UsersIcon,
} from "@/components/icons";
import { Logo } from "@/components/logo";

const NAV = [
  { href: "/admin", label: "Обзор", icon: HomeIcon, exact: true },
  { href: "/admin/products", label: "Товары", icon: BoxIcon },
  { href: "/admin/categories", label: "Категории", icon: LayersIcon },
  { href: "/admin/orders", label: "Заказы", icon: ReceiptIcon, badge: true },
  { href: "/admin/clients", label: "Клиенты", icon: UsersIcon },
  { href: "/admin/analytics", label: "Аналитика", icon: ChartIcon },
  { href: "/admin/settings", label: "Настройки", icon: GearIcon },
] as const;

function NavList({ newOrders, onNavigate }: { newOrders: number; onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Разделы админки" className="flex flex-col gap-0.5">
      {NAV.map((item) => {
        const active = "exact" in item ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`press group flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors ${
              active ? "bg-white/12 text-white" : "text-white/70 hover:bg-white/8 hover:text-white"
            }`}
          >
            <Icon width={19} height={19} className={active ? "text-white" : "text-white/60 group-hover:text-white"} />
            <span className="flex-1">{item.label}</span>
            {"badge" in item && newOrders > 0 && (
              <span className="tabular flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1.5 text-xs font-semibold text-white">
                {newOrders}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarBody({ newOrders, onNavigate }: { newOrders: number; onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-5 pb-5 pt-5">
        <Logo tone="light" />
        <p className="mt-1 pl-10 text-xs text-white/50">Панель управления</p>
      </div>
      <div className="flex-1 overflow-y-auto px-3">
        <NavList newOrders={newOrders} onNavigate={onNavigate} />
      </div>
      <div className="mt-4 flex flex-col gap-0.5 border-t border-white/10 p-3">
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="press flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium text-white/70 hover:bg-white/8 hover:text-white"
        >
          <ExternalIcon width={19} height={19} className="text-white/60" />
          Открыть сайт
        </a>
        <form action={logout}>
          <button
            type="submit"
            className="press flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-white/70 hover:bg-white/8 hover:text-white"
          >
            <ArrowLeftIcon width={19} height={19} className="text-white/60" />
            Выйти
          </button>
        </form>
      </div>
    </div>
  );
}

/** Dark navy sidebar on desktop; the same menu as a left drawer under 1024px. */
export function AdminShell({ newOrders, children }: { newOrders: number; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    drawerRef.current?.focus();
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="sticky top-0 hidden h-screen bg-navy lg:block">
        <SidebarBody newOrders={newOrders} />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 bg-navy px-3 lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Открыть меню"
          aria-haspopup="dialog"
          className="press flex h-10 w-10 items-center justify-center rounded-lg text-white hover:bg-white/10"
        >
          <MenuIcon width={22} height={22} />
        </button>
        <Logo tone="light" />
        {newOrders > 0 && (
          <Link href="/admin/orders?status=NEW" className="tabular ml-auto rounded-full bg-brand px-3 py-1 text-xs font-semibold text-white">
            Новых заказов: {newOrders}
          </Link>
        )}
      </header>

      <div data-open={open} onClick={() => setOpen(false)} className="scrim fixed inset-0 z-40 bg-navy/55 lg:hidden" />
      <div
        ref={drawerRef}
        data-open={open}
        role="dialog"
        aria-modal="true"
        aria-label="Меню"
        tabIndex={-1}
        inert={!open}
        className="sheet fixed inset-y-0 left-0 z-50 w-[280px] max-w-[85vw] -translate-x-full bg-navy outline-none data-[open=true]:translate-x-0 lg:hidden"
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Закрыть меню"
          className="press absolute right-2 top-3 flex h-10 w-10 items-center justify-center rounded-lg text-white/80 hover:bg-white/10"
        >
          <CloseIcon width={20} height={20} />
        </button>
        <SidebarBody newOrders={newOrders} onNavigate={() => setOpen(false)} />
      </div>

      <main className="min-w-0 px-3 py-5 sm:px-6 lg:px-8 lg:py-7">
        <div className="page-enter mx-auto max-w-[1180px]">{children}</div>
      </main>
    </div>
  );
}
