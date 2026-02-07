import { getLocale, getTranslations } from "next-intl/server";

import { CheckoutClient } from "@/components/checkout-client";
import { getAuthSession } from "@/lib/auth";
import { createMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const t = await getTranslations("checkout");
  return createMetadata({
    title: t("title"),
    description: "Enter shipping details and continue to secure Stripe Checkout.",
    path: "/checkout",
  });
}

export default async function CheckoutPage() {
  const locale = await getLocale();
  const session = await getAuthSession();
  return <CheckoutClient locale={locale} initialEmail={session?.user?.email} />;
}
