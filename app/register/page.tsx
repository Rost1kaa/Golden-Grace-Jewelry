import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { RegisterForm } from "@/components/register-form";
import { getAuthSession } from "@/lib/auth";
import { createMetadata } from "@/lib/seo";

type Props = {
  searchParams?: {
    next?: string;
    callbackUrl?: string;
  };
};

function isSafePath(value?: string) {
  return Boolean(value && value.startsWith("/") && !value.startsWith("//"));
}

export async function generateMetadata() {
  const t = await getTranslations("auth");
  return createMetadata({
    title: t("registerTitle"),
    description: t("registerDescription"),
    path: "/register",
  });
}

export default async function RegisterPage({ searchParams }: Props) {
  const t = await getTranslations("auth");
  const session = await getAuthSession();
  if (session?.user?.role === "ADMIN") {
    redirect("/admin");
  }
  if (session?.user) {
    redirect("/account");
  }

  const fallbackPath = searchParams?.callbackUrl ?? searchParams?.next;
  const callbackUrl = isSafePath(fallbackPath) ? fallbackPath : undefined;

  return (
    <div className="mx-auto max-w-md">
      <p className="mb-3 rounded-lg bg-muted/60 px-3 py-2 text-[11px] text-foreground/70 sm:text-xs">
        {t("verificationCodeSendNote")}
      </p>
      <RegisterForm callbackUrl={callbackUrl} />
    </div>
  );
}
