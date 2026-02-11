import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { ResetPasswordForm } from "@/components/reset-password-form";
import { getAuthSession } from "@/lib/auth";
import { createMetadata } from "@/lib/seo";

type Props = {
  searchParams?: {
    token?: string;
  };
};

export async function generateMetadata() {
  const t = await getTranslations("auth");
  return createMetadata({
    title: t("resetPasswordTitle"),
    description: t("resetPasswordDescription"),
    path: "/reset-password",
  });
}

export default async function ResetPasswordPage({ searchParams }: Props) {
  const t = await getTranslations("auth");
  const session = await getAuthSession();
  if (session?.user?.role === "ADMIN") {
    redirect("/admin");
  }
  if (session?.user) {
    redirect("/account");
  }

  const token = searchParams?.token?.trim();
  if (!token) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border bg-card p-4 sm:p-6">
        <p className="text-sm text-danger">{t("invalidOrExpiredResetToken")}</p>
        <Link href="/forgot-password" className="mt-4 inline-flex text-sm text-primary">
          {t("forgotPassword")}
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md">
      <ResetPasswordForm token={token} />
    </div>
  );
}
