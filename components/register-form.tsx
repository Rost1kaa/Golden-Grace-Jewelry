"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { PasswordInput } from "@/components/password-input";
import { PasswordStrength } from "@/components/password-strength";
import { getCsrfToken } from "@/lib/csrf-client";
import { registerSchema } from "@/lib/schemas/auth";

type Props = {
  callbackUrl?: string;
};

type RegisterResponse = {
  ok?: boolean;
  error?: string;
  code?: string;
  email?: string;
  message?: string;
};

function isSafePath(value?: string) {
  return Boolean(value && value.startsWith("/") && !value.startsWith("//"));
}

export function RegisterForm({ callbackUrl }: Props) {
  const t = useTranslations("auth");
  const router = useRouter();
  const safeCallbackUrl = isSafePath(callbackUrl) ? callbackUrl : undefined;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  function translateCode(code?: string) {
    if (!code) {
      return t("registerFailed");
    }

    const nestedKey = `validation.${code}`;
    if (t.has(nestedKey)) {
      return t(nestedKey as never);
    }
    if (t.has(code)) {
      return t(code as never);
    }
    return t("registerFailed");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    const payload = {
      email: email.trim().toLowerCase(),
      password,
      confirmPassword,
    };

    const parsed = registerSchema.safeParse(payload);
    if (!parsed.success) {
      setError(translateCode(parsed.error.issues[0]?.message));
      return;
    }

    setLoading(true);
    try {
      const csrfToken = await getCsrfToken(true);
      if (!csrfToken) {
        setError(t("registerFailed"));
        return;
      }

      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify(payload),
      });

      const result = (await response.json().catch(() => null)) as RegisterResponse | null;
      if (!response.ok || !result?.ok) {
        setError(result?.message ?? translateCode(result?.code));
        return;
      }

      const verificationEmail = result.email ?? payload.email;
      const params = new URLSearchParams({
        email: verificationEmail,
      });
      if (safeCallbackUrl) {
        params.set("callbackUrl", safeCallbackUrl);
      }
      router.replace(`/verify-email?${params.toString()}`);
      router.refresh();
    } catch (registerError) {
      console.error(registerError);
      setError(t("registerFailed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:space-y-5 sm:p-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t("registerTitle")}</h1>
        <p className="text-sm text-foreground/70">{t("registerDescription")}</p>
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
        />
      </label>
      <PasswordInput
        required
        name="password"
        label={t("password")}
        value={password}
        onChange={setPassword}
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
      <PasswordStrength password={password} confirmPassword={confirmPassword} />
      {error ? <p className="rounded-md bg-danger/10 p-3 text-sm text-danger">{error}</p> : null}
      <button
        type="submit"
        className="w-full rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
        disabled={loading}
      >
        {loading ? t("registering") : t("register")}
      </button>
      <p className="text-sm text-foreground/70">
        {t("alreadyHaveAccount")}{" "}
        <Link
          href={safeCallbackUrl ? `/login?callbackUrl=${encodeURIComponent(safeCallbackUrl)}` : "/login"}
          className="text-primary"
        >
          {t("login")}
        </Link>
      </p>
    </form>
  );
}
