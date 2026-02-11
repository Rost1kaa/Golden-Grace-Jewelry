"use client";

import { SlidersHorizontal, X } from "lucide-react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useMemo, useState } from "react";

import { cn } from "@/lib/utils";

type CategoryItem = {
  slug: string;
  name: string;
  count: number;
};

type FilterState = {
  category?: string;
  query?: string;
  minPrice?: number;
  maxPrice?: number;
  highlight: "all" | "best" | "new" | "sale";
  sort: "newest" | "priceAsc" | "priceDesc";
};

type PricePreset = {
  id: string;
  label: string;
  minPrice?: number;
  maxPrice?: number;
};

type Props = {
  categories: CategoryItem[];
  state: FilterState;
  pricePresets: PricePreset[];
};

type FilterLinkProps = {
  href: string;
  label: string;
  active: boolean;
  onNavigate?: () => void;
  count?: number;
};

function FilterLink({ href, label, active, onNavigate, count }: FilterLinkProps) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex items-center justify-between rounded-lg px-3 py-2 text-sm transition-colors",
        active ? "bg-primary text-primary-foreground" : "hover:bg-muted",
      )}
    >
      <span>{label}</span>
      {typeof count === "number" ? (
        <span className={cn("text-xs", active ? "text-primary-foreground/80" : "text-foreground/60")}>{count}</span>
      ) : null}
    </Link>
  );
}

export function ProductsFilters({ categories, state, pricePresets }: Props) {
  const t = useTranslations("products");
  const [isOpen, setIsOpen] = useState(false);

  const baseParams = useMemo(() => {
    const params = new URLSearchParams();

    if (state.category) {
      params.set("category", state.category);
    }
    if (state.highlight && state.highlight !== "all") {
      params.set("highlight", state.highlight);
    }
    if (typeof state.minPrice === "number") {
      params.set("minPrice", String(state.minPrice));
    }
    if (typeof state.maxPrice === "number") {
      params.set("maxPrice", String(state.maxPrice));
    }
    if (state.query) {
      params.set("query", state.query);
    }
    if (state.sort && state.sort !== "newest") {
      params.set("sort", state.sort);
    }

    return params;
  }, [state]);

  function buildHref(updates: Record<string, string | null | undefined>) {
    const params = new URLSearchParams(baseParams.toString());

    for (const [key, value] of Object.entries(updates)) {
      if (!value) {
        params.delete(key);
      } else {
        params.set(key, value);
      }
    }

    const query = params.toString();
    return query ? `/products?${query}` : "/products";
  }

  function isPriceActive(preset: PricePreset) {
    const currentMin = typeof state.minPrice === "number" ? state.minPrice : undefined;
    const currentMax = typeof state.maxPrice === "number" ? state.maxPrice : undefined;
    return preset.minPrice === currentMin && preset.maxPrice === currentMax;
  }

  const highlightOptions = [
    { id: "all", label: t("allProducts") },
    { id: "best", label: t("bestSeller") },
    { id: "new", label: t("newArrivals") },
    { id: "sale", label: t("sale") },
  ] as const;

  const SidebarContent = ({ onNavigate }: { onNavigate?: () => void }) => (
    <div className="space-y-6">
      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/60">{t("filterByCategories")}</h2>
        <div className="space-y-1">
          <FilterLink
            href={buildHref({ category: null })}
            label={t("ourStoreAllCategories")}
            active={!state.category}
            onNavigate={onNavigate}
          />
          {categories.map((category) => (
            <FilterLink
              key={category.slug}
              href={buildHref({ category: category.slug })}
              label={category.name}
              count={category.count}
              active={state.category === category.slug}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/60">{t("highlight")}</h2>
        <div className="space-y-1">
          {highlightOptions.map((option) => (
            <FilterLink
              key={option.id}
              href={buildHref({ highlight: option.id === "all" ? null : option.id })}
              label={option.label}
              active={state.highlight === option.id}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-foreground/60">{t("priceFilter")}</h2>
        <div className="space-y-1">
          {pricePresets.map((preset) => (
            <FilterLink
              key={preset.id}
              href={buildHref({
                minPrice: typeof preset.minPrice === "number" ? String(preset.minPrice) : null,
                maxPrice: typeof preset.maxPrice === "number" ? String(preset.maxPrice) : null,
              })}
              label={preset.label}
              active={isPriceActive(preset)}
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </section>

      <Link
        href="/products"
        onClick={onNavigate}
        className="inline-flex rounded-md border border-foreground/20 px-4 py-2 text-sm font-medium transition-colors hover:bg-muted"
      >
        {t("clearFilters")}
      </Link>
    </div>
  );

  return (
    <>
      <button
        type="button"
        className="inline-flex items-center gap-2 rounded-full border border-foreground/20 px-3 py-2 text-xs font-medium sm:px-4 sm:text-sm lg:hidden"
        onClick={() => setIsOpen(true)}
        aria-controls="products-filter-drawer"
        aria-expanded={isOpen}
      >
        <SlidersHorizontal className="h-4 w-4" />
        {t("filters")}
      </button>

      <aside className="sticky top-24 hidden h-fit rounded-2xl border border-foreground/10 bg-card/90 p-4 shadow-sm lg:block">
        <SidebarContent />
      </aside>

      <div
        className={cn(
          "fixed inset-0 z-50 bg-black/45 transition-opacity lg:hidden",
          isOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0",
        )}
        onClick={() => setIsOpen(false)}
        aria-hidden={!isOpen}
      >
        <aside
          id="products-filter-drawer"
          className={cn(
            "ml-auto h-full w-full max-w-sm overflow-y-auto bg-background p-4 shadow-2xl transition-transform",
            isOpen ? "translate-x-0" : "translate-x-full",
          )}
          role="dialog"
          aria-modal="true"
          aria-label={t("filters")}
          onClick={(event) => event.stopPropagation()}
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold">{t("filters")}</h2>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-full border border-foreground/20 p-2"
              aria-label={t("closeFilters")}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <SidebarContent onNavigate={() => setIsOpen(false)} />
        </aside>
      </div>
    </>
  );
}
