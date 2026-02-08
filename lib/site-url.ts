import { env } from "@/lib/env";

export function getPublicSiteUrl() {
  const configured = env.NEXT_PUBLIC_SITE_URL.trim();
  if (!configured) {
    throw new Error("NEXT_PUBLIC_SITE_URL_MISSING");
  }

  return configured.replace(/\/$/, "");
}
