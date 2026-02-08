"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useTranslations } from "next-intl";

import type { AppLocale } from "@/lib/i18n/locales";
import { formatCurrency } from "@/lib/pricing";

import { ProductBadges } from "@/components/product-badges";

type Props = {
  locale: AppLocale;
  product: {
    id: string;
    slug: string;
    name: string;
    nameEn: string;
    nameKa: string;
    description: string;
    image: string | null;
    basePriceCents: number;
    finalPriceCents: number;
    discountPercent: number;
    currency: string;
    stock: number;
    isSaleActive: boolean;
    categoryName: string;
  };
};

export function ProductCard({ product, locale }: Props) {
  const tc = useTranslations("common");
  const tp = useTranslations("products");

  return (
    <motion.div whileHover={{ y: -5 }} transition={{ duration: 0.2, ease: "easeOut" }} className="h-full">
      <Link
        href={`/products/${product.slug}`}
        className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        aria-label={tp("viewProductAria", { name: product.name })}
      >
        <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-card/95 shadow-sm transition-shadow duration-300 group-hover:shadow-xl">
          <div className="relative aspect-[4/5] overflow-hidden bg-muted">
            {product.image ? (
              <Image
                src={product.image}
                alt={product.name}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-muted text-sm text-foreground/70">{tc("noImage")}</div>
            )}

            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
            <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/20" />

            <div className="absolute left-3 top-3">
              <ProductBadges discountPercent={product.discountPercent} stock={product.stock} />
            </div>

            <div className="pointer-events-none absolute inset-0 hidden items-center justify-center md:flex">
              <span className="rounded-full border border-white/80 bg-white/90 px-5 py-2 text-sm font-medium text-black opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                {tp("viewProduct")}
              </span>
            </div>
          </div>

          <div className="flex flex-1 flex-col gap-3 p-4">
            <p className="text-xs uppercase tracking-[0.18em] text-foreground/60">{product.categoryName}</p>
            <h3 className="text-lg font-medium leading-tight">{product.name}</h3>
            <p className="line-clamp-2 text-sm text-foreground/70">{product.description}</p>

            <div className="mt-auto flex flex-col">
              {product.discountPercent > 0 ? (
                <span className="text-xs text-foreground/60 line-through">
                  {formatCurrency(product.basePriceCents, product.currency, locale)}
                </span>
              ) : null}
              <span className="text-lg font-semibold">
                {formatCurrency(product.finalPriceCents, product.currency, locale)}
              </span>
            </div>

            <span className="mt-2 inline-flex w-full items-center justify-center rounded-full border border-foreground/15 px-4 py-2 text-sm font-medium md:hidden">
              {tp("viewProduct")}
            </span>
          </div>
        </article>
      </Link>
    </motion.div>
  );
}
