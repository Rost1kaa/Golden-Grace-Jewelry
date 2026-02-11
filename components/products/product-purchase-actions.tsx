"use client";

import { Minus, Plus } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { useCartStore } from "@/store/cart-store";

type Props = {
  product: {
    id: string;
    slug: string;
    name: string;
    nameEn: string;
    nameKa: string;
    image: string | null;
    unitPriceCents: number;
    basePriceCents: number;
    currency: string;
    stock: number;
  };
  initialIsAuthenticated: boolean;
};

export function ProductPurchaseActions({ product, initialIsAuthenticated }: Props) {
  const t = useTranslations("products");
  const router = useRouter();
  const { data: session } = useSession();
  const addItem = useCartStore((state) => state.addItem);
  const clearCart = useCartStore((state) => state.clear);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [submittingBuyNow, setSubmittingBuyNow] = useState(false);

  const outOfStock = product.stock <= 0;
  const isAuthenticated = initialIsAuthenticated || Boolean(session?.user);

  function redirectToLogin() {
    const callbackUrl = `/products/${product.slug}`;
    router.push(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  function decrease() {
    setQuantity((current) => Math.max(1, current - 1));
  }

  function increase() {
    setQuantity((current) => Math.min(product.stock, current + 1));
  }

  function addCurrentProductToCart() {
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
      quantity,
    );
  }

  function handleAddToCart() {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }

    addCurrentProductToCart();
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  }

  function handleBuyNow() {
    if (!isAuthenticated) {
      redirectToLogin();
      return;
    }

    setSubmittingBuyNow(true);
    clearCart();
    addCurrentProductToCart();
    router.push("/checkout");
  }

  return (
    <div className="space-y-3 rounded-2xl border border-foreground/10 bg-card/95 p-3 sm:space-y-4 sm:p-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs font-medium uppercase tracking-[0.14em] text-foreground/65 sm:text-sm sm:tracking-[0.16em]">
          {t("quantity")}
        </p>
        <div className="inline-flex items-center rounded-full border border-foreground/15 bg-background/80 p-1">
          <button
            type="button"
            onClick={decrease}
            disabled={outOfStock || quantity <= 1}
            className="rounded-full p-2 transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={t("decreaseQuantity")}
          >
            <Minus className="h-4 w-4" />
          </button>
          <span
            className="min-w-9 text-center text-sm font-medium sm:min-w-10 sm:text-base"
            aria-live="polite"
            aria-label={t("quantitySelectedAria", { quantity })}
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={increase}
            disabled={outOfStock || quantity >= product.stock}
            className="rounded-full p-2 transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
            aria-label={t("increaseQuantity")}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {outOfStock ? <p className="text-sm font-medium text-danger">{t("outOfStock")}</p> : null}

      <div className="grid gap-2.5 sm:grid-cols-2 sm:gap-3">
        <button
          type="button"
          onClick={handleBuyNow}
          disabled={outOfStock || submittingBuyNow}
          className="rounded-full bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-opacity disabled:cursor-not-allowed disabled:opacity-55 sm:px-5 sm:py-3"
          aria-label={t("buyNowAria", { name: product.name })}
        >
          {t("buyNow")}
        </button>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={outOfStock || submittingBuyNow}
          className="rounded-full border border-foreground/20 bg-background/80 px-4 py-2.5 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-55 sm:px-5 sm:py-3"
          aria-label={t("addToCartAria", { name: product.name })}
        >
          {added ? t("addedToCart") : t("addToCart")}
        </button>
      </div>
    </div>
  );
}
