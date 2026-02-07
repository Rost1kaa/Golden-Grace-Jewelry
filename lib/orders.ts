import type { Product } from "@prisma/client";

import { db } from "@/lib/db";
import { getFinalPriceCents } from "@/lib/pricing";

export type CartCheckoutItem = {
  productId: string;
  quantity: number;
};

export type CheckoutResolvedItem = {
  product: Product;
  quantity: number;
  finalPriceCents: number;
};

export async function getProductsForCheckout(items: CartCheckoutItem[]) {
  const ids = items.map((item) => item.productId);
  const products = await db.product.findMany({
    where: {
      id: { in: ids },
      isActive: true,
      isArchived: false,
    },
  });

  const map = new Map(products.map((product) => [product.id, product]));
  const resolved: CheckoutResolvedItem[] = [];

  for (const item of items) {
    const product = map.get(item.productId);
    if (!product) {
      throw new Error(`missing_product:${item.productId}`);
    }
    resolved.push({
      product,
      quantity: item.quantity,
      finalPriceCents: getFinalPriceCents(product),
    });
  }

  return resolved;
}

export function validateStock(items: CheckoutResolvedItem[]) {
  const failures = items
    .filter((item) => item.quantity > item.product.stock)
    .map((item) => ({
      productId: item.product.id,
      nameEn: item.product.nameEn,
      nameKa: item.product.nameKa,
      requested: item.quantity,
      stock: item.product.stock,
    }));

  return {
    ok: failures.length === 0,
    failures,
  };
}

export function computeTotalCents(items: CheckoutResolvedItem[]) {
  return items.reduce((sum, item) => sum + item.finalPriceCents * item.quantity, 0);
}

export async function getOrderBySessionId(sessionId: string) {
  return db.order.findUnique({
    where: { stripeSessionId: sessionId },
    include: {
      orderItems: true,
      user: true,
    },
  });
}

export async function linkOrdersToUserByEmail(userId: string, email: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) {
    return;
  }

  await db.order.updateMany({
    where: {
      userId: null,
      customerEmail: {
        equals: normalizedEmail,
        mode: "insensitive",
      },
    },
    data: {
      userId,
    },
  });
}

export async function getOrdersForUser(userId: string, email: string) {
  await linkOrdersToUserByEmail(userId, email);

  return db.order.findMany({
    where: {
      OR: [
        { userId },
        {
          customerEmail: {
            equals: email.trim().toLowerCase(),
            mode: "insensitive",
          },
        },
      ],
    },
    include: {
      orderItems: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}
