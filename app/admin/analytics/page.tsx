import { getLocale, getTranslations } from "next-intl/server";

import { AdminCharts } from "@/components/admin/charts";
import { db } from "@/lib/db";
import { getOrdersByDay, getRevenueByDay, getTopProductsByQuantity } from "@/lib/analytics";

type Props = {
  searchParams?: {
    preset?: string;
    from?: string;
    to?: string;
    currency?: string;
  };
};

export default async function AnalyticsPage({ searchParams }: Props) {
  const t = await getTranslations("admin");
  const locale = await getLocale();

  const preset = searchParams?.preset === "30d" ? "30d" : "7d";
  const currency = searchParams?.currency || undefined;
  const from = searchParams?.from ? new Date(searchParams.from) : undefined;
  const to = searchParams?.to ? new Date(searchParams.to) : undefined;

  const filters = {
    preset,
    currency,
    ...(from && to ? { from, to } : {}),
  } as const;

  const [revenueByDay, ordersByDay, topProducts, currencies] = await Promise.all([
    getRevenueByDay(filters),
    getOrdersByDay(filters),
    getTopProductsByQuantity(filters),
    db.order.findMany({
      distinct: ["currency"],
      select: { currency: true },
      where: {
        status: "PAID",
      },
    }),
  ]);

  const currencyOptions = currencies.map((row) => row.currency);
  const selectedCurrency = currency ?? currencyOptions[0] ?? "GEL";

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{t("analytics")}</h1>
      <form className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-5">
        <select name="preset" defaultValue={preset} className="rounded-md border bg-background px-3 py-2">
          <option value="7d">{t("last7Days")}</option>
          <option value="30d">{t("last30Days")}</option>
        </select>
        <input
          type="date"
          name="from"
          defaultValue={searchParams?.from}
          className="rounded-md border bg-background px-3 py-2"
        />
        <input
          type="date"
          name="to"
          defaultValue={searchParams?.to}
          className="rounded-md border bg-background px-3 py-2"
        />
        <select
          name="currency"
          defaultValue={searchParams?.currency ?? ""}
          className="rounded-md border bg-background px-3 py-2"
        >
          <option value="">{t("allCurrencies")}</option>
          {currencyOptions.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
        <button type="submit" className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
          {t("filters")}
        </button>
      </form>

      <AdminCharts
        revenueByDay={revenueByDay}
        ordersByDay={ordersByDay}
        topProducts={topProducts}
        locale={locale}
        currency={selectedCurrency}
      />
    </div>
  );
}
