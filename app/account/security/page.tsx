import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { SecurityForm } from "@/components/account/security-form";
import { getAuthSession } from "@/lib/auth";
import { createMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const t = await getTranslations("accountSecurity");
  return createMetadata({
    title: t("title"),
    description: t("subtitle"),
    path: "/account/security",
  });
}

export default async function AccountSecurityPage() {
  const session = await getAuthSession();
  if (!session?.user) {
    redirect("/login?callbackUrl=/account/security");
  }

  return <SecurityForm />;
}
