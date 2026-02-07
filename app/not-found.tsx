import Link from "next/link";
import { getTranslations } from "next-intl/server";

export default async function NotFound() {
  const t = await getTranslations("products");
  const tc = await getTranslations("common");

  return (
    <div className="space-y-4 rounded-xl border bg-card p-6">
      <h1 className="text-2xl font-semibold">404</h1>
      <p className="text-foreground/70">{t("noResults")}</p>
      <Link href="/" className="inline-block rounded-md bg-primary px-4 py-2 text-primary-foreground">
        {tc("home")}
      </Link>
    </div>
  );
}
