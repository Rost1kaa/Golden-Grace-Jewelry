import type { Product } from "@prisma/client";

type DiscountShape = Pick<Product, "price" | "discountPercent">;

export function normalizeDiscountPercent(discountPercent: number | null | undefined) {
  if (!Number.isFinite(discountPercent)) {
    return 0;
  }
  return Math.min(100, Math.max(0, Math.floor(discountPercent ?? 0)));
}

export function hasDiscount(discountPercent: number | null | undefined) {
  return normalizeDiscountPercent(discountPercent) > 0;
}

export function getFinalPriceTetri(priceTetri: number, discountPercent: number | null | undefined) {
  const safePrice = Math.max(0, Math.floor(priceTetri));
  const safeDiscount = normalizeDiscountPercent(discountPercent);
  if (safeDiscount === 0) {
    return safePrice;
  }
  return Math.max(0, Math.round(safePrice * (100 - safeDiscount) / 100));
}

export function getFinalPriceCents(product: DiscountShape) {
  return getFinalPriceTetri(product.price, product.discountPercent);
}

export function isSaleActive(product: DiscountShape) {
  return hasDiscount(product.discountPercent);
}

export function formatPrice(tetri: number) {
  const amount = Math.max(0, Math.floor(tetri)) / 100;
  const formatted = Number.isInteger(amount)
    ? amount.toLocaleString("en-US")
    : amount.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });

  return `${formatted} ₾`;
}

export function formatCurrency(
  amountTetri: number,
  currency: string,
  locale: string = "en",
) {
  void currency;
  void locale;
  return formatPrice(amountTetri);
}
