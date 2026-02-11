import { getTranslations } from "next-intl/server";

export async function SiteFooter() {
  const t = await getTranslations("footer");

  return (
    <footer className="border-t">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-1.5 px-3 py-6 text-xs text-foreground/70 sm:px-4 sm:py-8 sm:text-sm md:flex-row md:items-center md:justify-between">
        <p>{t("copyright", { year: new Date().getFullYear() })}</p>
        <p>{t("tagline")}</p>
      </div>
    </footer>
  );
}
