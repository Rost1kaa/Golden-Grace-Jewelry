"use client";

import { useTranslations } from "next-intl";

type Props = {
  discountPercent: number;
  stock: number;
};

export function ProductBadges({ discountPercent, stock }: Props) {
  const t = useTranslations("products");
  const hasDiscount = discountPercent > 0;

  if (!hasDiscount && stock > 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {hasDiscount ? (
        <span className="rounded-full bg-warning/20 px-2 py-1 text-xs font-medium text-warning">
          -{discountPercent}%
        </span>
      ) : null}
      {stock <= 0 ? (
        <span className="rounded-full bg-danger/20 px-2 py-1 text-xs font-medium text-danger">
          {t("outOfStock")}
        </span>
      ) : null}
    </div>
  );
}
