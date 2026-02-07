import { getLocale, getTranslations } from "next-intl/server";

import { getAuthSession } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/orders";
import { formatCurrency } from "@/lib/pricing";
import { createMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const t = await getTranslations("accountOrders");
  return createMetadata({
    title: t("title"),
    description: t("subtitle"),
    path: "/account/orders",
  });
}

export default async function AccountOrdersPage() {
  const t = await getTranslations("accountOrders");
  const locale = await getLocale();
  const session = await getAuthSession();
  if (!session?.user) {
    return null;
  }

  const orders = await getOrdersForUser(session.user.id, session.user.email);

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-foreground/10 bg-card p-6">
        <h2 className="text-2xl font-semibold">{t("title")}</h2>
        <p className="mt-2 text-sm text-foreground/70">{t("subtitle")}</p>
      </header>

      {orders.length === 0 ? (
        <div className="rounded-2xl border bg-card p-6 text-sm text-foreground/70">{t("empty")}</div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article key={order.id} className="rounded-2xl border bg-card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-foreground/60">{t("orderId")}</p>
                  <p className="font-medium">{order.id}</p>
                </div>
                <div className="rounded-full bg-muted px-3 py-1 text-xs font-medium">{order.status}</div>
              </div>
              <div className="mt-4 grid gap-4 text-sm md:grid-cols-3">
                <div>
                  <p className="text-foreground/60">{t("date")}</p>
                  <p className="font-medium">{order.createdAt.toLocaleDateString(locale)}</p>
                </div>
                <div>
                  <p className="text-foreground/60">{t("total")}</p>
                  <p className="font-medium">{formatCurrency(order.totalCents, order.currency, locale)}</p>
                </div>
                <div>
                  <p className="text-foreground/60">{t("itemsCount")}</p>
                  <p className="font-medium">{order.orderItems.length}</p>
                </div>
              </div>
              <ul className="mt-4 space-y-2 border-t pt-4 text-sm">
                {order.orderItems.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3">
                    <span>{(locale === "ka" ? item.productNameKa : item.productNameEn) + " x " + item.quantity}</span>
                    <span>{formatCurrency(item.unitPriceCents * item.quantity, item.currency, locale)}</span>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
