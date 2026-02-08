"use client";

import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { formatCurrency } from "@/lib/pricing";

type CategoryOption = {
  id: string;
  name: string;
};

type ProductValue = {
  id?: string;
  slug: string;
  nameKa: string;
  nameEn: string;
  descriptionKa: string;
  descriptionEn: string;
  basePriceCents: number;
  salePriceCents: number | null;
  saleStartsAt: string;
  saleEndsAt: string;
  currency: string;
  categoryId: string;
  tags: string[];
  stock: number;
  images: string[];
  isActive: boolean;
  isArchived: boolean;
};

type Props = {
  categories: CategoryOption[];
  initialValue: ProductValue;
  mode: "create" | "edit";
};

function formatLariInput(cents: number | null) {
  if (cents === null) {
    return "";
  }
  const amount = cents / 100;
  if (Number.isInteger(amount)) {
    return String(amount);
  }
  return amount.toFixed(2).replace(/\.?0+$/, "");
}

function parseLariToCents(input: string) {
  const normalized = input.replace(",", ".").trim();
  if (!normalized) {
    return null;
  }
  const amount = Number(normalized);
  if (!Number.isFinite(amount) || amount < 0) {
    return null;
  }
  return Math.round(amount * 100);
}

export function ProductForm({ categories, initialValue, mode }: Props) {
  const t = useTranslations("admin");
  const locale = useLocale();
  const router = useRouter();

  const [value, setValue] = useState(initialValue);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const salePriceLabel = `${t("salePrice").replace(/\s*\([^)]*\)\s*$/, "")} (₾)`;

  const finalPriceCents = useMemo(() => {
    if (
      value.salePriceCents &&
      value.salePriceCents > 0 &&
      value.salePriceCents < value.basePriceCents
    ) {
      return value.salePriceCents;
    }
    return value.basePriceCents;
  }, [value.basePriceCents, value.salePriceCents]);

  async function uploadImage(file: File) {
    setUploading(true);
    setError(null);
    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const signatureResponse = await fetch("/api/cloudinary/signature", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ timestamp, folder: "jewelry-products" }),
      });

      const signatureJson = (await signatureResponse.json().catch(() => null)) as
        | {
            signature: string;
            apiKey: string;
            cloudName: string;
            folder: string;
          }
        | {
            error?: string;
          }
        | null;

      if (
        !signatureResponse.ok ||
        !signatureJson ||
        !("signature" in signatureJson) ||
        !signatureJson.signature
      ) {
        const signatureError = signatureJson && "error" in signatureJson ? signatureJson.error : null;
        if (signatureError === "UNAUTHORIZED") {
          throw new Error("SIGNATURE_UNAUTHORIZED");
        }
        if (signatureError === "CLOUDINARY_NOT_CONFIGURED") {
          throw new Error("SIGNATURE_NOT_CONFIGURED");
        }
        if (signatureError === "CLOUDINARY_SIGNATURE_FAILED") {
          throw new Error("SIGNATURE_FAILED");
        }
        throw new Error("SIGNATURE_FAILED");
      }

      const typedSignatureJson = signatureJson as {
        signature: string;
        apiKey: string;
        cloudName: string;
        folder: string;
      };

      const form = new FormData();
      form.append("file", file);
      form.append("api_key", typedSignatureJson.apiKey);
      form.append("timestamp", String(timestamp));
      form.append("signature", typedSignatureJson.signature);
      form.append("folder", typedSignatureJson.folder);

      const uploadResponse = await fetch(
        `https://api.cloudinary.com/v1_1/${typedSignatureJson.cloudName}/image/upload`,
        {
          method: "POST",
          body: form,
        },
      );

      const uploadJson = (await uploadResponse.json().catch(() => null)) as
        | {
            secure_url?: string;
            error?: {
              message?: string;
            };
          }
        | null;

      if (!uploadResponse.ok) {
        const cloudinaryMessage = uploadJson?.error?.message?.toLowerCase() ?? "";
        if (
          cloudinaryMessage.includes("cloud_name mismatch") ||
          cloudinaryMessage.includes("invalid cloud name") ||
          cloudinaryMessage.includes("invalid api key") ||
          cloudinaryMessage.includes("unknown api key") ||
          cloudinaryMessage.includes("invalid signature")
        ) {
          throw new Error("UPLOAD_INVALID_CREDENTIALS");
        }
        throw new Error("UPLOAD_FAILED");
      }

      if (!uploadJson?.secure_url) {
        throw new Error("Missing secure url");
      }

      setValue((prev) => ({
        ...prev,
        images: [...prev.images, uploadJson.secure_url as string],
      }));
    } catch (uploadError) {
      console.error(uploadError);
      if (uploadError instanceof Error) {
        if (uploadError.message === "SIGNATURE_UNAUTHORIZED") {
          setError(t("uploadUnauthorized"));
          return;
        }
        if (uploadError.message === "SIGNATURE_NOT_CONFIGURED") {
          setError(t("uploadCloudinaryNotConfigured"));
          return;
        }
        if (uploadError.message === "SIGNATURE_FAILED") {
          setError(t("uploadSignatureFailed"));
          return;
        }
        if (uploadError.message === "UPLOAD_INVALID_CREDENTIALS") {
          setError(t("uploadInvalidCredentials"));
          return;
        }
      }
      setError(t("uploadFailed"));
    } finally {
      setUploading(false);
    }
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    if (value.salePriceCents && value.salePriceCents >= value.basePriceCents) {
      setError(t("saleValidationLower"));
      setSubmitting(false);
      return;
    }

    if (value.saleStartsAt && value.saleEndsAt && value.saleStartsAt > value.saleEndsAt) {
      setError(t("saleValidationDates"));
      setSubmitting(false);
      return;
    }

    const payload = {
      ...value,
      salePriceCents: value.salePriceCents || null,
      saleStartsAt: value.saleStartsAt || null,
      saleEndsAt: value.saleEndsAt || null,
    };

    const endpoint =
      mode === "create" ? "/api/admin/products" : `/api/admin/products/${value.id}`;
    const method = mode === "create" ? "POST" : "PATCH";

    const response = await fetch(endpoint, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const json = (await response.json().catch(() => null)) as { error?: string } | null;
      setError(json?.error ?? t("saveFailed"));
      setSubmitting(false);
      return;
    }

    router.push("/admin/products");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-xl border bg-card p-4">
      <div className="grid gap-4 md:grid-cols-2">
        <label className="space-y-1">
          <span className="text-sm">{t("slug")}</span>
          <input
            className="w-full rounded-md border bg-background px-3 py-2"
            value={value.slug}
            onChange={(event) => setValue((prev) => ({ ...prev, slug: event.target.value }))}
            required
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm">{t("category")}</span>
          <select
            className="w-full rounded-md border bg-background px-3 py-2"
            value={value.categoryId}
            onChange={(event) => setValue((prev) => ({ ...prev, categoryId: event.target.value }))}
            required
          >
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-sm">{t("nameKa")}</span>
          <input
            className="w-full rounded-md border bg-background px-3 py-2"
            value={value.nameKa}
            onChange={(event) => setValue((prev) => ({ ...prev, nameKa: event.target.value }))}
            required
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm">{t("nameEn")}</span>
          <input
            className="w-full rounded-md border bg-background px-3 py-2"
            value={value.nameEn}
            onChange={(event) => setValue((prev) => ({ ...prev, nameEn: event.target.value }))}
            required
          />
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="text-sm">{t("descriptionKa")}</span>
          <textarea
            className="h-24 w-full rounded-md border bg-background px-3 py-2"
            value={value.descriptionKa}
            onChange={(event) =>
              setValue((prev) => ({ ...prev, descriptionKa: event.target.value }))
            }
            required
          />
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="text-sm">{t("descriptionEn")}</span>
          <textarea
            className="h-24 w-full rounded-md border bg-background px-3 py-2"
            value={value.descriptionEn}
            onChange={(event) =>
              setValue((prev) => ({ ...prev, descriptionEn: event.target.value }))
            }
            required
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm">{t("price")} (₾)</span>
          <input
            type="number"
            min={0.01}
            step={0.01}
            inputMode="decimal"
            className="w-full rounded-md border bg-background px-3 py-2"
            value={formatLariInput(value.basePriceCents)}
            onChange={(event) =>
              setValue((prev) => {
                const cents = parseLariToCents(event.target.value);
                return { ...prev, basePriceCents: cents && cents > 0 ? cents : 0 };
              })
            }
            required
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm">{salePriceLabel}</span>
          <input
            type="number"
            min={0.01}
            step={0.01}
            inputMode="decimal"
            className="w-full rounded-md border bg-background px-3 py-2"
            value={formatLariInput(value.salePriceCents)}
            onChange={(event) =>
              setValue((prev) => ({
                ...prev,
                salePriceCents: parseLariToCents(event.target.value),
              }))
            }
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm">{t("saleStart")}</span>
          <input
            type="datetime-local"
            className="w-full rounded-md border bg-background px-3 py-2"
            value={value.saleStartsAt}
            onChange={(event) =>
              setValue((prev) => ({ ...prev, saleStartsAt: event.target.value }))
            }
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm">{t("saleEnd")}</span>
          <input
            type="datetime-local"
            className="w-full rounded-md border bg-background px-3 py-2"
            value={value.saleEndsAt}
            onChange={(event) => setValue((prev) => ({ ...prev, saleEndsAt: event.target.value }))}
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm">{t("currency")}</span>
          <input
            className="w-full rounded-md border bg-background px-3 py-2 uppercase"
            maxLength={3}
            value={value.currency}
            onChange={(event) =>
              setValue((prev) => ({ ...prev, currency: event.target.value.toUpperCase() }))
            }
            required
          />
        </label>
        <label className="space-y-1">
          <span className="text-sm">{t("stock")}</span>
          <input
            type="number"
            min={0}
            className="w-full rounded-md border bg-background px-3 py-2"
            value={value.stock}
            onChange={(event) => setValue((prev) => ({ ...prev, stock: Number(event.target.value) }))}
            required
          />
        </label>
        <label className="space-y-1 md:col-span-2">
          <span className="text-sm">{t("tags")}</span>
          <input
            className="w-full rounded-md border bg-background px-3 py-2"
            value={value.tags.join(", ")}
            onChange={(event) =>
              setValue((prev) => ({
                ...prev,
                tags: event.target.value
                  .split(",")
                  .map((tag) => tag.trim().toLowerCase())
                  .filter(Boolean),
              }))
            }
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={value.isActive}
            onChange={(event) => setValue((prev) => ({ ...prev, isActive: event.target.checked }))}
          />
          {t("isActive")}
        </label>
        <label className="inline-flex items-center gap-2">
          <input
            type="checkbox"
            checked={value.isArchived}
            onChange={(event) =>
              setValue((prev) => ({ ...prev, isArchived: event.target.checked }))
            }
          />
          {t("archived")}
        </label>
      </div>

      <div className="rounded-md border bg-background p-3 text-sm">
        <p className="font-medium">{t("liveFinalPricePreview")}</p>
        <p>{formatCurrency(finalPriceCents, value.currency, locale)}</p>
      </div>

      <div className="space-y-3 rounded-md border p-3">
        <p className="font-medium">{t("images")}</p>
        <input
          type="file"
          accept="image/*"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) {
              void uploadImage(file);
            }
          }}
        />
        {uploading ? <p className="text-sm text-foreground/70">{t("uploading")}</p> : null}
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          {value.images.map((image) => (
            <div key={image} className="space-y-1">
              <div className="relative aspect-square overflow-hidden rounded border">
                <Image
                  src={image}
                  alt={t("images")}
                  fill
                  sizes="(min-width: 768px) 25vw, 50vw"
                  className="object-cover"
                />
              </div>
              <button
                type="button"
                className="w-full rounded border px-2 py-1 text-xs"
                onClick={() =>
                  setValue((prev) => ({
                    ...prev,
                    images: prev.images.filter((item) => item !== image),
                  }))
                }
              >
                {t("remove")}
              </button>
            </div>
          ))}
        </div>
      </div>

      {error ? <p className="rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting || uploading || value.images.length === 0}
        className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
      >
        {submitting ? t("saving") : mode === "create" ? t("create") : t("save")}
      </button>
    </form>
  );
}
