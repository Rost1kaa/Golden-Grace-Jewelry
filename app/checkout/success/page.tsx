import Link from "next/link";
import { OrderStatus } from "@prisma/client";
import { getLocale, getTranslations } from "next-intl/server";

import { db } from "@/lib/db";
import { formatCurrency } from "@/lib/pricing";
import { createMetadata } from "@/lib/seo";

type Props = {
  searchParams?: {
    session_id?: string;
  };
};

export async function generateMetadata() {
  const t = await getTranslations("success");
  return createMetadata({
    title: t("title"),
    description: "Order payment status and summary.",
    path: "/checkout/success",
  });
}

export default async function OrderSuccessPage({ searchParams }: Props) {
  const t = await getTranslations("success");
  const locale = await getLocale();
  const sessionId = searchParams?.session_id;

  const order = sessionId
    ? await db.order.findUnique({
        where: { stripeSessionId: sessionId },
        include: { orderItems: true },
      })
    : null;

  if (!order) {
    return (
      <div className="rounded-xl border bg-card p-6">
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="mt-2 text-foreground/70">{t("pending")}</p>
        <Link href="/products" className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground">
          {t("backToShop")}
        </Link>
      </div>
    );
  }

  const statusText =
    order.status === OrderStatus.PAID
      ? t("paid")
      : order.status === OrderStatus.CANCELLED
        ? t("cancelled")
        : t("pending");

  const shipping =
    typeof order.shippingAddress === "object" && order.shippingAddress !== null
      ? (order.shippingAddress as Record<string, unknown>)
      : {};

  return (
    <div className="space-y-6 rounded-xl border bg-card p-6">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <p className="text-foreground/80">{statusText}</p>

      <dl className="grid gap-2 text-sm">
        <div className="flex flex-col">
          <dt className="text-foreground/70">{t("orderId")}</dt>
          <dd className="font-medium">{order.id}</dd>
        </div>
        <div className="flex flex-col">
          <dt className="text-foreground/70">{t("email")}</dt>
          <dd className="font-medium">{order.customerEmail}</dd>
        </div>
        <div className="flex flex-col">
          <dt className="text-foreground/70">{t("shipping")}</dt>
          <dd className="font-medium">
            {[shipping.fullName, shipping.line1, shipping.city, shipping.country]
              .filter(Boolean)
              .join(", ")}
          </dd>
        </div>
        <div className="flex flex-col">
          <dt className="text-foreground/70">{t("total")}</dt>
          <dd className="font-medium">
            {formatCurrency(order.totalCents, order.currency, locale)}
          </dd>
        </div>
      </dl>

      <ul className="space-y-2 rounded-md border p-4 text-sm">
        {order.orderItems.map((item) => (
          <li key={item.id} className="flex justify-between gap-3">
            <span>
              {(locale === "ka" ? item.productNameKa : item.productNameEn) + " x " + item.quantity}
            </span>
            <span>{formatCurrency(item.unitPriceCents * item.quantity, item.currency, locale)}</span>
          </li>
        ))}
      </ul>

      <Link href="/products" className="inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground">
        {t("backToShop")}
      </Link>
    </div>
  );
}
