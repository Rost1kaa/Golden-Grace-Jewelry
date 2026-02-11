"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

type Props = {
  images: string[];
  alt: string;
};

export function ProductGallery({ images, alt }: Props) {
  const t = useTranslations("common");
  const [selected, setSelected] = useState(images[0] ?? null);

  if (!images.length || !selected) {
    return (
      <div className="flex aspect-square items-center justify-center rounded-xl border bg-muted text-sm text-foreground/70">
        {t("noImage")}
      </div>
    );
  }

  return (
    <div className="space-y-2.5 sm:space-y-3">
      <div className="relative aspect-square overflow-hidden rounded-xl border bg-card">
        <Image
          src={selected}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 42vw, (min-width: 640px) 80vw, 100vw"
          className="object-cover"
        />
      </div>
      {images.length > 1 ? (
        <div className="grid grid-cols-4 gap-1.5 sm:gap-2">
          {images.map((image) => (
            <button
              key={image}
              type="button"
              className={`relative aspect-square overflow-hidden rounded-md border ${
                selected === image ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => setSelected(image)}
            >
              <Image
                src={image}
                alt={alt}
                fill
                sizes="(min-width: 1024px) 10vw, 24vw"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
