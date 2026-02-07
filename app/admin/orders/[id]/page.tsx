import { notFound } from "next/navigation";
import { OrderStatus } from "@prisma/client";
import { getLocale, getTranslations } from "next-intl/server";

import { updateOrderAction } from "@/app/admin/actions";
import { db } from "@/lib/db";
import { formatCurrency } from "@/lib/pricing";

type Props = {
  params: {
    id: string;
  };
};

export default async function OrderDetailsPage({ params }: Props) {
  const t = await getTranslations("admin");
  const locale = await getLocale();
  const order = await db.order.findUnique({
    where: { id: params.id },
    include: {
      orderItems: true,
      user: true,
    },
  });

  if (!order) {
    notFound();
  }

  const shipping =
    typeof order.shippingAddress === "object" && order.shippingAddress !== null
      ? (order.shippingAddress as Record<string, unknown>)
      : {};

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{t("orders")}</h1>

      <section className="rounded-xl border bg-card p-4">
        <dl className="grid gap-2 text-sm">
          <div>
            <dt className="text-foreground/70">{t("id")}</dt>
            <dd className="font-medium">{order.id}</dd>
          </div>
          <div>
            <dt className="text-foreground/70">{t("customer")}</dt>
            <dd className="font-medium">{order.customerEmail}</dd>
          </div>
          <div>
            <dt className="text-foreground/70">{t("price")}</dt>
            <dd className="font-medium">
              {formatCurrency(order.totalCents, order.currency, locale)}
            </dd>
          </div>
          <div>
            <dt className="text-foreground/70">{t("status")}</dt>
            <dd className="font-medium">{order.status}</dd>
          </div>
          <div>
            <dt className="text-foreground/70">{t("shipping")}</dt>
            <dd className="font-medium">
              {[shipping.fullName, shipping.line1, shipping.city, shipping.country]
                .filter(Boolean)
                .join(", ")}
            </dd>
          </div>
        </dl>
      </section>

      <section className="rounded-xl border bg-card p-4">
        <h2 className="mb-3 text-lg font-semibold">{t("items")}</h2>
        <ul className="space-y-2">
          {order.orderItems.map((item) => (
            <li key={item.id} className="flex justify-between gap-2 border-b pb-2 text-sm last:border-b-0">
              <span>{(locale === "ka" ? item.productNameKa : item.productNameEn) + " x " + item.quantity}</span>
              <span>{formatCurrency(item.unitPriceCents * item.quantity, item.currency, locale)}</span>
            </li>
          ))}
        </ul>
      </section>

      <form action={updateOrderAction} className="space-y-3 rounded-xl border bg-card p-4">
        <input type="hidden" name="orderId" value={order.id} />
        <label className="block space-y-1">
          <span className="text-sm">{t("status")}</span>
          <select
            name="status"
            defaultValue={order.status}
            className="w-full rounded-md border bg-background px-3 py-2"
          >
            {Object.values(OrderStatus).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </select>
        </label>
        <label className="block space-y-1">
          <span className="text-sm">{t("notes")}</span>
          <textarea
            name="fulfillmentNotes"
            defaultValue={order.fulfillmentNotes ?? ""}
            className="h-24 w-full rounded-md border bg-background px-3 py-2"
          />
        </label>
        <button type="submit" className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
          {t("update")}
        </button>
      </form>
    </div>
  );
}
