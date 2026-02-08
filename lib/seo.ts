import type { Metadata } from "next";

import { env } from "@/lib/env";

const fallbackSite = "http://localhost:3000";
export const SITE_NAME = "Golden Grace - ოქროს მადლი";

export function getSiteUrl() {
  return env.NEXT_PUBLIC_SITE_URL || fallbackSite;
}

export function absoluteUrl(path: string = "/") {
  return new URL(path, getSiteUrl()).toString();
}

type MetadataInput = {
  title: string;
  description: string;
  path?: string;
  image?: string;
};

export function createMetadata(input: MetadataInput): Metadata {
  const url = absoluteUrl(input.path ?? "/");
  const image = input.image ?? absoluteUrl("/logo.svg");

  return {
    metadataBase: new URL(getSiteUrl()),
    title: input.title,
    description: input.description,
    alternates: {
      canonical: url,
    },
    icons: {
      icon: [{ url: "/favicon.ico" }, { url: "/favicon.png" }],
      shortcut: [{ url: "/favicon.ico" }],
      apple: [{ url: "/apple-touch-icon.png" }],
    },
    openGraph: {
      title: input.title,
      description: input.description,
      url,
      images: [image],
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: input.title,
      description: input.description,
      images: [image],
    },
  };
}
