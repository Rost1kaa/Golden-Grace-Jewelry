import Image from "next/image";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { getTranslations } from "next-intl/server";

import { getAuthSession } from "@/lib/auth";

import { CartCount } from "@/components/cart-count";
import { LanguageSwitcher } from "@/components/language-switcher";
import { NavIconButton } from "@/components/nav-icon-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";

export async function SiteHeader() {
  const t = await getTranslations("nav");
  const session = await getAuthSession();
  const isLoggedIn = Boolean(session?.user);
  const isAdmin = session?.user?.role === "ADMIN";

  const navLinks = [
    { href: "/", label: t("home") },
    { href: "/products", label: t("products") },
    { href: "/about", label: t("about") },
    { href: "/contact", label: t("contact") },
  ];

  return (
    <header className="sticky top-0 z-30 border-b bg-background/90 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-4 sm:py-3">
        <Link href="/" className="inline-flex items-center">
          <Image
            src="/logo.svg"
            alt="Golden Grace"
            width={156}
            height={44}
            priority
            className="h-8 w-auto sm:h-9"
          />
        </Link>
        <nav className="hidden items-center gap-4 text-sm md:flex">
          {navLinks.map((item) => (
            <Link key={item.href} href={item.href} className="rounded-md px-2 py-1 hover:bg-muted">
              {item.label}
            </Link>
          ))}
          {isAdmin ? (
            <Link href="/admin" className="rounded-md px-2 py-1 hover:bg-muted">
              {t("admin")}
            </Link>
          ) : null}
        </nav>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <NavIconButton href="/cart" aria-label={t("cartAriaLabel")}>
            <ShoppingCart className="h-5 w-5" />
            <CartCount className="absolute -right-1 -top-1 min-w-4 px-1 py-0 text-[9px] sm:min-w-[18px] sm:text-[10px]" />
          </NavIconButton>
          <UserMenu isAuthenticated={isLoggedIn} isAdmin={isAdmin} />
          <LanguageSwitcher />
          <ThemeToggle />
        </div>
      </div>
      <div className="border-t md:hidden">
        <nav className="mx-auto flex w-full max-w-7xl items-center gap-1.5 overflow-x-auto px-3 py-1.5 text-xs sm:px-4 sm:py-2 sm:text-sm">
          {navLinks.map((item) => (
            <Link key={item.href} href={item.href} className="whitespace-nowrap rounded-md px-2 py-1 hover:bg-muted">
              {item.label}
            </Link>
          ))}
          {isAdmin ? (
            <Link href="/admin" className="whitespace-nowrap rounded-md px-2 py-1 hover:bg-muted">
              {t("admin")}
            </Link>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
