import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { ForgotPasswordForm } from "@/components/forgot-password-form";
import { getAuthSession } from "@/lib/auth";
import { createMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const t = await getTranslations("auth");
  return createMetadata({
    title: t("forgotPasswordTitle"),
    description: t("forgotPasswordDescription"),
    path: "/forgot-password",
  });
}

export default async function ForgotPasswordPage() {
  const session = await getAuthSession();
  if (session?.user?.role === "ADMIN") {
    redirect("/admin");
  }
  if (session?.user) {
    redirect("/account");
  }

  return (
    <div className="mx-auto max-w-md">
      <ForgotPasswordForm />
    </div>
  );
}
