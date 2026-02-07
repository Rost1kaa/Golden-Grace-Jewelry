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
    <section className="rounded-[2rem] border border-foreground/10 bg-card/85 p-6 shadow-sm sm:p-8 lg:p-10">
      <div className="grid items-center gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="relative overflow-hidden rounded-2xl shadow-[0_18px_50px_rgba(0,0,0,0.25)]">
          <Image
            src="/packaging.jpg"
            alt={imageAlt}
            width={1800}
            height={2700}
            className="h-auto w-full object-cover"
          />
        </div>

        <div className="space-y-5">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-foreground/60">Golden Grace</p>
          <h2 className="text-3xl font-semibold leading-tight sm:text-4xl">{headline}</h2>
          <p className="leading-7 text-foreground/75">{subheadline}</p>

          <ul className="space-y-3">
            {bulletPoints.map((point) => (
              <li key={point} className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 text-primary" aria-hidden="true" />
                <span className="text-foreground/85">{point}</span>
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