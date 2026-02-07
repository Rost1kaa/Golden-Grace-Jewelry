"use client";

import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useMemo } from "react";

import { cn } from "@/lib/utils";

type Props = {
  password: string;
  confirmPassword: string;
};

type Rule = {
  id: "minLength" | "uppercase" | "lowercase" | "number" | "special";
  passed: boolean;
};

export function PasswordStrength({ password, confirmPassword }: Props) {
  const t = useTranslations("auth");

  const rules: Rule[] = useMemo(
    () => [
      { id: "minLength", passed: password.length >= 8 },
      { id: "uppercase", passed: /[A-Z]/.test(password) },
      { id: "lowercase", passed: /[a-z]/.test(password) },
      { id: "number", passed: /[0-9]/.test(password) },
      { id: "special", passed: /[^A-Za-z0-9]/.test(password) },
    ],
    [password],
  );

  const score = rules.reduce((acc, rule) => acc + (rule.passed ? 20 : 0), 0);
  const showConfirmState = confirmPassword.length > 0;
  const passwordsMatch = password === confirmPassword;

  const barClassName =
    score <= 40 ? "bg-danger" : score <= 80 ? "bg-warning" : "bg-success";

  return (
    <div className="space-y-3 rounded-lg bg-muted/40 p-3">
      <p className="text-xs text-foreground/70">{t("passwordHint")}</p>
      <ul className="space-y-1.5">
        {rules.map((rule) => (
          <li
            key={rule.id}
            className={cn(
              "flex items-center gap-2 text-xs",
              rule.passed ? "text-success" : "text-danger",
            )}
          >
            {rule.passed ? <Check className="h-4 w-4" /> : <X className="h-4 w-4" />}
            <span>{t(`rules.${rule.id}` as never)}</span>
          </li>
        ))}
      </ul>
      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span>{t("strengthLabel")}</span>
          <span>{score}%</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-border">
          <div
            className={cn("h-full rounded-full transition-all duration-200 ease-out", barClassName)}
            style={{ width: `${score}%` }}
            aria-hidden="true"
          />
        </div>
      </div>
      {showConfirmState ? (
        <p className={cn("text-xs", passwordsMatch ? "text-success" : "text-danger")}>
          {passwordsMatch ? t("passwordsMatchLive") : t("passwordsNotMatchLive")}
        </p>
      ) : null}
    </div>
  );
}
