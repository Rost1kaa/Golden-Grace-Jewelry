"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { useCartStore } from "@/store/cart-store";

type Props = {
  product: {
    id: string;
    slug: string;
    nameEn: string;
    nameKa: string;
    image: string | null;
    unitPriceCents: number;
    basePriceCents: number;
    currency: string;
    stock: number;
  };
  className?: string;
};

export function AddToCartButton({ product, className }: Props) {
  const t = useTranslations("products");
  const addItem = useCartStore((state) => state.addItem);
  const [added, setAdded] = useState(false);

  const disabled = product.stock <= 0;

  return (
    <button
      type="button"
      className={className ?? "rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"}
      disabled={disabled}
      onClick={() => {
        addItem(
          {
            productId: product.id,
            slug: product.slug,
            nameEn: product.nameEn,
            nameKa: product.nameKa,
            image: product.image,
            unitPriceCents: product.unitPriceCents,
            basePriceCents: product.basePriceCents,
            currency: product.currency,
            stock: product.stock,
          },
          1,
        );
        setAdded(true);
        setTimeout(() => setAdded(false), 1200);
      }}
    >
      {disabled ? t("outOfStock") : added ? t("addedToCart") : t("addToCart")}
    </button>
  );
}
