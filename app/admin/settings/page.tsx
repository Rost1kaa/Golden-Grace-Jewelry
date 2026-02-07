import { getTranslations } from "next-intl/server";

import { updateSettingsAction } from "@/app/admin/actions";
import { db } from "@/lib/db";

export default async function SettingsPage() {
  const t = await getTranslations("admin");
  const [settings, products] = await Promise.all([
    db.storeSettings.findUnique({ where: { id: 1 } }),
    db.product.findMany({
      select: {
        id: true,
        nameEn: true,
      },
      orderBy: { nameEn: "asc" },
    }),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">{t("settings")}</h1>

      <form action={updateSettingsAction} className="space-y-4 rounded-xl border bg-card p-4">
        <label className="block space-y-1">
          <span className="text-sm">{t("storeNameKa")}</span>
          <input
            name="storeNameKa"
            defaultValue={settings?.storeNameKa ?? "Golden Grace"}
            className="w-full rounded-md border bg-background px-3 py-2"
            required
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm">{t("storeNameEn")}</span>
          <input
            name="storeNameEn"
            defaultValue={settings?.storeNameEn ?? "Golden Grace"}
            className="w-full rounded-md border bg-background px-3 py-2"
            required
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm">{t("contactEmail")}</span>
          <input
            name="contactEmail"
            type="email"
            defaultValue={settings?.contactEmail ?? "hello@example.com"}
            className="w-full rounded-md border bg-background px-3 py-2"
            required
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm">{t("defaultCurrency")}</span>
          <input
            name="defaultCurrency"
            maxLength={3}
            defaultValue={settings?.defaultCurrency ?? "USD"}
            className="w-full rounded-md border bg-background px-3 py-2 uppercase"
            required
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm">{t("featuredProductIds")}</span>
          <input
            name="featuredProductIds"
            defaultValue={settings?.featuredProductIds.join(",") ?? ""}
            className="w-full rounded-md border bg-background px-3 py-2"
          />
        </label>
        <div className="rounded-md border bg-background p-3 text-sm">
          <p className="mb-2 font-medium">{t("availableProducts")}</p>
          <ul className="space-y-1">
            {products.map((product) => (
              <li key={product.id}>
                <span className="font-mono text-xs">{product.id}</span> - {product.nameEn}
              </li>
            ))}
          </ul>
        </div>
        <button type="submit" className="rounded-md bg-primary px-4 py-2 text-primary-foreground">
          {t("save")}
        </button>
      </form>
    </div>
  );
}
