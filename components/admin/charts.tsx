"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useTranslations } from "next-intl";

type RevenuePoint = { date: string; revenueCents: number };
type OrderPoint = { date: string; orders: number };
type TopProductPoint = { productName: string; quantity: number };

type Props = {
  revenueByDay: RevenuePoint[];
  ordersByDay: OrderPoint[];
  topProducts: TopProductPoint[];
  locale: string;
  currency: string;
};

export function AdminCharts({
  revenueByDay,
  ordersByDay,
  topProducts,
  locale,
  currency,
}: Props) {
  const t = useTranslations("admin");
  const formatter = new Intl.NumberFormat(locale === "ka" ? "ka-GE" : "en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  });

  return (
    <div className="grid gap-6">
      <section className="rounded-xl border bg-card p-4">
        <h3 className="mb-4 font-semibold">{t("revenueByDay")}</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={revenueByDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value) => formatter.format(Number(value) / 100)} />
              <Line type="monotone" dataKey="revenueCents" stroke="hsl(var(--primary))" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="rounded-xl border bg-card p-4">
        <h3 className="mb-4 font-semibold">{t("ordersByDay")}</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ordersByDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="orders" fill="hsl(var(--primary))" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
      <section className="rounded-xl border bg-card p-4">
        <h3 className="mb-4 font-semibold">{t("topProducts")}</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={topProducts} layout="vertical" margin={{ left: 30 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis type="category" dataKey="productName" width={140} />
              <Tooltip />
              <Bar dataKey="quantity" fill="hsl(var(--success))" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
