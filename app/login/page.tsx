import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";

import { LoginForm } from "@/components/login-form";
import { getAuthSession } from "@/lib/auth";
import { createMetadata } from "@/lib/seo";

type Props = {
  searchParams?: {
    next?: string;
    callbackUrl?: string;
    status?: string;
  };
};

function isSafePath(value?: string) {
  return Boolean(value && value.startsWith("/") && !value.startsWith("//"));
}

export async function generateMetadata() {
  const t = await getTranslations("auth");
  return createMetadata({
    title: t("loginTitle"),
    description: t("loginDescription"),
    path: "/login",
  });
}

export default async function LoginPage({ searchParams }: Props) {
  const session = await getAuthSession();
  if (session?.user?.role === "ADMIN") {
    redirect("/admin");
  }
  if (session?.user) {
    redirect("/account");
  }

  const fallbackPath = searchParams?.callbackUrl ?? searchParams?.next;
  const callbackUrl = isSafePath(fallbackPath) ? fallbackPath : undefined;
  const status =
    searchParams?.status === "reset-success" || searchParams?.status === "verified"
      ? searchParams.status
      : undefined;

  return (
    <div className="mx-auto max-w-md">
      <LoginForm callbackUrl={callbackUrl} status={status} />
    </div>
  );
}
