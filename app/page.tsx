import {
  Gem,
  Gift,
  Headset,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Star,
  Truck,
  type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { getLocale, getTranslations } from "next-intl/server";

import { BrandExperienceSection } from "@/components/home/BrandExperienceSection";
import { ProductCard } from "@/components/product-card";
import { type AppLocale } from "@/lib/i18n/locales";
import { createMetadata } from "@/lib/seo";
import { getCategories, getFeaturedProducts } from "@/lib/storefront";

export async function generateMetadata() {
  const t = await getTranslations("home");
  return createMetadata({
    title: t("title"),
    description: t("subtitle"),
    path: "/",
  });
}

const categoryIcons: LucideIcon[] = [Gem, Sparkles, Star, Gift];

export default async function HomePage() {
  const locale = (await getLocale()) as AppLocale;
  const [tHome, tCommon, tProducts, featuredProducts, categories] = await Promise.all([
    getTranslations("home"),
    getTranslations("common"),
    getTranslations("products"),
    getFeaturedProducts(locale, 8),
    getCategories(locale),
  ]);

  const productCardLabels = {
    noImage: tCommon("noImage"),
    viewProduct: tProducts("viewProduct"),
  };

  const spotlightProducts = featuredProducts.slice(0, 8);
  const promoTiles = [
    {
      key: "newArrivals",
      href: "/products?highlight=new",
      image: featuredProducts[0]?.image ?? "/hero.jpg",
    },
    {
      key: "bestSellers",
      href: "/products?highlight=best",
      image: featuredProducts[1]?.image ?? "/hero.jpg",
    },
    {
      key: "giftIdeas",
      href: "/products?highlight=sale",
      image: featuredProducts[2]?.image ?? "/hero.jpg",
    },
  ] as const;

  const bannerImage = featuredProducts[3]?.image ?? featuredProducts[0]?.image ?? "/hero.jpg";

  const benefits = [
    { key: "freeShipping", icon: Truck },
    { key: "easyReturns", icon: RotateCcw },
    { key: "securePayment", icon: ShieldCheck },
    { key: "support", icon: Headset },
  ] as const;

  return (
    <div className="space-y-8 sm:space-y-12 lg:space-y-16">
      <section className="relative min-h-[360px] overflow-hidden rounded-3xl sm:min-h-[520px]">
        <Image
          src="/hero.jpg"
          alt={tHome("heroImageAlt")}
          fill
          sizes="100vw"
          priority
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent" />
        <div className="relative flex h-full min-h-[360px] max-w-2xl flex-col justify-end gap-3 p-4 text-white sm:min-h-[520px] sm:gap-4 sm:p-12">
          <p className="inline-flex w-fit rounded-full border border-white/30 bg-white/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] sm:px-4 sm:text-xs sm:tracking-[0.28em]">
            Golden Grace
          </p>
          <h1 className="text-3xl font-semibold leading-tight sm:text-6xl">{tHome("title")}</h1>
          <p className="max-w-xl text-sm text-white/85 sm:text-base">{tHome("subtitle")}</p>
          <div className="flex flex-wrap gap-2.5 pt-1 sm:gap-3 sm:pt-2">
            <Link
              href="/products"
              className="rounded-full bg-primary px-5 py-2.5 text-xs font-medium text-primary-foreground sm:px-6 sm:py-3 sm:text-sm"
            >
              {tHome("shopNow")}
            </Link>
            <Link
              href="#shop-by-categories"
              className="rounded-full border border-white/60 bg-black/20 px-5 py-2.5 text-xs font-medium text-white backdrop-blur sm:px-6 sm:py-3 sm:text-sm"
            >
              {tHome("exploreCategories")}
            </Link>
          </div>
        </div>
      </section>

      <section id="shop-by-categories" className="content-auto space-y-4 sm:space-y-5">
        <h2 className="text-xl font-semibold sm:text-3xl">{tHome("shopByCategories")}</h2>
        {categories.length === 0 ? (
          <p className="rounded-2xl border border-foreground/10 bg-card/70 p-5 text-foreground/70 sm:p-6">
            {tHome("categoriesEmpty")}
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((category, index) => {
              const Icon = categoryIcons[index % categoryIcons.length];
              return (
                <Link
                  key={category.id}
                  href={`/products?category=${category.slug}`}
                  className="group flex items-center gap-3 rounded-2xl border border-foreground/10 bg-card/80 p-3.5 shadow-sm transition-colors hover:bg-muted/60 sm:p-4"
                >
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-primary sm:h-10 sm:w-10">
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </span>
                  <span className="text-sm font-medium sm:text-base">{category.name}</span>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      <section className="content-auto space-y-4 sm:space-y-5">
        <h2 className="text-xl font-semibold sm:text-3xl">{tHome("discoverMore")}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          {promoTiles.map((tile) => (
            <article key={tile.key} className="group relative min-h-[230px] overflow-hidden rounded-2xl sm:min-h-[280px]">
              <Image
                src={tile.image}
                alt={tHome(`${tile.key}ImageAlt`)}
                fill
                sizes="(min-width: 768px) 33vw, 100vw"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 space-y-2.5 p-4 text-white sm:space-y-3 sm:p-5">
                <h3 className="text-lg font-semibold sm:text-xl">{tHome(`${tile.key}Title`)}</h3>
                <Link
                  href={tile.href}
                  className="inline-flex rounded-full border border-white/50 px-3.5 py-2 text-xs font-medium backdrop-blur-sm sm:px-4 sm:text-sm"
                >
                  {tHome(`${tile.key}Cta`)}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="content-auto space-y-3.5 sm:space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h2 className="text-xl font-semibold sm:text-3xl">{tHome("featuredTrending")}</h2>
          <Link href="/products" className="text-sm font-medium text-primary hover:text-primary/80">
            {tHome("viewAll")}
          </Link>
        </div>
        {spotlightProducts.length === 0 ? (
          <p className="rounded-2xl border border-foreground/10 bg-card/80 p-5 text-foreground/70 sm:p-6">
            {tHome("emptyFeatured")}
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {spotlightProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                locale={locale}
                labels={{
                  ...productCardLabels,
                  viewProductAria: tProducts("viewProductAria", { name: product.name }),
                }}
              />
            ))}
          </div>
        )}
      </section>

      <section className="content-auto overflow-hidden rounded-3xl border border-foreground/10 bg-card/85 shadow-sm">
        <div className="grid gap-0 md:grid-cols-2">
          <div className="relative min-h-[250px] md:min-h-[420px]">
            <Image
              src={bannerImage}
              alt={tHome("bannerImageAlt")}
              fill
              sizes="(min-width: 768px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
          <div className="flex flex-col justify-center gap-3 p-5 sm:gap-4 sm:p-12">
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/60 sm:text-xs sm:tracking-[0.2em]">
              {tHome("bannerEyebrow")}
            </p>
            <h2 className="text-2xl font-semibold leading-tight sm:text-3xl">{tHome("bannerTitle")}</h2>
            <p className="text-sm text-foreground/75 sm:text-base">{tHome("bannerDescription")}</p>
            <Link
              href="/products?highlight=sale"
              className="mt-1 inline-flex w-fit rounded-full bg-primary px-5 py-2.5 text-xs font-medium text-primary-foreground sm:mt-2 sm:px-6 sm:py-3 sm:text-sm"
            >
              {tHome("bannerCta")}
            </Link>
          </div>
        </div>
      </section>

      <section className="content-auto grid gap-2.5 rounded-2xl border border-foreground/10 bg-card/80 p-4 sm:grid-cols-2 sm:gap-3 sm:p-5 lg:grid-cols-4">
        {benefits.map(({ key, icon: Icon }) => (
          <article key={key} className="flex items-start gap-2.5 rounded-xl bg-background/60 p-3 sm:gap-3 sm:p-4">
            <span className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary sm:h-9 sm:w-9">
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <h3 className="text-sm font-medium sm:text-base">{tHome(`benefits.${key}.title`)}</h3>
              <p className="text-xs text-foreground/65 sm:text-sm">{tHome(`benefits.${key}.description`)}</p>
            </div>
          </article>
        ))}
      </section>

      <BrandExperienceSection
        headline={tHome("brandExperience.headline")}
        subheadline={tHome("brandExperience.subheadline")}
        bulletPoints={[
          tHome("brandExperience.bullets.premiumGiftBox"),
          tHome("brandExperience.bullets.elegantBrandedBag"),
          tHome("brandExperience.bullets.specialMoments"),
        ]}
        ctaLabel={tHome("brandExperience.cta")}
        imageAlt={tHome("brandExperience.imageAlt")}
      />

      <section className="content-auto rounded-3xl border border-foreground/10 bg-gradient-to-r from-card via-card to-muted/50 p-5 shadow-sm sm:p-10">
        <div className="mx-auto max-w-2xl space-y-4 text-center">
          <h2 className="text-xl font-semibold sm:text-3xl">{tHome("newsletterTitle")}</h2>
          <p className="text-sm text-foreground/70 sm:text-base">{tHome("newsletterDescription")}</p>
          <form className="mx-auto flex max-w-xl flex-col gap-3 sm:flex-row" action="#">
            <label htmlFor="newsletter-email" className="sr-only">
              {tHome("newsletterPlaceholder")}
            </label>
            <input
              id="newsletter-email"
              type="email"
              placeholder={tHome("newsletterPlaceholder")}
              className="w-full rounded-full border border-foreground/20 bg-background px-4 py-2.5 text-sm sm:px-5 sm:py-3"
            />
            <button
              type="submit"
              className="rounded-full bg-primary px-5 py-2.5 text-xs font-medium text-primary-foreground sm:px-6 sm:py-3 sm:text-sm"
            >
              {tHome("newsletterCta")}
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
