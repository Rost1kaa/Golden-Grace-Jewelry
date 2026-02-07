"use client";

import { CreditCard, LogOut, MapPin, Package, Shield, User } from "lucide-react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { NavIconButton } from "@/components/nav-icon-button";
import { cn } from "@/lib/utils";

type Props = {
  isAuthenticated: boolean;
  isAdmin?: boolean;
};

export function UserMenu({ isAuthenticated, isAdmin = false }: Props) {
  const t = useTranslations("nav");
  const authT = useTranslations("auth");
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }
    const firstItem = menuRef.current?.querySelector<HTMLAnchorElement | HTMLButtonElement>(
      "[data-menu-item]",
    );
    firstItem?.focus();
  }, [open]);

  function onMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLAnchorElement | HTMLButtonElement>("[data-menu-item]") ?? [],
    );
    if (!items.length) {
      return;
    }

    const currentIndex = items.findIndex((item) => item === document.activeElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % items.length;
      items[nextIndex]?.focus();
    }

    if (event.key === "ArrowUp") {
      event.preventDefault();
      const nextIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
      items[nextIndex]?.focus();
    }

    if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    }

    if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    }
  }

  if (!isAuthenticated) {
    return (
      <NavIconButton href="/login" aria-label={t("userLoginAria")}>
        <User className="h-5 w-5" />
      </NavIconButton>
    );
  }

  return (
    <div className="relative" ref={rootRef}>
      <NavIconButton
        aria-label={t("userMenuAria")}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <User className="h-5 w-5" />
      </NavIconButton>

      {open ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label={t("account")}
          className="absolute right-0 z-40 mt-2 w-52 rounded-xl border bg-card p-1 shadow-lg"
          onKeyDown={onMenuKeyDown}
        >
          <Link
            href="/account/profile"
            role="menuitem"
            data-menu-item
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            onClick={() => setOpen(false)}
          >
            <User className="h-4 w-4" />
            {t("profile")}
          </Link>
          <Link
            href="/account/addresses"
            role="menuitem"
            data-menu-item
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            onClick={() => setOpen(false)}
          >
            <MapPin className="h-4 w-4" />
            {t("addresses")}
          </Link>
          <Link
            href="/account/security"
            role="menuitem"
            data-menu-item
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            onClick={() => setOpen(false)}
          >
            <Shield className="h-4 w-4" />
            {t("security")}
          </Link>
          <Link
            href="/account/payment"
            role="menuitem"
            data-menu-item
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            onClick={() => setOpen(false)}
          >
            <CreditCard className="h-4 w-4" />
            {t("paymentMethods")}
          </Link>
          <Link
            href="/account/orders"
            role="menuitem"
            data-menu-item
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            onClick={() => setOpen(false)}
          >
            <Package className="h-4 w-4" />
            {t("orders")}
          </Link>
          {isAdmin ? (
            <Link
              href="/admin"
              role="menuitem"
              data-menu-item
              className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              onClick={() => setOpen(false)}
            >
              <User className="h-4 w-4" />
              {t("admin")}
            </Link>
          ) : null}
          <button
            type="button"
            role="menuitem"
            data-menu-item
            className={cn(
              "flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger/40",
              "text-danger hover:bg-danger/10",
            )}
            onClick={() => signOut({ callbackUrl: "/" })}
          >
            <LogOut className="h-4 w-4 text-danger" />
            {authT("logout")}
          </button>
        </div>
      ) : null}
    </div>
  );
}
