import type { Metadata } from "next";
import { getLocale, getMessages, getTimeZone } from "next-intl/server";

import "./globals.css";

import { PageTransition } from "@/components/page-transition";
import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { SITE_NAME, absoluteUrl, getSiteUrl } from "@/lib/seo";

const description =
  "Golden Grace is a modern jewelry studio blending timeless craftsmanship with everyday elegance.";
const defaultImage = absoluteUrl("/favicon.ico");

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description,
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/favicon.ico",
  },
  openGraph: {
    title: SITE_NAME,
    description,
    url: absoluteUrl("/"),
    images: [defaultImage],
    siteName: SITE_NAME,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_NAME,
    description,
    images: [defaultImage],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getLocale();
  const messages = await getMessages();
  const timeZone = await getTimeZone();

  return (
    <html lang={locale} suppressHydrationWarning>
      <body className="min-h-screen bg-background">
        <Providers locale={locale} messages={messages} timeZone={timeZone}>
          <div className="flex min-h-screen flex-col">
            <SiteHeader />
            <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">
              <PageTransition>{children}</PageTransition>
            </main>
            <SiteFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
