import { getTranslations } from "next-intl/server";

import { ContactForm } from "@/components/contact-form";
import { db } from "@/lib/db";
import { createMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const t = await getTranslations("pages");
  return createMetadata({
    title: t("contactTitle"),
    description: t("contactBody"),
    path: "/contact",
  });
}

export default async function ContactPage() {
  const t = await getTranslations("contactPage");
  const settings = await db.storeSettings.findUnique({ where: { id: 1 } });

  return (
    <section className="space-y-5 sm:space-y-6">
      <header className="rounded-2xl border bg-card p-4 sm:p-6">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t("title")}</h1>
        <p className="mt-3 max-w-2xl text-sm text-foreground/75 sm:text-base">{t("description")}</p>
      </header>

      <div className="grid gap-5 sm:gap-6 lg:grid-cols-[2fr_1fr]">
        <ContactForm />
        <aside className="space-y-3 rounded-2xl border bg-card p-4 sm:space-y-4 sm:p-6">
          <h2 className="text-lg font-semibold">{t("directContactTitle")}</h2>
          <p className="text-sm text-foreground/70">{t("directContactDescription")}</p>
          <p className="rounded-md border bg-background px-3 py-2 text-sm font-medium">
            {settings?.contactEmail ?? "hello@example.com"}
          </p>
          <div className="rounded-md bg-muted p-3 text-sm text-foreground/70">
            <p>{t("responseTime")}</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
