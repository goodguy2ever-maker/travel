import Link from "next/link";
import Image from "next/image";
import { ChevronRight, Star, Users } from "lucide-react";
import { pickTranslation } from "@/lib/i18n/config";
import { formatMoney } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale, TourRecord } from "@/types/database";

interface TourCardProps {
  tour: TourRecord;
  locale: Locale;
  dict: Dictionary;
  variant?: "grid" | "horizontal";
}

export function TourCard({
  tour,
  locale,
  dict,
  variant = "grid",
}: TourCardProps) {
  const tr = pickTranslation(tour.tour_translations, locale);
  const destTr = pickTranslation(tour.destination?.destination_translations, locale);
  const catTr = pickTranslation(tour.category?.category_translations, locale);
  const mainImage =
    tour.tour_images?.find((img) => img.is_main) ?? tour.tour_images?.[0];
  const alt =
    (locale === "uz"
      ? mainImage?.alt_uz
      : locale === "en"
        ? mainImage?.alt_en
        : mainImage?.alt_ru) ??
    tr?.title ??
    "Tour photo";

  const minG = tour.min_group_size ?? 2;
  const maxG = tour.max_group_size ?? 12;
  const groupLabel =
    locale === "uz"
      ? `${minG}–${maxG} mehmon`
      : locale === "en"
        ? `${minG}–${maxG} guests`
        : `${minG}–${maxG} гостей`;

  const fromLabel = locale === "uz" ? "dan" : locale === "en" ? "from" : "от";
  const priceOnRequestLabel =
    locale === "uz"
      ? "So'rov bo'yicha"
      : locale === "en"
        ? "Price on request"
        : "По запросу";
  const isPriceOnRequest = tour.base_price <= 0;

  if (variant === "horizontal") {
    return (
      <article className="group grid grid-cols-1 overflow-hidden rounded border border-[#E7E1D8] bg-white shadow-sm transition-shadow hover:shadow-md md:grid-cols-12">
        <Link
          href={`/${locale}/tours/${tour.slug}`}
          className="relative aspect-[16/10] md:aspect-auto md:col-span-5 overflow-hidden bg-[#F5F1EB]"
        >
          {mainImage?.url ? (
            <Image
              src={mainImage.url}
              alt={alt}
              fill
              sizes="(max-width: 768px) 100vw, 35vw"
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-xs text-[#666666]">
              No image
            </div>
          )}
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {(tour.is_featured || tour.is_special_offer) && (
              <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#222222] shadow-sm">
                <Star className="h-3 w-3 fill-[#F5A623] text-[#F5A623]" />
                {tour.is_special_offer ? dict.tour.specialOfferBadge : "Bestseller"}
              </span>
            )}
          </div>
        </Link>

        <div className="flex flex-col justify-between p-5 md:col-span-7">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-wider text-[#666666]">
              <span>
                {tour.days} {dict.tour.daysShort} • {catTr?.name ?? tour.travel_type}
              </span>
              <span className="inline-flex items-center gap-0.5 text-[#F5A623]">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3 w-3 fill-current" />
                ))}
              </span>
            </div>

            <Link href={`/${locale}/tours/${tour.slug}`} className="mt-1.5 block">
              <p className="font-display text-xl font-bold uppercase tracking-tight text-[#D94436]">
                {destTr?.name ?? tr?.city ?? ""}
              </p>
              <h3 className="text-base font-bold text-[#222222] group-hover:text-[#D94436] transition-colors">
                {tr?.title ?? tour.slug}
              </h3>
            </Link>

            {tr?.short_description && (
              <p className="mt-2 text-sm leading-relaxed text-[#555555] line-clamp-2">
                {tr.short_description}
              </p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-3 border-t border-[#EFEAE2] pt-3.5">
            <div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D94436]">
                <Users className="h-3.5 w-3.5" />
                {groupLabel}
              </span>
              <div className="mt-0.5 flex items-baseline gap-2">
                {isPriceOnRequest ? (
                  <span className="text-base font-extrabold text-[#2D7A4F]">
                    {priceOnRequestLabel}
                  </span>
                ) : (
                  <>
                    <span className="text-xs text-[#666666]">{fromLabel}</span>
                    <span className="text-lg font-extrabold text-[#222222]">
                      {formatMoney(tour.base_price, tour.currency, locale)}
                    </span>
                    {tour.old_price && tour.old_price > tour.base_price && (
                      <span className="text-xs text-[#888888] line-through">
                        {formatMoney(tour.old_price, tour.currency, locale)}
                      </span>
                    )}
                  </>
                )}
              </div>
            </div>

            <Link
              href={`/${locale}/tours/${tour.slug}`}
              className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#222222] group-hover:text-[#D94436]"
            >
              <span>{dict.tour.viewDetails}</span>
              <span className="flex h-8 w-8 items-center justify-center rounded-sm bg-[#D94436] text-white transition-colors group-hover:bg-[#bf372a]">
                <ChevronRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex flex-col overflow-hidden rounded border border-[#E7E1D8] bg-white shadow-sm transition-all duration-200 hover:shadow-md">
      <Link
        href={`/${locale}/tours/${tour.slug}`}
        className="relative aspect-[4/3] overflow-hidden bg-[#F5F1EB]"
      >
        {mainImage?.url ? (
          <Image
            src={mainImage.url}
            alt={alt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[#666666]">
            No image
          </div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {tour.is_special_offer && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#D94436] px-2.5 py-0.5 text-[11px] font-bold text-white shadow">
              {dict.tour.specialOfferBadge}
            </span>
          )}
          {tour.is_featured && !tour.is_special_offer && (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#222222] shadow">
              <Star className="h-3 w-3 fill-[#F5A623] text-[#F5A623]" />
              Bestseller
            </span>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-[#666666]">
          <span>
            {tour.days} {dict.tour.daysShort} / {tour.nights} {dict.tour.nightsShort}
          </span>
          <span className="inline-flex items-center gap-1 text-[#D94436]">
            <Users className="h-3 w-3" />
            {groupLabel}
          </span>
        </div>

        <Link href={`/${locale}/tours/${tour.slug}`} className="mt-2 block">
          <p className="font-display text-lg font-bold uppercase tracking-tight text-[#D94436]">
            {destTr?.name ?? ""}
            {tr?.city ? ` • ${tr.city}` : ""}
          </p>
          <h3 className="mt-0.5 text-base font-bold leading-snug text-[#222222] group-hover:text-[#D94436] transition-colors line-clamp-2">
            {tr?.title ?? tour.slug}
          </h3>
        </Link>

        {tr?.short_description && (
          <p className="mt-2 text-sm leading-relaxed text-[#555555] line-clamp-2">
            {tr.short_description}
          </p>
        )}

        <div className="mt-auto pt-4">
          <div className="flex items-center justify-between border-t border-[#EFEAE2] pt-3.5">
            <div>
              <div className="flex items-baseline gap-1.5">
                {isPriceOnRequest ? (
                  <span className="text-base font-extrabold text-[#2D7A4F]">
                    {priceOnRequestLabel}
                  </span>
                ) : (
                  <>
                    <span className="text-xs text-[#666666]">{fromLabel}</span>
                    <span className="text-lg font-extrabold text-[#222222]">
                      {formatMoney(tour.base_price, tour.currency, locale)}
                    </span>
                    {tour.old_price && tour.old_price > tour.base_price && (
                      <span className="text-xs text-[#888888] line-through">
                        {formatMoney(tour.old_price, tour.currency, locale)}
                      </span>
                    )}
                  </>
                )}
              </div>
              <p className="text-[11px] text-[#666666]">
                {tour.price_type === "per_package" ? dict.tour.perPackage : dict.tour.perPerson}
              </p>
            </div>

            <Link
              href={`/${locale}/tours/${tour.slug}`}
              className="inline-flex h-9 items-center gap-1 rounded bg-[#D94436] px-3.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-[#bf372a]"
            >
              {dict.tour.viewDetails}
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
