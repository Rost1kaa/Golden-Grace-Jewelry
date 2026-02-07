import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { getAuthSession } from "@/lib/auth";
import { createMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const t = await getTranslations("account");
  return createMetadata({
    title: t("title"),
    description: t("subtitle"),
    path: "/account",
  });
}

export default async function AccountPage() {
  const t = await getTranslations("account");
  const tn = await getTranslations("accountNav");
  const session = await getAuthSession();
  if (!session?.user) {
    return null;
  }

  const cards = [
    { href: "/account/profile", title: tn("profile"), description: t("profileCard") },
    { href: "/account/addresses", title: tn("addresses"), description: t("addressesCard") },
    { href: "/account/security", title: tn("security"), description: t("securityCard") },
    { href: "/account/payment", title: tn("payment"), description: t("paymentCard") },
    { href: "/account/orders", title: tn("orders"), description: t("ordersCard") },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-foreground/10 bg-card p-6">
        <h2 className="text-lg font-semibold">{t("profileSummary")}</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex flex-col">
            <dt className="text-foreground/60">{t("emailLabel")}</dt>
            <dd className="font-medium">{session.user.email}</dd>
          </div>
        </dl>
        <Link
          href="/account/orders"
          className="mt-5 inline-flex rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
        >
          {t("viewOrders")}
        </Link>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="rounded-xl border border-foreground/10 bg-card/90 p-5 transition-colors hover:bg-muted/40"
          >
            <h3 className="text-base font-semibold">{card.title}</h3>
            <p className="mt-2 text-sm text-foreground/70">{card.description}</p>
          </Link>
        ))}
      </section>
    </div>
  );
}
