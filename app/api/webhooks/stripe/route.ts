import { OrderStatus, Prisma } from "@prisma/client";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import Stripe from "stripe";

import { db } from "@/lib/db";
import { requireEnv } from "@/lib/env";
import { sendOrderCancelledEmail, sendOrderConfirmationEmail } from "@/lib/mailer";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

type OrderWithItems = Prisma.OrderGetPayload<{
  include: { orderItems: true };
}>;

async function handleCheckoutCompleted(session: Stripe.Checkout.Session) {
  const stripePaymentIntentId =
    typeof session.payment_intent === "string" ? session.payment_intent : null;

  let paidOrder: OrderWithItems | null = null;
  let cancelledOrder: OrderWithItems | null = null;

  try {
    const result = await db.$transaction(
      async (tx) => {
        const order = await tx.order.findUnique({
          where: { stripeSessionId: session.id },
          include: {
            orderItems: true,
          },
        });

        if (!order || order.status !== OrderStatus.PENDING) {
          return { state: "IGNORED" as const };
        }

        for (const item of order.orderItems) {
          const product = await tx.product.findUnique({
            where: { id: item.productId },
            select: { stock: true },
          });

          if (!product || product.stock < item.quantity) {
            throw new Error("INSUFFICIENT_STOCK");
          }
        }

        for (const item of order.orderItems) {
          const updated = await tx.product.updateMany({
            where: {
              id: item.productId,
              stock: {
                gte: item.quantity,
              },
            },
            data: {
              stock: {
                decrement: item.quantity,
              },
            },
          });

          if (updated.count === 0) {
            throw new Error("INSUFFICIENT_STOCK");
          }
        }

        const paid = await tx.order.update({
          where: { id: order.id },
          data: {
            status: OrderStatus.PAID,
            stripePaymentIntentId,
          },
          include: {
            orderItems: true,
          },
        });

        return { state: "PAID" as const, order: paid };
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      },
    );

    if (result.state === "PAID") {
      paidOrder = result.order;
    }
  } catch (error) {
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") {
      const order = await db.order.findUnique({
        where: { stripeSessionId: session.id },
        include: {
          orderItems: true,
        },
      });

      if (order && order.status === OrderStatus.PENDING) {
        cancelledOrder = await db.order.update({
          where: { id: order.id },
          data: {
            status: OrderStatus.CANCELLED,
            stripePaymentIntentId,
          },
          include: {
            orderItems: true,
          },
        });
      }
    } else {
      throw error;
    }
  }

  if (paidOrder) {
    await sendOrderConfirmationEmail(paidOrder);
  }

  if (cancelledOrder) {
    await sendOrderCancelledEmail(cancelledOrder);
  }
}

export async function POST(request: Request) {
  const body = await request.text();
  const signature = headers().get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "Missing stripe signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      requireEnv("STRIPE_WEBHOOK_SECRET"),
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Invalid webhook";
    return NextResponse.json({ error: message }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    await handleCheckoutCompleted(event.data.object as Stripe.Checkout.Session);
  }

  return NextResponse.json({ received: true });
}
