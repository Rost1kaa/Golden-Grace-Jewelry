import type { AppLocale } from "@/lib/i18n/locales";
import { db } from "@/lib/db";
import { getFinalPriceTetri, hasDiscount } from "@/lib/pricing";

export type ProductCardData = {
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

export type HighlightFilter = "all" | "best" | "new" | "sale";
export type ProductSort = "newest" | "priceAsc" | "priceDesc";

export type CategoryFilterData = {
  id: string;
  slug: string;
  name: string;
  count: number;
};

function localizeValue<T extends { nameEn?: string | null; nameKa?: string | null }>(
  value: T,
  locale: AppLocale,
) {
  return locale === "ka" ? value.nameKa ?? value.nameEn ?? "" : value.nameEn ?? value.nameKa ?? "";
}

function localizeDescription(
  value: { descriptionEn: string; descriptionKa: string },
  locale: AppLocale,
) {
  return locale === "ka" ? value.descriptionKa : value.descriptionEn;
}

export async function getCategories(locale: AppLocale) {
  const categories = await db.category.findMany({
    orderBy: { nameEn: "asc" },
    select: {
      id: true,
      slug: true,
      nameEn: true,
      nameKa: true,
    },
  });

  return categories.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: localizeValue(category, locale),
  }));
}

export async function getCategoryFilters(locale: AppLocale): Promise<CategoryFilterData[]> {
  const [categories, categoryCounts] = await Promise.all([
    db.category.findMany({
      orderBy: { nameEn: "asc" },
      select: {
        id: true,
        slug: true,
        nameEn: true,
        nameKa: true,
      },
    }),
    db.product.groupBy({
      by: ["categoryId"],
      where: {
        isActive: true,
        isArchived: false,
      },
      _count: {
        _all: true,
      },
    }),
  ]);

  const countByCategoryId = new Map(categoryCounts.map((item) => [item.categoryId, item._count._all]));

  return categories.map((category) => ({
    id: category.id,
    slug: category.slug,
    name: localizeValue(category, locale),
    count: countByCategoryId.get(category.id) ?? 0,
  }));
}

export async function getFeaturedProducts(locale: AppLocale, limit?: number) {
  const settings = await db.storeSettings.findUnique({
    where: { id: 1 },
    select: { featuredProductIds: true },
  });

  if (!settings?.featuredProductIds?.length) {
    return [];
  }

  const featuredProductIds =
    typeof limit === "number" && limit > 0
      ? settings.featuredProductIds.slice(0, limit)
      : settings.featuredProductIds;

  const products = await db.product.findMany({
    where: {
      id: { in: featuredProductIds },
      isActive: true,
      isArchived: false,
    },
    select: {
      id: true,
      slug: true,
      nameEn: true,
      nameKa: true,
      descriptionEn: true,
      descriptionKa: true,
      images: true,
      price: true,
      discountPercent: true,
      currency: true,
      stock: true,
      category: {
        select: {
          nameEn: true,
          nameKa: true,
        },
      },
    },
  });

  const mapped = products.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: localizeValue(product, locale),
    nameEn: product.nameEn,
    nameKa: product.nameKa,
    description: localizeDescription(product, locale),
    image: product.images[0] ?? null,
    basePriceCents: product.price,
    finalPriceCents: getFinalPriceTetri(product.price, product.discountPercent),
    discountPercent: product.discountPercent ?? 0,
    currency: product.currency,
    stock: product.stock,
    isSaleActive: hasDiscount(product.discountPercent),
    categoryName: localizeValue(product.category, locale),
  }));

  const featuredOrder = new Map(featuredProductIds.map((id, index) => [id, index]));
  return mapped.sort((a, b) => (featuredOrder.get(a.id) ?? 999) - (featuredOrder.get(b.id) ?? 999));
}

