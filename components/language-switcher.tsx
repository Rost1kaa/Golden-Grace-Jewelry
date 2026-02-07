"use client";

import { Check, ChevronDown } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useTransition, type ComponentType } from "react";

import { EnglishFlag, GeorgianFlag } from "@/components/flags";
import { NavIconButton } from "@/components/nav-icon-button";
import { type AppLocale } from "@/lib/i18n/locales";
import { cn } from "@/lib/utils";

type LocaleOption = {
  value: AppLocale;
  label: string;
  Flag: ComponentType<{ className?: string }>;
};

const localeOptions: LocaleOption[] = [
  {
    value: "ka",
    label: "ქართული",
    Flag: GeorgianFlag,
  },
  {
    value: "en",
    label: "English",
    Flag: EnglishFlag,
  },
];

export function LanguageSwitcher() {
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const t = useTranslations("common");
  const [pending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const activeOption = useMemo(
    () => localeOptions.find((item) => item.value === locale) ?? localeOptions[1],
    [locale],
  );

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
    const activeButton = menuRef.current?.querySelector<HTMLButtonElement>(
      `button[data-locale="${locale}"]`,
    );
    activeButton?.focus();
  }, [locale, open]);

  function onLocaleChange(nextLocale: AppLocale) {
    setOpen(false);
    startTransition(async () => {
      await fetch("/api/locale", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ locale: nextLocale }),
      });
      router.refresh();
    });
  }

  function onMenuKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>("button[data-locale]") ?? [],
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

  return (
    <div className="relative" ref={rootRef}>
      <NavIconButton
        aria-label={t("languageMenuAria")}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        disabled={pending}
      >
        <activeOption.Flag className="h-[18px] w-6 rounded-[2px]" />
        <ChevronDown className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full bg-background p-[1px] text-foreground/80" />
      </NavIconButton>

      {open ? (
        <div
          ref={menuRef}
          role="menu"
          aria-label={t("language")}
          className="absolute right-0 z-40 mt-2 w-44 rounded-xl border bg-card p-1 shadow-lg"
          onKeyDown={onMenuKeyDown}
        >
          {localeOptions.map(({ value, label, Flag }) => (
            <button
              key={value}
              type="button"
              data-locale={value}
              role="menuitemradio"
              aria-checked={locale === value}
              onClick={() => onLocaleChange(value)}
              className={cn(
                "flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40",
                locale === value ? "bg-muted" : "",
              )}
            >
              <span className="inline-flex items-center gap-2">
                <Flag className="h-[14px] w-5 rounded-[2px]" />
                {label}
              </span>
              {locale === value ? <Check className="h-4 w-4 text-primary" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
