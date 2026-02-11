import { CheckCircle2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  headline: string;
  subheadline: string;
  bulletPoints: [string, string, string];
  ctaLabel: string;
  imageAlt: string;
};

export function BrandExperienceSection({
  headline,
  subheadline,
  bulletPoints,
  ctaLabel,
  imageAlt,
}: Props) {
  return (
    <section className="rounded-3xl border border-foreground/10 bg-card/85 p-4 shadow-sm sm:p-8 lg:p-10">
      <div className="grid items-center gap-5 sm:gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative overflow-hidden rounded-2xl shadow-[0_18px_50px_rgba(0,0,0,0.25)]">
          <Image
            src="/packaging.jpg"
            alt={imageAlt}
            width={1800}
            height={2700}
            sizes="(min-width: 1024px) 42vw, 100vw"
            className="h-auto w-full object-cover"
          />
        </div>

        <div className="space-y-4 sm:space-y-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-foreground/60 sm:text-xs sm:tracking-[0.22em]">
            Golden Grace
          </p>
          <h2 className="text-2xl font-semibold leading-tight sm:text-4xl">{headline}</h2>
          <p className="text-sm leading-6 text-foreground/75 sm:text-base sm:leading-7">{subheadline}</p>

          <ul className="space-y-2.5 sm:space-y-3">
            {bulletPoints.map((point) => (
              <li key={point} className="flex items-start gap-2.5 sm:gap-3">
                <CheckCircle2 className="mt-0.5 h-4 w-4 text-primary sm:h-5 sm:w-5" aria-hidden="true" />
                <span className="text-sm text-foreground/85 sm:text-base">{point}</span>
              </li>
            ))}
          </ul>

          <Link
            href="/products"
            className="inline-flex rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground"
          >
            {ctaLabel}
          </Link>
        </div>
      </div>
    </section>
  );
}
