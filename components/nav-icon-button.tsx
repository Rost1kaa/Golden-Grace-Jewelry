"use client";

import Link from "next/link";

import { cn } from "@/lib/utils";

type SharedProps = {
  "aria-label": string;
  children: React.ReactNode;
  className?: string;
};

type LinkProps = SharedProps & {
  href: string;
  onClick?: never;
};

type ButtonProps = SharedProps &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "children" | "className"> & {
    href?: never;
  };

export function NavIconButton(props: LinkProps | ButtonProps) {
  const baseClassName =
    "relative inline-flex h-9 w-9 items-center justify-center rounded-full border bg-card text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:h-10 sm:w-10";

  if (props.href) {
    return (
      <Link
        href={props.href}
        aria-label={props["aria-label"]}
        className={cn(baseClassName, props.className)}
      >
        {props.children}
      </Link>
    );
  }

  const { className, children, ...buttonProps } = props;
  return (
    <button
      type="button"
      {...buttonProps}
      className={cn(baseClassName, className)}
    >
      {children}
    </button>
  );
}
