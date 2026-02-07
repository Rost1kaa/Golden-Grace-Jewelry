import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { AccountNav } from "@/components/account/account-nav";
import { getAuthSession } from "@/lib/auth";

export default async function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const t = await getTranslations("account");
  const session = await getAuthSession();

  if (!session?.user) {
    redirect("/login?callbackUrl=/account");
  }

  return (
    <div className="space-y-6">
      <header className="rounded-2xl border border-foreground/10 bg-card p-6">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="mt-2 text-sm text-foreground/70">{t("subtitle")}</p>
      </header>
      <AccountNav />
      {children}
    </div>
  );
}
