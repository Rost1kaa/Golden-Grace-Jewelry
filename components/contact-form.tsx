"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { getCsrfToken } from "@/lib/csrf-client";
import { contactSchema } from "@/lib/schemas/contact";

type FieldErrors = Partial<Record<"name" | "email" | "subject" | "message", string>>;

type ContactResponse = {
  ok?: boolean;
  code?: string;
  message?: string;
};

export function ContactForm() {
  const t = useTranslations("contactForm");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [generalError, setGeneralError] = useState<string | null>(null);
  const [showSuccessToast, setShowSuccessToast] = useState(false);

  function translateCode(code?: string) {
    if (!code) {
      return t("sendFailed");
    }
    if (t.has(`validation.${code}`)) {
      return t(`validation.${code}` as never);
    }
    if (t.has(code)) {
      return t(code as never);
    }
    return t("sendFailed");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrors({});
    setGeneralError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const payload = {
      name: String(formData.get("name") ?? "").trim(),
      email: String(formData.get("email") ?? "").trim().toLowerCase(),
      subject: String(formData.get("subject") ?? "").trim(),
      message: String(formData.get("message") ?? "").trim(),
    };

    const parsed = contactSchema.safeParse(payload);
    if (!parsed.success) {
      const fieldErrors: FieldErrors = {};
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (field === "name" || field === "email" || field === "subject" || field === "message") {
          fieldErrors[field] = translateCode(issue.message);
        }
      }
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    try {
      const csrfToken = await getCsrfToken(true);
      if (!csrfToken) {
        setGeneralError(t("sendFailed"));
        return;
      }

      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-csrf-token": csrfToken,
        },
        body: JSON.stringify(payload),
      });
      const result = (await response.json().catch(() => null)) as ContactResponse | null;
      if (!response.ok || !result?.ok) {
        setGeneralError(result?.message ?? translateCode(result?.code));
        return;
      }

      form.reset();
      setShowSuccessToast(true);
      setTimeout(() => setShowSuccessToast(false), 2800);
    } catch (error) {
      console.error(error);
      setGeneralError(t("sendFailed"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <form onSubmit={onSubmit} className="space-y-4 rounded-2xl border bg-card p-4 shadow-sm sm:p-6">
        <div className="grid gap-4 md:grid-cols-2">
          <label className="space-y-1">
            <span className="text-sm font-medium">{t("name")}</span>
            <input
              name="name"
              required
              className="w-full rounded-md border bg-background px-3 py-2"
              autoComplete="name"
            />
            {errors.name ? <span className="text-xs text-danger">{errors.name}</span> : null}
          </label>
          <label className="space-y-1">
            <span className="text-sm font-medium">{t("email")}</span>
            <input
              name="email"
              type="email"
              required
              className="w-full rounded-md border bg-background px-3 py-2"
              autoComplete="email"
            />
            {errors.email ? <span className="text-xs text-danger">{errors.email}</span> : null}
          </label>
        </div>
        <label className="space-y-1 block">
          <span className="text-sm font-medium">{t("subject")}</span>
          <input name="subject" required className="w-full rounded-md border bg-background px-3 py-2" />
          {errors.subject ? <span className="text-xs text-danger">{errors.subject}</span> : null}
        </label>
        <label className="space-y-1 block">
          <span className="text-sm font-medium">{t("message")}</span>
          <textarea
            name="message"
            required
            className="min-h-32 w-full rounded-md border bg-background px-3 py-2 sm:min-h-40"
          />
          {errors.message ? <span className="text-xs text-danger">{errors.message}</span> : null}
        </label>
        {generalError ? <p className="rounded-md bg-danger/10 p-3 text-sm text-danger">{generalError}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-60 sm:w-auto"
        >
          {loading ? t("sending") : t("send")}
        </button>
      </form>

      <AnimatePresence>
        {showSuccessToast ? (
          <motion.div
            className="fixed left-3 right-3 top-20 z-50 rounded-xl border bg-card px-4 py-3 text-sm shadow-lg sm:left-auto sm:right-4 sm:top-24"
            initial={{ opacity: 0, y: 14, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            role="status"
          >
            {t("successToast")}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
