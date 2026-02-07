"use client";

import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

type Props = {
  name: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete?: string;
  required?: boolean;
  error?: string | null;
};

export function PasswordInput({
  name,
  label,
  value,
  onChange,
  autoComplete,
  required = false,
  error,
}: Props) {
  const t = useTranslations("auth");
  const [visible, setVisible] = useState(false);
  const inputId = useId();

  return (
    <label className="block space-y-1">
      <span className="text-sm">{label}</span>
      <div className="relative">
        <input
          id={inputId}
          required={required}
          type={visible ? "text" : "password"}
          name={name}
          autoComplete={autoComplete}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="w-full rounded-md border bg-background px-3 py-2 pr-10"
        />
        <button
          type="button"
          onClick={() => setVisible((state) => !state)}
          className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-md p-1 text-foreground/70 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          aria-label={visible ? t("hidePasswordAriaLabel") : t("showPasswordAriaLabel")}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error ? <span className="text-xs text-danger">{error}</span> : null}
    </label>
  );
}
