import { OrderStatus } from "@prisma/client";
import { NextResponse } from "next/server";

import { getAuthSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { env } from "@/lib/env";
import { computeTotalCents, getProductsForCheckout, validateStock } from "@/lib/orders";
import { getStripe } from "@/lib/stripe";
import { checkoutSchema } from "@/lib/validators";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "INVALID_PAYLOAD", details: parsed.error.flatten() },
        { status: 400 },
      );
    }

    const resolvedItems = await getProductsForCheckout(parsed.data.items);
    const stock = validateStock(resolvedItems);
    if (!stock.ok) {
      return NextResponse.json(
        {
          error: "INSUFFICIENT_STOCK",
          details: stock.failures,
        },
        { status: 409 },
      );
    }

    const currencies = new Set(resolvedItems.map((item) => item.product.currency));
    if (currencies.size !== 1) {
      return NextResponse.json({ error: "MIXED_CURRENCIES" }, { status: 400 });
    }

    const currency = resolvedItems[0].product.currency;
    const totalCents = computeTotalCents(resolvedItems);
    const session = await getAuthSession();
    const customerEmail = parsed.data.customerEmail.trim().toLowerCase();

    const order = await db.order.create({
      data: {
        userId: session?.user?.id ?? null,
        customerEmail,
        status: OrderStatus.PENDING,
        totalCents,
        currency,
        shippingAddress: parsed.data.shippingAddress,
        orderItems: {
          create: resolvedItems.map((item) => ({
            productId: item.product.id,
            productNameKa: item.product.nameKa,
            productNameEn: item.product.nameEn,
            unitPriceCents: item.finalPriceCents,
            quantity: item.quantity,
            currency: item.product.currency,
          })),
        },
      },
      include: {
        orderItems: true,
      },
    });

    const stripe = getStripe();
    const siteUrl = env.NEXT_PUBLIC_SITE_URL || "https://golden-grace.vercel.app";
    const stripeSession = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      customer_email: customerEmail,
      line_items: resolvedItems.map((item) => ({
        quantity: item.quantity,
        price_data: {
          currency: item.product.currency.toLowerCase(),
          product_data: {
            name: item.product.nameEn,
            metadata: {
              productId: item.product.id,
              slug: item.product.slug,
            },
          },
          unit_amount: item.finalPriceCents,
        },
      })),
      metadata: {
        orderId: order.id,
      },
      success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteUrl}/checkout?cancelled=1`,
    });

    await db.order.update({
      where: { id: order.id },
      data: {
        stripeSessionId: stripeSession.id,
      },
    });

    if (!stripeSession.url) {
      return NextResponse.json({ error: "STRIPE_URL_MISSING" }, { status: 500 });
    }

    return NextResponse.json({
      url: stripeSession.url,
      orderId: order.id,
    });
  } catch (error) {
    console.error("Checkout session error", error);
    return NextResponse.json({ error: "CHECKOUT_FAILED" }, { status: 500 });
  }
}
