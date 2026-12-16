import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, MapPin, Sparkles } from "lucide-react";
import { pickTranslation } from "@/lib/i18n/config";
import { formatMoney } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale, TourRecord } from "@/types/database";
import { Badge } from "@/components/ui/primitives";

interface TourCardProps {
  tour: TourRecord;
  locale: Locale;
  dict: Dictionary;
}

export function TourCard({ tour, locale, dict }: TourCardProps) {
  const tr = pickTranslation(tour.tour_translations, locale);
  const destTr = pickTranslation(tour.destination?.destination_translations, locale);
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

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-[#101D2C]/10 bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-xl">
      <Link href={`/${locale}/tours/${tour.slug}`} className="relative aspect-[4/3] overflow-hidden bg-[#E9EAEC]">
        {mainImage?.url ? (
          <Image
            src={mainImage.url}
            alt={alt}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-[#222831]/40">
            No image
          </div>
        )}
        <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-2">
          {tour.is_special_offer && (
            <Badge variant="gold" className="bg-[#C6A66B] text-[#101D2C] font-semibold border-none shadow">
              <Sparkles className="mr-1 h-3 w-3" />
              {dict.tour.specialOfferBadge}
            </Badge>
          )}
          {tour.is_featured && !tour.is_special_offer && (
            <Badge variant="navy" className="shadow">
              {dict.tour.featuredBadge}
            </Badge>
          )}
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 text-xs font-medium text-[#222831]/65">
          <MapPin className="h-3.5 w-3.5 text-[#C6A66B]" />
          <span>
            {destTr?.name ?? ""}
            {tr?.city ? ` • ${tr.city}` : ""}
          </span>
        </div>

        <Link href={`/${locale}/tours/${tour.slug}`} className="mt-2">
          <h3 className="font-display text-xl font-semibold leading-snug text-[#101D2C] group-hover:text-[#9c7d44] transition-colors line-clamp-2">
            {tr?.title ?? tour.slug}
          </h3>
        </Link>

        {tr?.short_description && (
          <p className="mt-2.5 text-sm leading-relaxed text-[#222831]/70 line-clamp-2">
            {tr.short_description}
          </p>
        )}

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-[#101D2C]/8 pt-4">
            <div>
              <div className="flex items-center gap-1.5 text-xs text-[#222831]/60">
                <Calendar className="h-3.5 w-3.5 text-[#C6A66B]" />
                <span>
                  {tour.days} {dict.tour.daysShort} / {tour.nights} {dict.tour.nightsShort}
                </span>
              </div>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="text-lg font-bold text-[#101D2C]">
                  {formatMoney(tour.base_price, tour.currency, locale)}
                </span>
                {tour.old_price && tour.old_price > tour.base_price && (
                  <span className="text-xs text-[#222831]/45 line-through">
                    {formatMoney(tour.old_price, tour.currency, locale)}
                  </span>
                )}
                <span className="text-[11px] text-[#222831]/55">
                  {tour.price_type === "per_package" ? dict.tour.perPackage : dict.tour.perPerson}
                </span>
              </div>
            </div>

            <Link
              href={`/${locale}/tours/${tour.slug}`}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#101D2C] px-4 text-xs font-semibold text-[#F8F7F3] transition-colors hover:bg-[#C6A66B] hover:text-[#101D2C]"
            >
              {dict.tour.viewDetails}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}
