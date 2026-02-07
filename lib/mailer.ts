import type { Order, OrderItem } from "@prisma/client";

import { env } from "@/lib/env";
import { formatCurrency } from "@/lib/pricing";
import { getResend } from "@/lib/resend";

type OrderWithItems = Order & {
  orderItems: OrderItem[];
};

function renderItems(order: OrderWithItems) {
  return order.orderItems
    .map((item) => {
      return `<li>${item.productNameEn} x ${item.quantity} - ${formatCurrency(
        item.unitPriceCents * item.quantity,
        item.currency,
      )}</li>`;
    })
    .join("");
}

export async function sendOrderConfirmationEmail(order: OrderWithItems) {
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) {
    return;
  }

  const resend = getResend();
  await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to: order.customerEmail,
    subject: `Golden Grace order confirmed: ${order.id}`,
    html: `<h1>Golden Grace: Order confirmed</h1><p>Thank you for your purchase.</p><ul>${renderItems(
      order,
    )}</ul><p>Total: ${formatCurrency(order.totalCents, order.currency)}</p>`,
  });
}

export async function sendOrderCancelledEmail(order: OrderWithItems) {
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) {
    return;
  }

  const resend = getResend();
  await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to: order.customerEmail,
    subject: `Golden Grace order cancelled: ${order.id}`,
    html: `<h1>Golden Grace: Order cancelled</h1><p>Your payment will be refunded because stock changed before fulfillment.</p><ul>${renderItems(
      order,
    )}</ul><p>Support: ${env.RESEND_FROM_EMAIL}</p>`,
  });
}
