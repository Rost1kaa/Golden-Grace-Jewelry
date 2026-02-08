import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  const isProduction = process.env.NODE_ENV === "production";

  return {
    rules: isProduction
      ? {
          userAgent: "*",
          allow: "/",
          disallow: ["/admin", "/api", "/account"],
        }
      : {
          userAgent: "*",
          disallow: "/",
        },
    host: absoluteUrl("/"),
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
