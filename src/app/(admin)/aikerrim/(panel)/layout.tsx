import { Suspense } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { requireAdmin } from "@/lib/auth";

// The session is read at request time, so the guard lives inside a Suspense boundary.
export default function PanelLayout({ children }: LayoutProps<"/aikerrim">) {
  return (
    <Suspense fallback={<div className="p-8 text-sm text-muted">Загрузка…</div>}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}

async function Guard({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <AdminShell newOrders={0}>{children}</AdminShell>;
}
