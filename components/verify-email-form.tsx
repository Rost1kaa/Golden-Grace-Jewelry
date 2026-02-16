"use client";

import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useState } from "react";

import { getCsrfToken } from "@/lib/csrf-client";

type Props = {
  email: string;
  callbackUrl?: string;
};

type VerifyEmailResponse = {
  ok?: boolean;
  code?: string;
  error?: string;
  message?: string;
};

type ResendVerificationResponse = {
  ok?: boolean;
  code?: string;
  error?: string;
  retryAfterSec?: number;
  message?: string;
};

function isSafePath(value?: string) {
  return Boolean(value && value.startsWith("/") && !value.startsWith("//"));
}

export function VerifyEmailForm({ email, callbackUrl }: Props) {
  const t = useTranslations("auth");
  const router = useRouter();
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldownTarget, setCooldownTarget] = useState<number>(() => Date.now() + 30_000);
  const [cooldown, setCooldown] = useState(30);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(
    null,
  );

  const safeCallbackUrl = useMemo(
    () => (isSafePath(callbackUrl) ? callbackUrl : undefined),
    [callbackUrl],
  );

  useEffect(() => {
    const updateCooldown = () => {
      const secondsLeft = Math.max(0, Math.ceil((cooldownTarget - Date.now()) / 1000));
      setCooldown(secondsLeft);
    };

    updateCooldown();

    if (cooldownTarget <= Date.now()) {
      return;
    }

    const timer = window.setInterval(updateCooldown, 250);
    return () => window.clearInterval(timer);
  }, [cooldownTarget]);

  function resolveVerifyError(codeOrError?: string | null) {
    const normalized = codeOrError ? decodeURIComponent(codeOrError) : "";

    if (normalized.includes("emailAlreadyVerified") || normalized.includes("EMAIL_ALREADY_VERIFIED")) {
      return t("emailAlreadyVerified");
    }

    return t("invalidOrExpiredVerificationCode");
  }

  async function onVerify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    if (!/^\d{6}$/.test(code)) {
      setStatus({
        type: "error",
        message: t("invalidVerificationCode"),
      });
      return;
    }

    setVerifying(true);
    try {
      const csrfToken = await getCsrfToken(true);
      if (!csrfToken) {
        setStatus({
          type: "error",
          message: t("invalidOrExpiredVerificationCode"),
        });
        return;
      }

      const response = await fetch("/api/auth/verify-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify({
          email,
          code,
        }),
      });

      const result = (await response.json().catch(() => null)) as VerifyEmailResponse | null;

      if (!response.ok || !result?.ok) {
        setStatus({
          type: "error",
          message: result?.message ?? resolveVerifyError(result?.code ?? result?.error),
        });
        return;
      }

      const searchParams = new URLSearchParams({
        status: "verified",
      });

      if (safeCallbackUrl) {
        searchParams.set("callbackUrl", safeCallbackUrl);
      }

      router.replace(`/login?${searchParams.toString()}`);
      router.refresh();
    } catch (error) {
      console.error(error);
      setStatus({
        type: "error",
        message: t("invalidOrExpiredVerificationCode"),
      });
    } finally {
      setVerifying(false);
    }
  }

  async function onResendCode() {
    setStatus(null);
    setResending(true);

    try {
      const csrfToken = await getCsrfToken(true);
      if (!csrfToken) {
        setStatus({
          type: "error",
          message: t("resendCodeFailed"),
        });
        return;
      }

      const response = await fetch("/api/auth/resend-verification", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify({ email }),
      });

      const json = (await response.json().catch(() => null)) as ResendVerificationResponse | null;

      if (!response.ok) {
        if (json?.error === "VERIFICATION_CODE_COOLDOWN" || json?.code === "verificationCodeCooldown") {
          const retryAfterSec = Math.max(1, Number(json?.retryAfterSec ?? 30));
          setCooldownTarget(Date.now() + retryAfterSec * 1000);
          setStatus(null);
          return;
        }

        setStatus({
          type: "error",
          message: json?.message ?? t("resendCodeFailed"),
        });
        return;
      }

      setCooldownTarget(Date.now() + 30_000);
      setStatus({
        type: "success",
        message: t("resendCodeSuccess"),
      });
    } catch (error) {
      console.error(error);
      setStatus({
        type: "error",
        message: t("resendCodeFailed"),
      });
    } finally {
      setResending(false);
    }
  }

  return (
    <form onSubmit={onVerify} className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:space-y-5 sm:p-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold sm:text-3xl">{t("verifyEmailTitle")}</h1>
        <p className="text-sm text-foreground/70">{t("verifyEmailDescription", { email })}</p>
      </div>

      <label className="block space-y-1">
        <span className="text-sm">{t("verificationCodeLabel")}</span>
        <input
          name="verificationCode"
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]{6}"
          maxLength={6}
          value={code}
          onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))}
          className="w-full rounded-md border bg-background px-3 py-2 text-center text-lg tracking-[0.24em] sm:text-xl sm:tracking-[0.3em]"
          placeholder={t("verificationCodePlaceholder")}
          aria-label={t("verificationCodeLabel")}
          required
        />
      </label>

      {status ? (
        <p
          className={`rounded-lg px-3 py-2 text-sm ${
            status.type === "success" ? "bg-success/15 text-success" : "bg-danger/15 text-danger"
          }`}
          role="status"
        >
          {status.message}
        </p>
      ) : null}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="submit"
          disabled={verifying}
          className="inline-flex justify-center rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {verifying ? t("verifyingCode") : t("verifyCode")}
        </button>
        <button
          type="button"
          onClick={() => void onResendCode()}
          disabled={resending || cooldown > 0}
          className="inline-flex justify-center rounded-full border border-foreground/20 px-5 py-2 text-sm font-medium disabled:opacity-60"
        >
          {resending ? t("resendingCode") : t("resendCode")}
        </button>
      </div>
      {cooldown > 0 ? (
        <p className="text-xs text-foreground/65">{t("resendCodeCooldown", { seconds: cooldown })}</p>
      ) : null}
    </form>
  );
}