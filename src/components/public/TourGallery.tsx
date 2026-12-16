"use client";

import { useState } from "react";
import Image from "next/image";
import type { Locale, TourImageRecord } from "@/types/database";

interface TourGalleryProps {
  images: TourImageRecord[];
  title: string;
  locale: Locale;
}

export function TourGallery({ images, title, locale }: TourGalleryProps) {
  const sorted = [...images].sort(
    (a, b) => Number(b.is_main) - Number(a.is_main) || a.sort_order - b.sort_order
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const current = sorted[activeIndex] ?? sorted[0];

  if (!current) {
    return (
      <div className="aspect-[16/9] w-full rounded-2xl bg-[#E9EAEC] flex items-center justify-center text-sm text-[#222831]/45">
        {title}
      </div>
    );
  }

  const getAlt = (img: TourImageRecord) =>
    (locale === "uz" ? img.alt_uz : locale === "en" ? img.alt_en : img.alt_ru) ?? title;

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-2xl bg-[#E9EAEC] shadow-sm">
        <Image
          src={current.url}
          alt={getAlt(current)}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 66vw"
          className="object-cover"
        />
      </div>
      {sorted.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
          {sorted.map((img, idx) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative aspect-[4/3] overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                idx === activeIndex
                  ? "border-[#C6A66B] ring-2 ring-[#C6A66B]/30"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
            >
              <Image
                src={img.url}
                alt={getAlt(img)}
                fill
                sizes="160px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
