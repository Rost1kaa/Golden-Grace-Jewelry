"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";

export function AccountNav() {
  const t = useTranslations("accountNav");
  const pathname = usePathname();

  const items = [
    { href: "/account/profile", label: t("profile") },
    { href: "/account/addresses", label: t("addresses") },
    { href: "/account/security", label: t("security") },
    { href: "/account/payment", label: t("payment") },
    { href: "/account/orders", label: t("orders") },
  ];

  return (
    <nav className="overflow-x-auto rounded-xl border border-foreground/10 bg-card/80 p-2">
      <ul className="flex min-w-max gap-1">
        {items.map((item) => {
          const active = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "inline-flex rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-primary text-primary-foreground" : "text-foreground/75 hover:bg-muted",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
