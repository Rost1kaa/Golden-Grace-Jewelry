import type { Product } from "@prisma/client";

import { asDate } from "@/lib/utils";

type SaleShape = Pick<
  Product,
  "basePriceCents" | "salePriceCents" | "saleStartsAt" | "saleEndsAt"
>;

type SaleInput = {
  basePriceCents: number;
  salePriceCents: number | null;
  saleStartsAt: Date | null;
  saleEndsAt: Date | null;
};

export function validateSaleConfiguration(input: SaleInput) {
  const errors: string[] = [];

  if (
    input.salePriceCents !== null &&
    input.salePriceCents >= input.basePriceCents
  ) {
    errors.push("saleMustBeLowerThanBase");
  }

  if (input.salePriceCents !== null && input.salePriceCents <= 0) {
    errors.push("salePriceMustBePositive");
  }

  if (input.saleStartsAt && input.saleEndsAt && input.saleStartsAt > input.saleEndsAt) {
    errors.push("saleStartMustBeBeforeEnd");
  }

  return errors;
}

export function isSaleActive(product: SaleShape, now: Date = new Date()) {
  if (!product.salePriceCents) {
    return false;
  }

  const starts = asDate(product.saleStartsAt);
  const ends = asDate(product.saleEndsAt);

  if (starts && now < starts) {
    return false;
  }
  if (ends && now > ends) {
    return false;
  }

  return product.salePriceCents > 0 && product.salePriceCents < product.basePriceCents;
}

export function getFinalPriceCents(product: SaleShape, now: Date = new Date()) {
  if (isSaleActive(product, now)) {
    return product.salePriceCents ?? product.basePriceCents;
  }
  return product.basePriceCents;
}

export function formatCurrency(
  amountCents: number,
  currency: string,
  locale: string = "en",
) {
  return new Intl.NumberFormat(locale === "ka" ? "ka-GE" : "en-US", {
    style: "currency",
    currency,
    currencyDisplay: "narrowSymbol",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amountCents / 100);
}
