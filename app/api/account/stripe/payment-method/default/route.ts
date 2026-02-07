import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { setDefaultPaymentMethodSchema } from "@/lib/schemas/account";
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

  const parsed = setDefaultPaymentMethodSchema.safeParse(body);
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

  await stripe.customers.update(user.stripeCustomerId, {
    invoice_settings: {
      default_payment_method: parsed.data.paymentMethodId,
    },
  });

  return NextResponse.json({ ok: true });
}
