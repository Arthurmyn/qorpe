import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth";
import { db } from "@/lib/db";

// The session is read at request time, so the guard lives inside a Suspense boundary.
export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Загрузка…</div>}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}

async function Guard({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const newOrders = await db.order.count({ where: { status: "NEW" } });
  return <AdminShell newOrders={newOrders}>{children}</AdminShell>;
}
