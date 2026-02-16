"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { getCsrfToken } from "@/lib/csrf-client";
import { forgotPasswordSchema } from "@/lib/schemas/auth";

type ForgotPasswordResponse = {
  ok?: boolean;
  code?: string;
  message?: string;
};

export function ForgotPasswordForm() {
  const t = useTranslations("auth");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  function resolveError(code?: string) {
    if (code === "invalidEmail") {
      return t("invalidEmail");
    }
    return t("forgotPasswordRequestFailed");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    const payload = {
      email: email.trim().toLowerCase(),
    };

    const parsed = forgotPasswordSchema.safeParse(payload);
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
          message: t("forgotPasswordRequestFailed"),
        });
        return;
      }

      const response = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify(parsed.data),
      });

      const result = (await response.json().catch(() => null)) as ForgotPasswordResponse | null;
      if (!response.ok) {
        setStatus({
          type: "error",
          message: result?.message ?? resolveError(result?.code),
        });
        return;
      }

      setStatus({
        type: "success",
        message: t("forgotPasswordEmailSent"),
      });
    } catch (error) {
      console.error(error);
      setStatus({
        type: "error",
        message: t("forgotPasswordRequestFailed"),
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:space-y-5 sm:p-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t("forgotPasswordTitle")}</h1>
        <p className="text-sm text-foreground/70">{t("forgotPasswordDescription")}</p>
      </div>

      <label className="block space-y-1">
        <span className="text-sm">{t("email")}</span>
        <input
          required
          type="email"
          name="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          className="w-full rounded-md border bg-background px-3 py-2"
          placeholder={t("forgotPasswordEmailPlaceholder")}
        />
      </label>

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
        {loading ? t("forgotPasswordSending") : t("forgotPasswordSubmit")}
      </button>

      <p className="text-sm text-foreground/70">
        <Link href="/login" className="text-primary">
          {t("backToLogin")}
        </Link>
      </p>
    </form>
  );
}
