"use client";

import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

import { NavIconButton } from "@/components/nav-icon-button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const t = useTranslations("common");

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <span className="inline-flex h-10 w-10 rounded-full border" aria-hidden="true" />;
  }

  const isDark = resolvedTheme === "dark";
  const nextModeLabel = isDark ? t("switchToLightMode") : t("switchToDarkMode");

  return (
    <NavIconButton
      aria-label={nextModeLabel}
      onClick={() => setTheme(isDark ? "light" : "dark")}
    >
      {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
    </NavIconButton>
  );
}
