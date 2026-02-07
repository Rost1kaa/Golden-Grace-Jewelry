import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";

import { AdminCharts } from "@/components/admin/charts";
import { getDashboardOverview, getOrdersByDay, getRevenueByDay, getTopProductsByQuantity } from "@/lib/analytics";
import { formatCurrency } from "@/lib/pricing";

export default async function AdminDashboardPage() {
  const t = await getTranslations("admin");
  const locale = await getLocale();

  const overview = await getDashboardOverview();
  const [revenueByDay, ordersByDay, topProducts] = await Promise.all([
    getRevenueByDay({ preset: "7d" }),
    getOrdersByDay({ preset: "7d" }),
    getTopProductsByQuantity({ preset: "7d" }),
  ]);

  const defaultCurrency = overview.recentOrders[0]?.currency ?? "USD";

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{t("dashboard")}</h1>

      <section className="grid gap-4 md:grid-cols-3">
        <article className="rounded-xl border bg-card p-4">
          <p className="text-sm text-foreground/70">{t("totalRevenue")}</p>
          <p className="text-2xl font-semibold">
            {formatCurrency(overview.totalRevenueCents, defaultCurrency, locale)}
          </p>
        </article>
        <article className="rounded-xl border bg-card p-4">
          <p className="text-sm text-foreground/70">{t("totalOrders")}</p>
          <p className="text-2xl font-semibold">{overview.paidOrderCount}</p>
        </article>
        <article className="rounded-xl border bg-card p-4">
          <p className="text-sm text-foreground/70">{t("totalItemsSold")}</p>
          <p className="text-2xl font-semibold">{overview.totalItemsSold}</p>
        </article>
      </section>

      <section className="rounded-xl border bg-card p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{t("recentOrders")}</h2>
          <Link href="/admin/orders" className="text-sm text-primary">
            {t("orders")}
          </Link>
        </div>
        {overview.recentOrders.length === 0 ? (
          <p className="text-foreground/70">{t("noOrders")}</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b text-left">
                  <th className="py-2">{t("id")}</th>
                  <th className="py-2">{t("email")}</th>
                  <th className="py-2">{t("status")}</th>
                  <th className="py-2">{t("price")}</th>
                </tr>
              </thead>
              <tbody>
                {overview.recentOrders.map((order) => (
                  <tr key={order.id} className="border-b last:border-b-0">
                    <td className="py-2">
                      <Link href={`/admin/orders/${order.id}`} className="text-primary">
                        {order.id.slice(0, 10)}...
                      </Link>
                    </td>
                    <td className="py-2">{order.customerEmail}</td>
                    <td className="py-2">{order.status}</td>
                    <td className="py-2">
                      {formatCurrency(order.totalCents, order.currency, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <AdminCharts
        revenueByDay={revenueByDay}
        ordersByDay={ordersByDay}
        topProducts={topProducts}
        locale={locale}
        currency={defaultCurrency}
      />
    </div>
  );
}
