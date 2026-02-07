import type { Metadata } from "next";

import { env } from "@/lib/env";

const fallbackSite = "https://golden-grace.vercel.app";
export const SITE_NAME = "Golden Grace";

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
  const image = input.image ?? absoluteUrl("/favicon.ico");

  return {
    metadataBase: new URL(getSiteUrl()),
    title: input.title,
    description: input.description,
    icons: {
      icon: "/favicon.ico",
      shortcut: "/favicon.ico",
      apple: "/favicon.ico",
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
