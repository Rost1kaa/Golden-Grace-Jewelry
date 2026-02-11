import Image from "next/image";
import Link from "next/link";

import type { AppLocale } from "@/lib/i18n/locales";
import { formatCurrency } from "@/lib/pricing";

import { ProductBadges } from "@/components/product-badges";

type Props = {
  locale: AppLocale;
  labels: {
    noImage: string;
    viewProduct: string;
    viewProductAria: string;
  };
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

export function ProductCard({ product, locale, labels }: Props) {
  return (
    <Link
      href={`/products/${product.slug}`}
      className="group block h-full rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      aria-label={labels.viewProductAria}
    >
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-foreground/10 bg-card/95 shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
        <div className="relative aspect-[4/5] overflow-hidden bg-muted">
          {product.image ? (
            <Image
              src={product.image}
              alt={product.name}
              fill
              sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 100vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-muted text-sm text-foreground/70">
              {labels.noImage}
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
          <div className="absolute inset-0 bg-black/0 transition-colors duration-300 group-hover:bg-black/20" />

          <div className="absolute left-3 top-3">
            <ProductBadges discountPercent={product.discountPercent} stock={product.stock} />
          </div>

          <div className="pointer-events-none absolute inset-0 hidden items-center justify-center md:flex">
            <span className="rounded-full border border-white/80 bg-white/90 px-5 py-2 text-sm font-medium text-black opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
              {labels.viewProduct}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-2.5 p-3 sm:gap-3 sm:p-4">
          <p className="text-[11px] uppercase tracking-[0.16em] text-foreground/60 sm:text-xs sm:tracking-[0.18em]">
            {product.categoryName}
          </p>
          <h3 className="text-base font-medium leading-tight sm:text-lg">{product.name}</h3>
          <p className="line-clamp-2 text-xs text-foreground/70 sm:text-sm">{product.description}</p>

          <div className="mt-auto flex flex-col">
            {product.discountPercent > 0 ? (
              <span className="text-xs text-foreground/60 line-through">
                {formatCurrency(product.basePriceCents, product.currency, locale)}
              </span>
            ) : null}
            <span className="text-base font-semibold sm:text-lg">
              {formatCurrency(product.finalPriceCents, product.currency, locale)}
            </span>
          </div>

          <span className="mt-1 inline-flex w-full items-center justify-center rounded-full border border-foreground/15 px-4 py-2 text-xs font-medium sm:text-sm md:hidden">
            {labels.viewProduct}
          </span>
        </div>
      </article>
    </Link>
  );
}
