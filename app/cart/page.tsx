import { getLocale, getTranslations } from "next-intl/server";

import { CartPageClient } from "@/components/cart-page-client";
import { createMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const t = await getTranslations("cart");
  return createMetadata({
    title: t("title"),
    description: "Review and update cart quantities before checkout.",
    path: "/cart",
  });
}

export default async function CartPage() {
  const locale = await getLocale();
  return <CartPageClient locale={locale} />;
}
