"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { PasswordInput } from "@/components/password-input";
import { PasswordStrength } from "@/components/password-strength";
import { getCsrfToken } from "@/lib/csrf-client";
import { resetPasswordSchema } from "@/lib/schemas/auth";

type ResetPasswordResponse = {
  ok?: boolean;
  code?: string;
  error?: string;
  message?: string;
};

type Props = {
  token: string;
};

export function ResetPasswordForm({ token }: Props) {
  const t = useTranslations("auth");
  const router = useRouter();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  function resolveError(code?: string) {
    if (!code) {
      return t("resetPasswordFailed");
    }
    if (code === "invalidOrExpiredResetToken") {
      return t("invalidOrExpiredResetToken");
    }
    if (code === "passwordsDoNotMatch") {
      return t("validation.passwordsDoNotMatch");
    }
    if (code.startsWith("password")) {
      return t(`validation.${code}` as never);
    }
    return t("resetPasswordFailed");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    const parsed = resetPasswordSchema.safeParse({
      token,
      newPassword,
      confirmPassword,
    });

    if (!parsed.success) {
      setStatus({
        type: "error",
        message: resolveError(parsed.error.issues[0]?.message),
      });
      return;
    }

    setLoading(true);
    try {
      const csrfToken = await getCsrfToken(true);
      if (!csrfToken) {
        setStatus({
          type: "error",
          message: t("resetPasswordFailed"),
        });
        return;
      }

      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify(parsed.data),
      });

      const json = (await response.json().catch(() => null)) as ResetPasswordResponse | null;
      if (!response.ok || !json?.ok) {
        setStatus({
          type: "error",
          message: json?.message ?? resolveError(json?.code ?? json?.error),
        });
        return;
      }

      setStatus({
        type: "success",
        message: t("resetPasswordSuccess"),
      });

      setTimeout(() => {
        router.replace("/login?status=reset-success");
        router.refresh();
      }, 300);
    } catch (error) {
      console.error(error);
      setStatus({
        type: "error",
        message: t("resetPasswordFailed"),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:space-y-5 sm:p-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t("resetPasswordTitle")}</h1>
        <p className="text-sm text-foreground/70">{t("resetPasswordDescription")}</p>
      </div>

      <PasswordInput
        required
        name="newPassword"
        label={t("newPassword")}
        value={newPassword}
        onChange={setNewPassword}
        autoComplete="new-password"
      />
      <PasswordInput
        required
        name="confirmPassword"
        label={t("confirmPassword")}
        value={confirmPassword}
        onChange={setConfirmPassword}
        autoComplete="new-password"
      />
      <PasswordStrength password={newPassword} confirmPassword={confirmPassword} />

      {status ? (
        <p
          className={`rounded-md px-3 py-2 text-sm ${
            status.type === "success" ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
          }`}
          role="status"
        >
          {status.message}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-full bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
      >
        {loading ? t("resetPasswordSubmitting") : t("resetPasswordSubmit")}
      </button>
    </form>
  );
}