type ProductFilters = {
  locale: AppLocale;
  categorySlug?: string;
  query?: string;
  minPriceCents?: number;
  maxPriceCents?: number;
  highlight?: HighlightFilter;
  sort?: ProductSort;
  limit?: number;
};

export async function getProducts(filters: ProductFilters): Promise<ProductCardData[]> {
  const highlight = filters.highlight ?? "all";

  const baseWhere = {
    isActive: true,
    isArchived: false,
    ...(filters.categorySlug
      ? {
          category: { slug: filters.categorySlug },
        }
      : {}),
    ...(filters.query
      ? {
          OR: [
            { nameEn: { contains: filters.query, mode: "insensitive" as const } },
            { nameKa: { contains: filters.query, mode: "insensitive" as const } },
            { tags: { has: filters.query.toLowerCase() } },
          ],
        }
      : {}),
    ...(highlight === "best"
      ? {
          tags: { hasSome: ["best", "best-seller", "bestseller"] },
        }
      : {}),
    ...(highlight === "sale"
      ? {
          discountPercent: { gt: 0 },
        }
      : {}),
    ...(filters.minPriceCents !== undefined
      ? {
          price: { gte: filters.minPriceCents },
        }
      : {}),
  };

  const products = await db.product.findMany({
    where: baseWhere,
    select: {
      id: true,
      slug: true,
      nameEn: true,
      nameKa: true,
      descriptionEn: true,
      descriptionKa: true,
      images: true,
      price: true,
      discountPercent: true,
      currency: true,
      stock: true,
      createdAt: true,
      category: {
        select: {
          nameEn: true,
          nameKa: true,
        },
      },
    },
    orderBy: filters.sort === "newest" || !filters.sort ? { createdAt: "desc" } : undefined,
  });

  const prepared = products
    .map((product) => ({
      id: product.id,
      slug: product.slug,
      name: localizeValue(product, filters.locale),
      nameEn: product.nameEn,
      nameKa: product.nameKa,
      description: localizeDescription(product, filters.locale),
      image: product.images[0] ?? null,
      basePriceCents: product.price,
      finalPriceCents: getFinalPriceTetri(product.price, product.discountPercent),
      discountPercent: product.discountPercent ?? 0,
      currency: product.currency,
      stock: product.stock,
      isSaleActive: hasDiscount(product.discountPercent),
      categoryName: localizeValue(product.category, filters.locale),
      createdAt: product.createdAt.getTime(),
    }))
    .filter((product) => {
      if (highlight === "sale" && !product.isSaleActive) {
        return false;
      }
      if (filters.minPriceCents !== undefined && product.finalPriceCents < filters.minPriceCents) {
        return false;
      }
      if (filters.maxPriceCents !== undefined && product.finalPriceCents > filters.maxPriceCents) {
        return false;
      }
      return true;
    });

  const sort = filters.sort ?? "newest";

  if (sort === "priceAsc") {
    prepared.sort((a, b) => a.finalPriceCents - b.finalPriceCents);
  } else if (sort === "priceDesc") {
    prepared.sort((a, b) => b.finalPriceCents - a.finalPriceCents);
  } else {
    prepared.sort((a, b) => b.createdAt - a.createdAt);
  }

  const limited = filters.limit ? prepared.slice(0, filters.limit) : prepared;

  return limited.map((product) => ({
    id: product.id,
    slug: product.slug,
    name: product.name,
    nameEn: product.nameEn,
    nameKa: product.nameKa,
    description: product.description,
    image: product.image,
    basePriceCents: product.basePriceCents,
    finalPriceCents: product.finalPriceCents,
    discountPercent: product.discountPercent,
    currency: product.currency,
    stock: product.stock,
    isSaleActive: product.isSaleActive,
    categoryName: product.categoryName,
  }));
}

export async function getProductBySlug(slug: string) {
  return db.product.findUnique({
    where: { slug },
    include: { category: true },
  });
}

export async function getStoreSettings() {
  return db.storeSettings.findUnique({
    where: { id: 1 },
  });
}
