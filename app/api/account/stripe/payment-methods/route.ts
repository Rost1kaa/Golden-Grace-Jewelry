import { NextResponse } from "next/server";

import { toCardView } from "@/lib/account";
import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getStripe } from "@/lib/stripe";

export async function GET() {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      stripeCustomerId: true,
    },
  });

  if (!user?.stripeCustomerId) {
    return NextResponse.json({
      cardOnFile: null,
      cards: [],
    });
  }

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

  let defaultPaymentMethodId: string | null = null;
  if (!("deleted" in customer)) {
    const defaultPm = customer.invoice_settings.default_payment_method;
    defaultPaymentMethodId = typeof defaultPm === "string" ? defaultPm : defaultPm?.id ?? null;
  }

  const cardOnFile =
    cards.find((card) => card.id === defaultPaymentMethodId) ??
    cards[0] ??
    null;

  return NextResponse.json({
    cardOnFile,
    cards,
  });
}
