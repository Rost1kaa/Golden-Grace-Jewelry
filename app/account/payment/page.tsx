import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { PaymentMethodsClient } from "@/components/account/payment-methods-client";
import { toCardView } from "@/lib/account";
import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { createMetadata } from "@/lib/seo";
import { getStripe } from "@/lib/stripe";

type CardView = {
  id: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
} | null;

export async function generateMetadata() {
  const t = await getTranslations("accountPayment");
  return createMetadata({
    title: t("title"),
    description: t("subtitle"),
    path: "/account/payment",
  });
}

export default async function AccountPaymentPage() {
  const session = await getAuthSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/account/payment");
  }

  let cardOnFile: CardView = null;

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { stripeCustomerId: true },
  });

  if (user?.stripeCustomerId && env.STRIPE_SECRET_KEY) {
    try {
      const stripe = getStripe();
      const [customer, paymentMethods] = await Promise.all([
        stripe.customers.retrieve(user.stripeCustomerId),
        stripe.paymentMethods.list({
          customer: user.stripeCustomerId,
          type: "card",
          limit: 10,
        }),
      ]);

      const cards = paymentMethods.data
        .map(toCardView)
        .filter((card): card is NonNullable<typeof card> => Boolean(card));
      const defaultPaymentMethodId =
        "deleted" in customer
          ? null
          : typeof customer.invoice_settings.default_payment_method === "string"
            ? customer.invoice_settings.default_payment_method
            : customer.invoice_settings.default_payment_method?.id ?? null;

      cardOnFile =
        cards.find((card) => card.id === defaultPaymentMethodId) ??
        cards[0] ??
        null;
    } catch (error) {
      console.error("Failed to load payment methods", error);
    }
  }

  return (
    <PaymentMethodsClient
      publishableKey={env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY}
      initialCardOnFile={cardOnFile}
    />
  );
}
