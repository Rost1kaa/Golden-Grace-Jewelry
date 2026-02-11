import type { Metadata } from "next";
import { getLocale, getMessages, getTimeZone } from "next-intl/server";

import "./globals.css";

import { PageTransition } from "@/components/page-transition";
import { Providers } from "@/components/providers";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { absoluteUrl, getSiteUrl } from "@/lib/seo";

const description =
  "Golden Grace - ოქროს მადლი. Premium jewelry crafted with timeless elegance and modern Georgian spirit.";
const defaultImage = absoluteUrl("/logo.svg");
const siteTitle = "Golden Grace - ოქროს მადლი";

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: siteTitle,
    template: `%s | ${siteTitle}`,
  },
  description,
  alternates: {
    canonical: absoluteUrl("/"),
  },
  icons: {
    icon: [{ url: "/favicon.ico" }, { url: "/favicon.png" }],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-touch-icon.png" }],
  },
  openGraph: {
    title: siteTitle,
    description,
    url: absoluteUrl("/"),
    images: [defaultImage],
    siteName: siteTitle,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: siteTitle,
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
            <main className="mx-auto w-full max-w-7xl flex-1 px-3 py-5 sm:px-4 sm:py-8">
              <PageTransition>{children}</PageTransition>
            </main>
            <SiteFooter />
          </div>
        </Providers>
      </body>
    </html>
  );
}
