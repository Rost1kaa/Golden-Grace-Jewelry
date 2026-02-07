import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { LogoutButton } from "@/components/logout-button";

export async function AdminSidebar() {
  const t = await getTranslations("admin");

  return (
    <aside className="space-y-3 rounded-xl border bg-card p-4">
      <h2 className="text-lg font-semibold">{t("panel")}</h2>
      <nav className="flex flex-col gap-2 text-sm">
        <Link href="/admin" className="rounded-md px-2 py-1 hover:bg-muted">
          {t("dashboard")}
        </Link>
        <Link href="/admin/analytics" className="rounded-md px-2 py-1 hover:bg-muted">
          {t("analytics")}
        </Link>
        <Link href="/admin/products" className="rounded-md px-2 py-1 hover:bg-muted">
          {t("products")}
        </Link>
        <Link href="/admin/categories" className="rounded-md px-2 py-1 hover:bg-muted">
          {t("categories")}
        </Link>
        <Link href="/admin/orders" className="rounded-md px-2 py-1 hover:bg-muted">
          {t("orders")}
        </Link>
        <Link href="/admin/users" className="rounded-md px-2 py-1 hover:bg-muted">
          {t("users")}
        </Link>
        <Link href="/admin/settings" className="rounded-md px-2 py-1 hover:bg-muted">
          {t("settings")}
        </Link>
      </nav>
      <LogoutButton />
    </aside>
  );
}
