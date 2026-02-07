"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { PasswordInput } from "@/components/password-input";
import { PasswordStrength } from "@/components/password-strength";
import { changePasswordSchema } from "@/lib/schemas/account";

export function SecurityForm() {
  const t = useTranslations("accountSecurity");
  const authT = useTranslations("auth");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  function resolveError(code?: string) {
    if (!code) {
      return t("errors.updateFailed");
    }

    if (code === "INVALID_CURRENT_PASSWORD") {
      return t("errors.invalidCurrentPassword");
    }

    if (code.startsWith("password")) {
      const key = `validation.${code}`;
      if (authT.has(key as never)) {
        return authT(key as never);
      }
    }

    if (code === "passwordsDoNotMatch") {
      return authT("validation.passwordsDoNotMatch");
    }

    if (code === "newPasswordMustDiffer") {
      return t("errors.newPasswordMustDiffer");
    }

    return t("errors.updateFailed");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    const parsed = changePasswordSchema.safeParse({
      currentPassword,
      newPassword,
      confirmNewPassword,
    });

    if (!parsed.success) {
      const code = parsed.error.issues[0]?.message;
      setStatus({
        type: "error",
        message: resolveError(code),
      });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/account/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const json = (await response.json().catch(() => null)) as { code?: string; error?: string } | null;
      if (!response.ok) {
        setStatus({
          type: "error",
          message: resolveError(json?.error ?? json?.code),
        });
        return;
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setStatus({
        type: "success",
        message: t("updated"),
      });
    } catch (error) {
      console.error(error);
      setStatus({
        type: "error",
        message: t("errors.updateFailed"),
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border border-foreground/10 bg-card p-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-semibold">{t("title")}</h2>
        <p className="text-sm text-foreground/70">{t("subtitle")}</p>
      </div>

      <PasswordInput
        required
        name="currentPassword"
        label={t("currentPassword")}
        value={currentPassword}
        onChange={setCurrentPassword}
        autoComplete="current-password"
      />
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
        name="confirmNewPassword"
        label={t("confirmNewPassword")}
        value={confirmNewPassword}
        onChange={setConfirmNewPassword}
        autoComplete="new-password"
      />

      <PasswordStrength password={newPassword} confirmPassword={confirmNewPassword} />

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

      <button
        type="submit"
        disabled={saving}
        className="rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground disabled:opacity-60"
      >
        {saving ? t("saving") : t("save")}
      </button>
    </form>
  );
}
