"use client";

import { signIn } from "next-auth/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";

type Props = {
  callbackUrl?: string;
  status?: "reset-success" | "verified";
};

type SessionResponse = {
  user?: {
    role?: "ADMIN" | "USER";
  };
};

function isSafePath(value?: string) {
  return Boolean(value && value.startsWith("/") && !value.startsWith("//"));
}

function getRateLimitMessage() {
  if (typeof navigator !== "undefined" && navigator.language.toLowerCase().includes("ka")) {
    return "ძალიან ბევრი მცდელობაა. სცადეთ მოგვიანებით.";
  }

  return "Too many attempts. Please try again later.";
}

export function LoginForm({ callbackUrl, status }: Props) {
  const t = useTranslations("auth");
  const router = useRouter();
  const safeCallbackUrl = isSafePath(callbackUrl) ? callbackUrl : undefined;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const infoMessage =
    status === "reset-success"
      ? t("resetPasswordSuccessLogin")
      : status === "verified"
        ? t("emailVerifiedSuccessLogin")
        : null;

  function resolveSignInError(errorCode?: string | null) {
    const normalizedError = errorCode ? decodeURIComponent(errorCode) : "";
    if (normalizedError.includes("RATE_LIMITED") || normalizedError.includes("rateLimited")) {
      return getRateLimitMessage();
    }
    if (normalizedError.includes("EMAIL_NOT_VERIFIED")) {
      return t("emailNotVerified");
    }
    const lockoutMatch = normalizedError.match(/LOGIN_LOCKED_(\d+)/);
    if (lockoutMatch) {
      const remainingSeconds = Number(lockoutMatch[1]);
      if (Number.isFinite(remainingSeconds) && remainingSeconds > 0) {
        return `Too many failed attempts. Try again in ${remainingSeconds}s.`;
      }
      return "Too many failed attempts. Try again soon.";
    }
    return t("invalidCredentials");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");

    try {
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
        callbackUrl: safeCallbackUrl ?? "/account",
      });

      if (!result || result.error) {
        setError(resolveSignInError(result?.error));
        return;
      }

      try {
        const sessionResponse = await fetch("/api/auth/session");
        const session = (await sessionResponse.json()) as SessionResponse;
        const role = session.user?.role;

        const destination =
          role === "ADMIN"
            ? safeCallbackUrl
              ? safeCallbackUrl
              : "/admin"
            : safeCallbackUrl && !safeCallbackUrl.startsWith("/admin")
              ? safeCallbackUrl
              : "/account";

        router.replace(destination);
        router.refresh();
      } catch (sessionError) {
        console.error(sessionError);
        router.replace("/account");
        router.refresh();
      }
    } catch (signInError) {
      console.error(signInError);
      setError(t("invalidCredentials"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:space-y-5 sm:p-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t("loginTitle")}</h1>
        <p className="text-sm text-foreground/70">{t("loginDescription")}</p>
      </div>
      {infoMessage ? (
        <p className="rounded-md bg-success/15 px-3 py-2 text-sm text-success">{infoMessage}</p>
      ) : null}
      <label className="block space-y-1">
        <span className="text-sm">{t("email")}</span>
        <input
          required
          type="email"
          name="email"
          autoComplete="email"
          className="w-full rounded-md border bg-background px-3 py-2"
        />
      </label>
      <label className="block space-y-1">
        <span className="text-sm">{t("password")}</span>
        <input
          required
          type="password"
          name="password"
          autoComplete="current-password"
          className="w-full rounded-md border bg-background px-3 py-2"
        />
      </label>
      <div className="text-right">
        <Link href="/forgot-password" className="text-sm text-primary">
          {t("forgotPassword")}
        </Link>
      </div>
      {error ? <p className="text-sm text-danger">{error}</p> : null}
      <button
        type="submit"
        className="w-full rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60"
        disabled={loading}
      >
        {loading ? t("loggingIn") : t("login")}
      </button>
      <p className="text-sm text-foreground/70">
        {t("noAccount")}{" "}
        <Link
          href={safeCallbackUrl ? `/register?callbackUrl=${encodeURIComponent(safeCallbackUrl)}` : "/register"}
          className="text-primary"
        >
          {t("createAccount")}
        </Link>
      </p>
    </form>
  );
}
