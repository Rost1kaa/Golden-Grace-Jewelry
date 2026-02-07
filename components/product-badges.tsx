"use client";

import { useTranslations } from "next-intl";

type Props = {
  isSaleActive: boolean;
  stock: number;
};

export function ProductBadges({ isSaleActive, stock }: Props) {
  const t = useTranslations("products");

  if (!isSaleActive && stock > 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2">
      {isSaleActive ? (
        <span className="rounded-full bg-warning/20 px-2 py-1 text-xs font-medium text-warning">
          {t("onSale")}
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
