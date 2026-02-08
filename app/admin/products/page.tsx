import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";

import {
  deleteProductAction,
  toggleProductActiveAction,
  updateProductStockAction,
} from "@/app/admin/actions";
import { db } from "@/lib/db";
import { formatPrice, getFinalPriceTetri } from "@/lib/pricing";

type Props = {
  searchParams?: {
    query?: string;
  };
};

export default async function AdminProductsPage({ searchParams }: Props) {
  const t = await getTranslations("admin");
  const locale = await getLocale();

  const products = await db.product.findMany({
    where: searchParams?.query
      ? {
          OR: [
            { nameEn: { contains: searchParams.query, mode: "insensitive" } },
            { nameKa: { contains: searchParams.query, mode: "insensitive" } },
            { slug: { contains: searchParams.query, mode: "insensitive" } },
          ],
        }
      : undefined,
    include: {
      category: true,
    },
    orderBy: {
      updatedAt: "desc",
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-semibold">{t("products")}</h1>
        <Link href="/admin/products/new" className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
          {t("createProduct")}
        </Link>
      </div>

      <form className="flex gap-2 rounded-xl border bg-card p-4">
        <input
          name="query"
          defaultValue={searchParams?.query}
          placeholder={t("search")}
          className="w-full rounded-md border bg-background px-3 py-2"
        />
        <button type="submit" className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
          {t("filters")}
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="min-w-full text-sm">
          <thead className="border-b bg-muted/40 text-left">
            <tr>
              <th className="px-3 py-2">{t("name")}</th>
              <th className="px-3 py-2">{t("category")}</th>
              <th className="px-3 py-2">{t("price")}</th>
              <th className="px-3 py-2">{t("stock")}</th>
              <th className="px-3 py-2">{t("isActive")}</th>
              <th className="px-3 py-2">{t("discountPercent")}</th>
              <th className="px-3 py-2">{t("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => {
              const discountPercent = product.discountPercent ?? 0;
              const finalPrice = getFinalPriceTetri(product.price, discountPercent);
              const displayName = locale === "ka" ? product.nameKa : product.nameEn;
              return (
                <tr key={product.id} className="border-b last:border-b-0">
                  <td className="px-3 py-2">
                    <p className="font-medium">{displayName}</p>
                    <p className="text-xs text-foreground/60">{product.slug}</p>
                  </td>
                  <td className="px-3 py-2">{locale === "ka" ? product.category.nameKa : product.category.nameEn}</td>
                  <td className="px-3 py-2">
                    {discountPercent > 0 ? (
                      <div className="flex flex-col">
                        <span className="text-xs text-foreground/60 line-through">{formatPrice(product.price)}</span>
                        <span className="font-medium">{formatPrice(finalPrice)}</span>
                      </div>
                    ) : (
                      <span>{formatPrice(product.price)}</span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <form action={updateProductStockAction} className="flex items-center gap-2">
                      <input type="hidden" name="productId" value={product.id} />
                      <input
                        type="number"
                        name="stock"
                        min={0}
                        defaultValue={product.stock}
                        className="w-20 rounded border bg-background px-2 py-1"
                      />
                      <button type="submit" className="rounded border px-2 py-1">
                        {t("update")}
                      </button>
                    </form>
                  </td>
                  <td className="px-3 py-2">
                    <form action={toggleProductActiveAction}>
                      <input type="hidden" name="productId" value={product.id} />
                      <input type="hidden" name="isActive" value={String(!product.isActive)} />
                      <button
                        type="submit"
                        className={`rounded px-2 py-1 text-xs ${
                          product.isActive ? "bg-success/20 text-success" : "bg-danger/20 text-danger"
                        }`}
                      >
                        {product.isActive ? t("on") : t("offsale")}
                      </button>
                    </form>
                  </td>
                  <td className="px-3 py-2">
                    {discountPercent > 0 ? (
                      <span className="rounded bg-warning/20 px-2 py-1 text-xs text-warning">-{discountPercent}%</span>
                    ) : (
                      <span className="rounded bg-muted px-2 py-1 text-xs text-foreground/70">0%</span>
                    )}
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex flex-wrap gap-2">
                      <Link href={`/admin/products/${product.id}/edit`} className="rounded border px-2 py-1">
                        {t("editProduct")}
                      </Link>
                      <form action={deleteProductAction}>
                        <input type="hidden" name="productId" value={product.id} />
                        <button type="submit" className="rounded border px-2 py-1 text-danger">
                          {t("delete")}
                        </button>
                      </form>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
