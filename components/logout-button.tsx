"use client";

import { signOut } from "next-auth/react";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

type Props = {
  className?: string;
  callbackUrl?: string;
};

export function LogoutButton({ className, callbackUrl = "/" }: Props) {
  const t = useTranslations("auth");

  return (
    <button
      type="button"
      className={cn("rounded-md border px-3 py-2 text-sm hover:bg-muted", className)}
      onClick={() => signOut({ callbackUrl })}
    >
      {t("logout")}
    </button>
  );
}
