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
    <div className="space-y-5 sm:space-y-6">
      <h1 className="text-2xl font-semibold sm:text-3xl">{t("title")}</h1>
      {items.length === 0 ? (
        <div className="rounded-xl border bg-card p-5 sm:p-6">
          <p className="text-foreground/70">{t("empty")}</p>
          <Link href="/products" className="mt-4 inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground">
            {t("continueShopping")}
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 sm:gap-6 lg:grid-cols-[1fr_320px]">
          <div className="space-y-3.5 sm:space-y-4">
            {items.map((item) => (
              <article key={item.productId} className="flex flex-col gap-3 rounded-xl border bg-card p-3 sm:flex-row sm:gap-4 sm:p-4">
                <div className="relative h-20 w-20 overflow-hidden rounded-md bg-muted sm:h-24 sm:w-24">
                  {item.image ? (
                    <Image
                      src={item.image}
                      alt={locale === "ka" ? item.nameKa : item.nameEn}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  ) : null}
                </div>
                <div className="flex flex-1 flex-col gap-2">
                  <p className="font-medium">{locale === "ka" ? item.nameKa : item.nameEn}</p>
                  <p className="text-sm text-foreground/70">
                    {formatCurrency(item.unitPriceCents, item.currency, locale)}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      className="rounded border px-2 py-1 text-sm"
                      onClick={() => setQuantity(item.productId, item.quantity - 1)}
                    >
                      -
                    </button>
                    <span className="min-w-8 text-center">{item.quantity}</span>
                    <button
                      type="button"
                      className="rounded border px-2 py-1 text-sm"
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
          <aside className="h-fit rounded-xl border bg-card p-4 sm:p-5">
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
