import { getLocale, getTranslations } from "next-intl/server";

import { ProductForm } from "@/components/admin/product-form";
import { db } from "@/lib/db";

export default async function NewProductPage() {
  const t = await getTranslations("admin");
  const locale = await getLocale();
  const categories = await db.category.findMany({
    orderBy: { nameEn: "asc" },
  });

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold">{t("createProduct")}</h1>
      <ProductForm
        mode="create"
        categories={categories.map((category) => ({
          id: category.id,
          name: locale === "ka" ? category.nameKa : category.nameEn,
        }))}
        initialValue={{
          slug: "",
          nameKa: "",
          nameEn: "",
          descriptionKa: "",
          descriptionEn: "",
          basePriceCents: 1000,
          salePriceCents: null,
          saleStartsAt: "",
          saleEndsAt: "",
          currency: "USD",
          categoryId: categories[0]?.id ?? "",
          tags: [],
          stock: 0,
          images: [],
          isActive: true,
          isArchived: false,
        }}
      />
    </div>
  );
}
