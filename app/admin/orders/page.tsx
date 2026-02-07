import Link from "next/link";
import { OrderStatus } from "@prisma/client";
import { getLocale, getTranslations } from "next-intl/server";

import { db } from "@/lib/db";
import { formatCurrency } from "@/lib/pricing";

type Props = {
  searchParams?: {
    status?: string;
    from?: string;
    to?: string;
  };
};

export default async function OrdersPage({ searchParams }: Props) {
  const t = await getTranslations("admin");
  const tc = await getTranslations("common");
  const locale = await getLocale();

  const status =
    searchParams?.status && Object.values(OrderStatus).includes(searchParams.status as OrderStatus)
      ? (searchParams.status as OrderStatus)
      : undefined;

  const from = searchParams?.from ? new Date(searchParams.from) : undefined;
  const to = searchParams?.to ? new Date(searchParams.to) : undefined;

  const orders = await db.order.findMany({
    where: {
      ...(status ? { status } : {}),
      ...(from || to
        ? {
            createdAt: {
              ...(from ? { gte: from } : {}),
              ...(to ? { lte: to } : {}),
            },
          }
        : {}),
    },
    include: {
      orderItems: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{t("orders")}</h1>

      <form className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-4">
        <select name="status" defaultValue={searchParams?.status ?? ""} className="rounded-md border bg-background px-3 py-2">
          <option value="">{t("allStatuses")}</option>
          {Object.values(OrderStatus).map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
        <input type="date" name="from" defaultValue={searchParams?.from} className="rounded-md border bg-background px-3 py-2" />
        <input type="date" name="to" defaultValue={searchParams?.to} className="rounded-md border bg-background px-3 py-2" />
        <button type="submit" className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
          {t("filters")}
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="min-w-full text-sm">
          <thead className="border-b text-left">
            <tr>
              <th className="px-3 py-2">{tc("id")}</th>
              <th className="px-3 py-2">{tc("email")}</th>
              <th className="px-3 py-2">{t("status")}</th>
              <th className="px-3 py-2">{t("price")}</th>
              <th className="px-3 py-2">{tc("date")}</th>
              <th className="px-3 py-2">{t("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b last:border-b-0">
                <td className="px-3 py-2">{order.id.slice(0, 12)}...</td>
                <td className="px-3 py-2">{order.customerEmail}</td>
                <td className="px-3 py-2">{order.status}</td>
                <td className="px-3 py-2">
                  {formatCurrency(order.totalCents, order.currency, locale)}
                </td>
                <td className="px-3 py-2">{order.createdAt.toLocaleDateString()}</td>
                <td className="px-3 py-2">
                  <Link href={`/admin/orders/${order.id}`} className="text-primary">
                    {tc("view")}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
