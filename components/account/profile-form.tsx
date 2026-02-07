"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

import { profileSchema } from "@/lib/schemas/account";

type Props = {
  email: string;
  initialName: string;
  initialPhone: string;
};

export function ProfileForm({ email, initialName, initialPhone }: Props) {
  const t = useTranslations("accountProfile");
  const [name, setName] = useState(initialName);
  const [phone, setPhone] = useState(initialPhone);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ type: "success" | "error"; message: string } | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus(null);

    const parsed = profileSchema.safeParse({
      name,
      phone,
    });
    if (!parsed.success) {
      const code = parsed.error.issues[0]?.message ?? "validationError";
      setStatus({
        type: "error",
        message: t.has(`errors.${code}` as never) ? t(`errors.${code}` as never) : t("errors.validationError"),
      });
      return;
    }

    setSaving(true);
    try {
      const response = await fetch("/api/account/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const json = (await response.json().catch(() => null)) as { code?: string; error?: string } | null;
      if (!response.ok) {
        const code = json?.code ?? "saveFailed";
        setStatus({
          type: "error",
          message: t.has(`errors.${code}` as never) ? t(`errors.${code}` as never) : t("errors.saveFailed"),
        });
        return;
      }

      setStatus({
        type: "success",
        message: t("saved"),
      });
    } catch (error) {
      console.error(error);
      setStatus({
        type: "error",
        message: t("errors.saveFailed"),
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

      <label className="block space-y-1">
        <span className="text-sm">{t("name")}</span>
        <input
          name="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2"
          placeholder={t("namePlaceholder")}
        />
      </label>

      <label className="block space-y-1">
        <span className="text-sm">{t("phone")}</span>
        <input
          name="phone"
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          className="w-full rounded-lg border border-foreground/15 bg-background px-3 py-2"
          placeholder={t("phonePlaceholder")}
        />
      </label>

      <label className="block space-y-1">
        <span className="text-sm">{t("email")}</span>
        <input
          value={email}
          readOnly
          disabled
          className="w-full cursor-not-allowed rounded-lg border border-foreground/15 bg-muted px-3 py-2 text-foreground/70"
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
