import { type AppLocale } from "@/lib/i18n/locales";

export function resolveRequestLocale(acceptLanguageHeader: string | null): AppLocale {
  const lowered = (acceptLanguageHeader ?? "").toLowerCase();
  return lowered.includes("ka") ? "ka" : "en";
}
