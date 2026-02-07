import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";

import { DEFAULT_LOCALE, LOCALES, resolveLocale, type AppLocale } from "./locales";

function localeFromHeader(headerValue: string | null): AppLocale {
  if (!headerValue) {
    return DEFAULT_LOCALE;
  }

  const lowered = headerValue.toLowerCase();
  if (lowered.includes("ka")) {
    return "ka";
  }
  if (lowered.includes("en")) {
    return "en";
  }
  return DEFAULT_LOCALE;
}

export default getRequestConfig(async () => {
  const cookieLocale = cookies().get("NEXT_LOCALE")?.value;
  const locale = resolveLocale(cookieLocale ?? localeFromHeader(headers().get("accept-language")));

  const messages = (await import(`../../messages/${locale}.json`)).default;

  return {
    locale,
    messages,
    timeZone: "Asia/Tbilisi",
    formats: {
      dateTime: {
        short: {
          day: "2-digit",
          month: "short",
          year: "numeric",
        },
      },
    },
    now: new Date(),
  };
});

export { LOCALES };
