import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";

import { ProductCard } from "@/components/product-card";
import { ProductsFilters } from "@/components/products/products-filters";
import { type AppLocale } from "@/lib/i18n/locales";
import { createMetadata } from "@/lib/seo";
import {
  getCategoryFilters,
  getProducts,
  type HighlightFilter,
  type ProductSort,
} from "@/lib/storefront";

type SearchParams = Record<string, string | string[] | undefined>;

type Props = {
  searchParams?: SearchParams;
};

function getParamValue(value: string | string[] | undefined) {
  if (Array.isArray(value)) {
    return value[0];
  }
  return value;
}

function parsePriceDollars(value: string | undefined) {
  if (!value) {
    return undefined;
  }
  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return undefined;
  }
  return parsed;
}

function parseHighlight(value: string | undefined): HighlightFilter {
  if (value === "best" || value === "new" || value === "sale") {
    return value;
  }
  return "all";
}

function parseSort(value: string | undefined): ProductSort {
  if (value === "priceAsc" || value === "priceDesc") {
    return value;
  }
  return "newest";
}

export async function generateMetadata() {
  const t = await getTranslations("products");
  return createMetadata({
    title: t("title"),
    description: "Browse rings, necklaces, and bracelets with category, highlight, and price filters.",
    path: "/products",
  });
}

export default async function ProductsPage({ searchParams }: Props) {
  const t = await getTranslations("products");
  const locale = (await getLocale()) as AppLocale;

  const category = getParamValue(searchParams?.category);
  const query = getParamValue(searchParams?.query)?.trim() || undefined;
  const minPrice = parsePriceDollars(getParamValue(searchParams?.minPrice));
  const maxPrice = parsePriceDollars(getParamValue(searchParams?.maxPrice));
  const highlight = parseHighlight(getParamValue(searchParams?.highlight));
  const sort = parseSort(getParamValue(searchParams?.sort));

  const [categories, products] = await Promise.all([
    getCategoryFilters(locale),
    getProducts({
      locale,
      categorySlug: category || undefined,
      query,
      minPriceCents: typeof minPrice === "number" ? Math.round(minPrice * 100) : undefined,
      maxPriceCents: typeof maxPrice === "number" ? Math.round(maxPrice * 100) : undefined,
      highlight,
      sort,
    }),
  ]);

  const pricePresets = [
    { id: "all", label: t("all"), minPrice: undefined, maxPrice: undefined },
    { id: "p1", label: "$0 - $130", minPrice: 0, maxPrice: 130 },
    { id: "p2", label: "$130 - $260", minPrice: 130, maxPrice: 260 },
    { id: "p3", label: "$260 - $390", minPrice: 260, maxPrice: 390 },
    { id: "p4", label: "$390 - $520", minPrice: 390, maxPrice: 520 },
    { id: "p5", label: "$520 - $650", minPrice: 520, maxPrice: 650 },
    { id: "p6", label: "$650+", minPrice: 650, maxPrice: undefined },
  ];

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold sm:text-4xl">{t("title")}</h1>
        <p className="text-sm text-foreground/70">{t("resultsCount", { count: products.length })}</p>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[280px_1fr]">
        <ProductsFilters
          categories={categories}
          state={{
            category,
            query,
            minPrice,
            maxPrice,
            highlight,
            sort,
          }}
          pricePresets={pricePresets}
        />

        <div className="space-y-5">
          <form className="grid gap-3 rounded-2xl border border-foreground/10 bg-card/90 p-4 shadow-sm sm:grid-cols-[1fr_220px_auto]">
            <input
              name="query"
              defaultValue={query}
              placeholder={t("searchPlaceholder")}
              className="rounded-lg border border-foreground/15 bg-background/90 px-3 py-2 text-sm"
              aria-label={t("searchPlaceholder")}
            />
            <label className="sr-only" htmlFor="product-sort">
              {t("sortBy")}
            </label>
            <select
              id="product-sort"
              name="sort"
              defaultValue={sort}
              className="rounded-lg border border-foreground/15 bg-background/90 px-3 py-2 text-sm"
            >
              <option value="newest">{t("sortNewest")}</option>
              <option value="priceAsc">{t("sortPriceLowToHigh")}</option>
              <option value="priceDesc">{t("sortPriceHighToLow")}</option>
            </select>

            {category ? <input type="hidden" name="category" value={category} /> : null}
            {highlight !== "all" ? <input type="hidden" name="highlight" value={highlight} /> : null}
            {typeof minPrice === "number" ? <input type="hidden" name="minPrice" value={String(minPrice)} /> : null}
            {typeof maxPrice === "number" ? <input type="hidden" name="maxPrice" value={String(maxPrice)} /> : null}

            <button
              type="submit"
              className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              {t("filter")}
            </button>
          </form>

          {products.length === 0 ? (
            <div className="rounded-2xl border border-foreground/10 bg-card/80 p-8 text-center">
              <p className="text-foreground/70">{t("noResults")}</p>
              <Link
                href="/products"
                className="mt-4 inline-flex rounded-md border border-foreground/20 px-4 py-2 text-sm font-medium hover:bg-muted"
              >
                {t("clearFilters")}
              </Link>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} locale={locale} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}