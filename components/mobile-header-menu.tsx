"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

import { LanguageSwitcher } from "@/components/language-switcher";
import { LogoutButton } from "@/components/logout-button";
import { NavIconButton } from "@/components/nav-icon-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

type HeaderLink = {
  href: string;
  label: string;
};

type Props = {
  links: HeaderLink[];
  isAuthenticated: boolean;
  isAdmin: boolean;
  adminLabel: string;
};

export function MobileHeaderMenu({ links, isAuthenticated, isAdmin, adminLabel }: Props) {
  const navT = useTranslations("nav");
  const commonT = useTranslations("common");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) {
      document.body.style.removeProperty("overflow");
      return;
    }

    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.removeProperty("overflow");
    };
  }, [open]);

  useEffect(() => {
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    if (!open) {
      return;
    }

    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("keydown", onEscape);
    };
  }, [open]);

  return (
    <>
      <NavIconButton
        aria-label="Open menu"
        onClick={() => setOpen(true)}
        className="md:hidden"
      >
        <Menu className="h-5 w-5" />
      </NavIconButton>

      <div
        className={cn(
          "fixed inset-0 z-50 bg-black/45 transition-opacity md:hidden",
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!open}
        onClick={() => setOpen(false)}
      >
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          onClick={(event) => event.stopPropagation()}
          className={cn(
            "ml-auto flex h-full w-[86%] max-w-sm flex-col overflow-y-auto border-l bg-background p-4 shadow-2xl transition-transform",
            open ? "translate-x-0" : "translate-x-full",
          )}
        >
          <div className="mb-4 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/65">Menu</p>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setOpen(false)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors hover:bg-muted"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="space-y-1 border-b pb-4">
            {links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
              >
                {item.label}
              </Link>
            ))}
            {isAdmin ? (
              <Link
                href="/admin"
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
              >
                {adminLabel}
              </Link>
            ) : null}
          </nav>

          <section className="space-y-2 pt-4">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-foreground/60">
              {navT("account")}
            </p>
            {isAuthenticated ? (
              <div className="space-y-1">
                <Link
                  href="/account"
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
                >
                  {navT("account")}
                </Link>
                <Link
                  href="/account/orders"
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
                >
                  {navT("orders")}
                </Link>
                <LogoutButton className="w-full justify-center py-2.5" />
              </div>
            ) : (
              <div className="space-y-1">
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
                >
                  {navT("login")}
                </Link>
                <Link
                  href="/register"
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors hover:bg-muted"
                >
                  {navT("register")}
                </Link>
              </div>
            )}
          </section>

          <section className="mt-5 border-t pt-4">
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-foreground/60">
              {commonT("language")}
            </p>
            <div className="flex items-center gap-2">
              <LanguageSwitcher />
              <ThemeToggle />
            </div>
          </section>
        </aside>
      </div>
    </>
  );
}
