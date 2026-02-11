import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { ProductBadges } from "@/components/product-badges";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchaseActions } from "@/components/products/product-purchase-actions";
import { getAuthSession } from "@/lib/auth";
import { type AppLocale } from "@/lib/i18n/locales";
import { formatCurrency, getFinalPriceTetri } from "@/lib/pricing";
import { createMetadata } from "@/lib/seo";
import { getProductBySlug } from "@/lib/storefront";

type Props = {
  params: {
    slug: string;
  };
};

export async function generateMetadata({ params }: Props) {
  const locale = (await getLocale()) as AppLocale;
  const product = await getProductBySlug(params.slug);

  if (!product || !product.isActive || product.isArchived) {
    return createMetadata({
      title: "Product not found",
      description: "This product is unavailable.",
      path: `/products/${params.slug}`,
    });
  }

  const name = locale === "ka" ? product.nameKa : product.nameEn;
  const description = locale === "ka" ? product.descriptionKa : product.descriptionEn;
  return createMetadata({
    title: name,
    description,
    path: `/products/${params.slug}`,
    image: product.images[0] ?? undefined,
  });
}

export default async function ProductDetailPage({ params }: Props) {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations("products");
  const [product, session] = await Promise.all([getProductBySlug(params.slug), getAuthSession()]);

  if (!product || !product.isActive || product.isArchived) {
    notFound();
  }

  const name = locale === "ka" ? product.nameKa : product.nameEn;
  const description = locale === "ka" ? product.descriptionKa : product.descriptionEn;
  const categoryName = locale === "ka" ? product.category.nameKa : product.category.nameEn;
  const discountPercent = product.discountPercent ?? 0;
  const finalPriceTetri = getFinalPriceTetri(product.price, discountPercent);

  return (
    <div className="grid gap-6 sm:gap-10 lg:grid-cols-[1.08fr_0.92fr]">
      <div className="space-y-4">
        <ProductGallery images={product.images} alt={name} />
      </div>

      <div className="space-y-4 sm:space-y-5">
        <p className="text-[11px] uppercase tracking-[0.16em] text-foreground/60 sm:text-xs sm:tracking-[0.22em]">
          {categoryName}
        </p>
        <h1 className="text-2xl font-semibold sm:text-4xl">{name}</h1>

        <ProductBadges discountPercent={discountPercent} stock={product.stock} />

        <p className="text-sm text-foreground/70">
          {product.stock > 0 ? t("stockStatusIn", { count: product.stock }) : t("stockStatusOut")}
        </p>

        <div className="space-y-1 rounded-2xl border border-foreground/10 bg-card/80 p-3 sm:p-4">
          {discountPercent > 0 ? (
            <p className="text-sm text-foreground/55 line-through">
              {formatCurrency(product.price, product.currency, locale)}
            </p>
          ) : null}
          <p className="text-2xl font-semibold sm:text-3xl">
            {formatCurrency(finalPriceTetri, product.currency, locale)}
          </p>
        </div>

        <p className="text-sm leading-6 text-foreground/85 sm:text-base sm:leading-7">{description}</p>

        {product.tags.length ? (
          <div className="flex flex-wrap gap-2">
            {product.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-foreground/15 bg-background/70 px-2.5 py-1 text-[11px] text-foreground/70 sm:px-3 sm:text-xs"
              >
                #{tag}
              </span>
            ))}
          </div>
        ) : null}

        <ProductPurchaseActions
          product={{
            id: product.id,
            slug: product.slug,
            name,
            nameEn: product.nameEn,
            nameKa: product.nameKa,
            image: product.images[0] ?? null,
            unitPriceCents: finalPriceTetri,
            basePriceCents: product.price,
            currency: product.currency,
            stock: product.stock,
          }}
          initialIsAuthenticated={Boolean(session?.user)}
        />
      </div>
    </div>
  );
}
