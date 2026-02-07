import { notFound } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";

import { ProductForm } from "@/components/admin/product-form";
import { db } from "@/lib/db";

type Props = {
  params: {
    id: string;
  };
};

function toDateTimeLocal(value: Date | null) {
  if (!value) {
    return "";
  }
  const offset = value.getTimezoneOffset() * 60_000;
  return new Date(value.getTime() - offset).toISOString().slice(0, 16);
}

export default async function EditProductPage({ params }: Props) {
  const t = await getTranslations("admin");
  const locale = await getLocale();

  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { id: params.id },
    }),
    db.category.findMany({
      orderBy: { nameEn: "asc" },
    }),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">{t("editProduct")}</h1>
      <ProductForm
        mode="edit"
        categories={categories.map((category) => ({
          id: category.id,
          name: locale === "ka" ? category.nameKa : category.nameEn,
        }))}
        initialValue={{
          id: product.id,
          slug: product.slug,
          nameKa: product.nameKa,
          nameEn: product.nameEn,
          descriptionKa: product.descriptionKa,
          descriptionEn: product.descriptionEn,
          basePriceCents: product.basePriceCents,
          salePriceCents: product.salePriceCents,
          saleStartsAt: toDateTimeLocal(product.saleStartsAt),
          saleEndsAt: toDateTimeLocal(product.saleEndsAt),
          currency: product.currency,
          categoryId: product.categoryId,
          tags: product.tags,
          stock: product.stock,
          images: product.images,
          isActive: product.isActive,
          isArchived: product.isArchived,
        }}
      />
    </div>
  );
}
