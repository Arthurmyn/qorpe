import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth";

// The admin opens on the product list (the overview, orders, clients and analytics screens are not linked).
export default async function AdminIndexPage() {
  await requireAdmin();
  redirect("/aikerrim/products");
}
