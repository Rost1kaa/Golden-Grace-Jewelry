"use client";

import { useMemo } from "react";

import { useCartStore } from "@/store/cart-store";
import { cn } from "@/lib/utils";

type Props = {
  className?: string;
};

export function CartCount({ className }: Props) {
  const items = useCartStore((state) => state.items);

  const count = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items],
  );

  return (
    <span
      className={cn(
        "inline-flex min-w-[20px] items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[11px] font-medium leading-none text-primary-foreground",
        className,
      )}
      aria-live="polite"
    >
      {count}
    </span>
  );
}
