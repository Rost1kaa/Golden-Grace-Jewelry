"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { formatCurrency } from "@/lib/pricing";
import { useCartStore } from "@/store/cart-store";

type Props = {
  locale: string;
  initialEmail?: string;
};

type CheckoutResponse =
  | { url: string }
  | {
      error: string;
      details?: Array<{ productId: string; requested: number; stock: number }>;
    };

export function CheckoutClient({ locale, initialEmail }: Props) {
  const t = useTranslations("checkout");
  const items = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clear);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError(t("emptyCart"));
      return;
    }

    const formData = new FormData(event.currentTarget);
    setSubmitting(true);
    try {
      const payload = {
        locale,
        customerEmail: String(formData.get("customerEmail") ?? ""),
        shippingAddress: {
          fullName: String(formData.get("fullName") ?? ""),
          phone: String(formData.get("phone") ?? ""),
          country: String(formData.get("country") ?? ""),
          city: String(formData.get("city") ?? ""),
          postalCode: String(formData.get("postalCode") ?? ""),
          line1: String(formData.get("line1") ?? ""),
          line2: String(formData.get("line2") ?? ""),
        },
        items: items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
      };

      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = (await response.json()) as CheckoutResponse;
      if (!response.ok) {
        if ("error" in json && json.error === "INSUFFICIENT_STOCK") {
          setError(t("insufficientStock"));
        } else {
          setError(t("checkoutFailed"));
        }
        return;
      }

      if (!("url" in json)) {
        setError(t("checkoutFailed"));
        return;
      }

      clearCart();
      window.location.href = json.url;
    } catch (checkoutError) {
      setError(t("checkoutFailed"));
      console.error(checkoutError);
    } finally {
      setSubmitting(false);
    }
  }

  const totalCents = items.reduce((sum, item) => sum + item.quantity * item.unitPriceCents, 0);
  const currency = items[0]?.currency ?? "GEL";

  return (
    <div className="grid gap-5 sm:gap-6 lg:grid-cols-[1fr_320px]">
      <form onSubmit={onSubmit} className="space-y-4 rounded-xl border bg-card p-4 sm:p-6">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t("title")}</h1>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1">
            <span className="text-sm">{t("email")}</span>
            <input
              required
              type="email"
              name="customerEmail"
              defaultValue={initialEmail ?? ""}
              className="w-full rounded-md border bg-background px-3 py-2"
            />
          </label>
          <label className="space-y-1">
            <span className="text-sm">{t("fullName")}</span>
            <input required name="fullName" className="w-full rounded-md border bg-background px-3 py-2" />
          </label>
          <label className="space-y-1">
            <span className="text-sm">{t("phone")}</span>
            <input required name="phone" className="w-full rounded-md border bg-background px-3 py-2" />
          </label>
          <label className="space-y-1">
            <span className="text-sm">{t("country")}</span>
            <input required name="country" className="w-full rounded-md border bg-background px-3 py-2" />
          </label>
          <label className="space-y-1">
            <span className="text-sm">{t("city")}</span>
            <input required name="city" className="w-full rounded-md border bg-background px-3 py-2" />
          </label>
          <label className="space-y-1">
            <span className="text-sm">{t("postalCode")}</span>
            <input required name="postalCode" className="w-full rounded-md border bg-background px-3 py-2" />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className="text-sm">{t("addressLine1")}</span>
            <input required name="line1" className="w-full rounded-md border bg-background px-3 py-2" />
          </label>
          <label className="space-y-1 md:col-span-2">
            <span className="text-sm">{t("addressLine2")}</span>
            <input name="line2" className="w-full rounded-md border bg-background px-3 py-2" />
          </label>
        </div>
        {error ? <p className="rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</p> : null}
        <button
          type="submit"
          className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
          disabled={submitting || items.length === 0}
        >
          {submitting ? t("redirecting") : t("payWithStripe")}
        </button>
      </form>
      <aside className="h-fit rounded-xl border bg-card p-4 sm:p-5">
        <h2 className="text-lg font-semibold">{t("summary")}</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {items.map((item) => (
            <li key={item.productId} className="flex justify-between gap-3">
              <span>
                {(locale === "ka" ? item.nameKa : item.nameEn) + " x " + item.quantity}
              </span>
              <span>
                {formatCurrency(item.unitPriceCents * item.quantity, item.currency, locale)}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t pt-4">
          <p className="text-sm text-foreground/70">{t("total")}</p>
          <p className="text-2xl font-semibold">{formatCurrency(totalCents, currency, locale)}</p>
        </div>
      </aside>
    </div>
  );
}
