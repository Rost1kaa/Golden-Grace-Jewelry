import { getLocale, getTranslations } from "next-intl/server";

import { deleteCategoryAction, saveCategoryAction } from "@/app/admin/actions";
import { db } from "@/lib/db";

export default async function CategoriesPage() {
  const t = await getTranslations("admin");
  const locale = await getLocale();
  const categories = await db.category.findMany({
    orderBy: { nameEn: "asc" },
  });

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{t("categories")}</h1>

      <form action={saveCategoryAction} className="grid gap-3 rounded-xl border bg-card p-4 md:grid-cols-4">
        <input
          name="slug"
          placeholder={t("slug")}
          className="rounded-md border bg-background px-3 py-2"
          required
        />
        <input
          name="nameKa"
          placeholder={t("nameKa")}
          className="rounded-md border bg-background px-3 py-2"
          required
        />
        <input
          name="nameEn"
          placeholder={t("nameEn")}
          className="rounded-md border bg-background px-3 py-2"
          required
        />
        <button type="submit" className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
          {t("create")}
        </button>
      </form>

      <div className="overflow-x-auto rounded-xl border bg-card">
        <table className="min-w-full text-sm">
          <thead className="border-b text-left">
            <tr>
              <th className="px-3 py-2">{t("slug")}</th>
              <th className="px-3 py-2">{t("name")}</th>
              <th className="px-3 py-2">{t("actions")}</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr key={category.id} className="border-b last:border-b-0">
                <td className="px-3 py-2">{category.slug}</td>
                <td className="px-3 py-2">
                  {locale === "ka" ? category.nameKa : category.nameEn}
                </td>
                <td className="px-3 py-2">
                  <div className="flex flex-wrap gap-2">
                    <form action={saveCategoryAction} className="flex flex-wrap items-center gap-2">
                      <input type="hidden" name="id" value={category.id} />
                      <input
                        name="slug"
                        defaultValue={category.slug}
                        className="rounded border bg-background px-2 py-1"
                        required
                      />
                      <input
                        name="nameKa"
                        defaultValue={category.nameKa}
                        className="rounded border bg-background px-2 py-1"
                        required
                      />
                      <input
                        name="nameEn"
                        defaultValue={category.nameEn}
                        className="rounded border bg-background px-2 py-1"
                        required
                      />
                      <button type="submit" className="rounded border px-2 py-1">
                        {t("save")}
                      </button>
                    </form>
                    <form action={deleteCategoryAction}>
                      <input type="hidden" name="id" value={category.id} />
                      <button type="submit" className="rounded border px-2 py-1 text-danger">
                        {t("delete")}
                      </button>
                    </form>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
