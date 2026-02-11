import Link from "next/link";
import { getTranslations } from "next-intl/server";

import { FAQAccordion } from "@/components/faq-accordion";
import { ShippingTimeline } from "@/components/shipping-timeline";
import { createMetadata } from "@/lib/seo";

export async function generateMetadata() {
  const t = await getTranslations("aboutPage");
  return createMetadata({
    title: t("metaTitle"),
    description: t("heroDescription"),
    path: "/about",
  });
}

export default async function AboutPage() {
  const t = await getTranslations("aboutPage");
  const faqItems = [
    {
      question: t("faqItem1Question"),
      answer: t("faqItem1Answer"),
    },
    {
      question: t("faqItem2Question"),
      answer: t("faqItem2Answer"),
    },
    {
      question: t("faqItem3Question"),
      answer: t("faqItem3Answer"),
    },
    {
      question: t("faqItem4Question"),
      answer: t("faqItem4Answer"),
    },
  ];

  const shippingSteps = [
    { title: t("shippingStep1Title"), description: t("shippingStep1Description") },
    { title: t("shippingStep2Title"), description: t("shippingStep2Description") },
    { title: t("shippingStep3Title"), description: t("shippingStep3Description") },
    { title: t("shippingStep4Title"), description: t("shippingStep4Description") },
  ];

  const values = [
    {
      title: t("value1Title"),
      description: t("value1Description"),
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M12 3 4 7v6c0 5.2 3.4 8.6 8 10 4.6-1.4 8-4.8 8-10V7l-8-4Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      ),
    },
    {
      title: t("value2Title"),
      description: t("value2Description"),
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M12 3v18" />
          <path d="M3 12h18" />
          <path d="m6 6 12 12" />
          <path d="m18 6-12 12" />
        </svg>
      ),
    },
    {
      title: t("value3Title"),
      description: t("value3Description"),
      icon: (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.8}>
          <path d="M4 10a8 8 0 0 1 16 0c0 5-4 8-8 10-4-2-8-5-8-10Z" />
          <path d="M9 10a3 3 0 1 1 6 0" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-6 sm:space-y-8">
      <header className="rounded-2xl border bg-card p-4 sm:p-8">
        <p className="text-sm font-medium uppercase tracking-widest text-primary">{t("heroEyebrow")}</p>
        <h1 className="mt-2 text-2xl font-semibold sm:text-4xl">{t("heroTitle")}</h1>
        <p className="mt-3 max-w-3xl text-sm text-foreground/75 sm:mt-4 sm:text-base">{t("heroDescription")}</p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold sm:text-2xl">{t("aboutMeTitle")}</h2>
        <p className="max-w-3xl text-sm text-foreground/75 sm:text-base">{t("aboutMeStory")}</p>
        <div className="grid gap-4 md:grid-cols-3">
          {values.map((value) => (
            <article key={value.title} className="rounded-xl border bg-card p-3.5 sm:p-4">
              <div className="mb-3 inline-flex rounded-lg bg-primary/15 p-2 text-primary">{value.icon}</div>
              <h3 className="font-medium">{value.title}</h3>
              <p className="mt-2 text-sm text-foreground/75">{value.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-5 rounded-2xl border bg-card p-4 sm:gap-6 sm:p-6 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <h2 className="text-xl font-semibold sm:text-2xl">{t("shippingReturnsTitle")}</h2>
          <p className="mt-2 text-sm text-foreground/75">{t("shippingReturnsIntro")}</p>
          <div className="mt-5">
            <ShippingTimeline steps={shippingSteps} />
          </div>
        </div>
        <aside className="h-fit rounded-xl border bg-background p-4">
          <h3 className="font-medium">{t("returnsPolicyTitle")}</h3>
          <p className="mt-2 text-sm text-foreground/75">{t("returnsPolicyBody")}</p>
        </aside>
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold sm:text-2xl">{t("faqTitle")}</h2>
        <FAQAccordion items={faqItems} />
      </section>

      <section className="rounded-2xl border bg-card p-4 text-center sm:p-6">
        <h2 className="text-xl font-semibold sm:text-2xl">{t("ctaTitle")}</h2>
        <p className="mt-2 text-sm text-foreground/75">{t("ctaBody")}</p>
        <Link href="/contact" className="mt-4 inline-flex rounded-md bg-primary px-5 py-2 text-primary-foreground">
          {t("ctaButton")}
        </Link>
      </section>
    </div>
  );
}
