export const LOCALES = ["en", "ka"] as const;
export type AppLocale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: AppLocale = "en";

export function isLocale(value: string | null | undefined): value is AppLocale {
  if (!value) {
    return false;
  }
  return LOCALES.includes(value as AppLocale);
}

export function resolveLocale(value: string | null | undefined): AppLocale {
  if (!value) {
    return DEFAULT_LOCALE;
  }
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
