import { NextResponse } from "next/server";

import { ensureStripeCustomerId } from "@/lib/account";
import { getAuthSession } from "@/lib/auth";
import { getStripe } from "@/lib/stripe";

export async function POST() {
  const session = await getAuthSession();
  if (!session?.user?.id || !session.user.email) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  const customerId = await ensureStripeCustomerId({
    userId: session.user.id,
    email: session.user.email,
  });

  if (!customerId) {
    return NextResponse.json({ error: "USER_NOT_FOUND" }, { status: 404 });
  }

  const stripe = getStripe();
  const setupIntent = await stripe.setupIntents.create({
    customer: customerId,
    usage: "off_session",
    payment_method_types: ["card"],
    metadata: {
      userId: session.user.id,
    },
  });

  return NextResponse.json({
    clientSecret: setupIntent.client_secret,
  });
}
