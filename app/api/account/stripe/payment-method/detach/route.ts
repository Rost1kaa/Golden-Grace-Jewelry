import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { detachPaymentMethodSchema } from "@/lib/schemas/account";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const session = await getAuthSession();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) {
    return NextResponse.json({ error: "INVALID_BODY" }, { status: 400 });
  }

  const parsed = detachPaymentMethodSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "VALIDATION_ERROR" }, { status: 400 });
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { stripeCustomerId: true },
  });

  if (!user?.stripeCustomerId) {
    return NextResponse.json({ error: "NO_CUSTOMER" }, { status: 400 });
  }

  const stripe = getStripe();
  const paymentMethod = await stripe.paymentMethods.retrieve(parsed.data.paymentMethodId);
  if (paymentMethod.customer !== user.stripeCustomerId) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  const customer = await stripe.customers.retrieve(user.stripeCustomerId);
  const defaultPaymentMethod =
    "deleted" in customer
      ? null
      : typeof customer.invoice_settings.default_payment_method === "string"
        ? customer.invoice_settings.default_payment_method
        : customer.invoice_settings.default_payment_method?.id ?? null;

  await stripe.paymentMethods.detach(parsed.data.paymentMethodId);

  if (defaultPaymentMethod === parsed.data.paymentMethodId && !("deleted" in customer)) {
    const remaining = await stripe.paymentMethods.list({
      customer: user.stripeCustomerId,
      type: "card",
      limit: 1,
    });

    await stripe.customers.update(user.stripeCustomerId, {
      invoice_settings: {
        default_payment_method: remaining.data[0]?.id ?? null,
      },
    });
  }

  return NextResponse.json({ ok: true });
}
