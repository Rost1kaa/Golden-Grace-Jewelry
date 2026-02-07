import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { VerifyEmailForm } from "@/components/verify-email-form";
import { getAuthSession } from "@/lib/auth";
import { createMetadata } from "@/lib/seo";

type Props = {
  searchParams?: {
    email?: string;
    callbackUrl?: string;
  };
};

function isSafePath(value?: string) {
  return Boolean(value && value.startsWith("/") && !value.startsWith("//"));
}

export async function generateMetadata() {
  const t = await getTranslations("auth");
  return createMetadata({
    title: t("verifyEmailTitle"),
    description: t("verifyEmailPageDescription"),
    path: "/verify-email",
  });
}

export default async function VerifyEmailPage({ searchParams }: Props) {
  const session = await getAuthSession();
  if (session?.user?.role === "ADMIN") {
    redirect("/admin");
  }
  if (session?.user) {
    redirect("/account");
  }

  const email = searchParams?.email?.trim().toLowerCase();
  const callbackUrl = isSafePath(searchParams?.callbackUrl)
    ? searchParams?.callbackUrl
    : undefined;

  if (!email) {
    redirect("/register");
  }

  return (
    <div className="mx-auto max-w-md">
      <VerifyEmailForm email={email} callbackUrl={callbackUrl} />
    </div>
  );
}
