"use client";

import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

import { formatCurrency } from "@/lib/pricing";
import { useCartStore } from "@/store/cart-store";

type Props = {
  locale: string;
};

export function CartPageClient({ locale }: Props) {
  const t = useTranslations("cart");
  const items = useCartStore((state) => state.items);
  const setQuantity = useCartStore((state) => state.setQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPriceCents * item.quantity, 0),
    [items],
  );

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      {items.length === 0 ? (
        <div className="rounded-xl border bg-card p-6">
          <p className="text-foreground/70">{t("empty")}</p>
          <Link href="/products" className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground">
            {t("continueShopping")}
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            {items.map((item) => (
              <article key={item.productId} className="flex gap-4 rounded-xl border bg-card p-4">
                <div className="relative h-24 w-24 overflow-hidden rounded-md bg-muted">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={locale === "ka" ? item.nameKa : item.nameEn}
                      fill
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <p className="font-medium">{locale === "ka" ? item.nameKa : item.nameEn}</p>
                  <p className="text-sm text-foreground/70">
                    {formatCurrency(item.unitPriceCents, item.currency, locale)}
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      className="rounded border px-2 py-1"
                      onClick={() => setQuantity(item.productId, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span className="min-w-8 text-center">{item.quantity}</span>
                    <button
                      type="button"
                      className="rounded border px-2 py-1"
                      onClick={() => setQuantity(item.productId, item.quantity + 1)}
                    >
                      +
                    </button>
                    <button
                      type="button"
                      className="ml-auto text-sm text-danger"
                      onClick={() => removeItem(item.productId)}
                    >
                      {t("remove")}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <aside className="h-fit rounded-xl border bg-card p-4">
            <p className="text-sm text-foreground/70">{t("subtotal")}</p>
            <p className="text-2xl font-semibold">
              {formatCurrency(total, items[0]?.currency ?? "GEL", locale)}
            </p>
            <Link
              href="/checkout"
              className="mt-4 block rounded-md bg-primary px-4 py-2 text-center text-primary-foreground"
            >
              {t("checkout")}
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
