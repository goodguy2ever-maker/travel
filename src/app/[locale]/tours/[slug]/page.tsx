import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BedDouble,
  Calendar,
  Check,
  ChevronRight,
  Globe,
  Hotel,
  MapPin,
  Sparkles,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pickTranslation } from "@/lib/i18n/config";
import { getSimilarTours, getTourBySlug } from "@/lib/data/public-queries";
import { formatMoney, getSiteUrl } from "@/lib/utils";
import { TourGallery } from "@/components/public/TourGallery";
import { TourRequestForm } from "@/components/public/TourRequestForm";
import { TourCard } from "@/components/public/TourCard";
import { Badge } from "@/components/ui/primitives";
import type { Locale } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const tour = await getTourBySlug(slug);
  if (!tour) return {};

  const tr = pickTranslation(tour.tour_translations, locale);
  const siteUrl = getSiteUrl();
  const mainImage = tour.tour_images?.find((i) => i.is_main) ?? tour.tour_images?.[0];

  return {
    title: tr?.seo_title ?? tr?.title ?? tour.slug,
    description: tr?.seo_description ?? tr?.short_description ?? undefined,
    alternates: {
      canonical: `${siteUrl}/${locale}/tours/${tour.slug}`,
      languages: {
        ru: `${siteUrl}/ru/tours/${tour.slug}`,
        uz: `${siteUrl}/uz/tours/${tour.slug}`,
        en: `${siteUrl}/en/tours/${tour.slug}`,
      },
    },
    openGraph: {
      title: tr?.seo_title ?? tr?.title ?? tour.slug,
      description: tr?.seo_description ?? tr?.short_description ?? undefined,
      images: mainImage?.url ? [{ url: mainImage.url }] : undefined,
    },
  };
}

export default async function TourDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);

  const tour = await getTourBySlug(slug);
  if (!tour) {
    notFound();
  }

  const similarTours = await getSimilarTours(tour, locale);
  const tr = pickTranslation(tour.tour_translations, locale);
  const destTr = pickTranslation(tour.destination?.destination_translations, locale);
  const catTr = pickTranslation(tour.category?.category_translations, locale);
  const mainImage = tour.tour_images?.find((i) => i.is_main) ?? tour.tour_images?.[0];
  const siteUrl = getSiteUrl();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: tr?.title ?? tour.slug,
    description: tr?.short_description ?? tr?.full_description ?? "",
    image: mainImage?.url,
    touristType: tour.travel_type,
    itinerary: (tr?.itinerary ?? []).map((item) => ({
      "@type": "ListItem",
      position: item.day,
      name: item.title,
      description: item.description,
    })),
    offers: {
      "@type": "Offer",
      url: `${siteUrl}/${locale}/tours/${tour.slug}`,
      price: tour.base_price,
      priceCurrency: tour.currency,
      availability: "https://schema.org/InStock",
    },
  };

  return (
    <div className="py-10 sm:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Breadcrumbs */}
        <nav className="flex flex-wrap items-center gap-2 text-xs text-[#222831]/65">
          <Link href={`/${locale}`} className="hover:text-[#101D2C]">
            {dict.nav.home}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href={`/${locale}/tours`} className="hover:text-[#101D2C]">
            {dict.nav.tours}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-[#101D2C]">{tr?.title ?? tour.slug}</span>
        </nav>

        {/* Header & Badges */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {catTr?.name && <Badge variant="navy">{catTr.name}</Badge>}
            {tour.is_special_offer && (
              <Badge variant="gold">
                <Sparkles className="mr-1 h-3 w-3" />
                {dict.tour.specialOfferBadge}
              </Badge>
            )}
          </div>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#101D2C] leading-tight">
            {tr?.title ?? tour.slug}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-sm text-[#222831]/75">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-[#C6A66B]" />
              {destTr?.name}
              {tr?.city ? `, ${tr.city}` : ""}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-[#C6A66B]" />
              {tour.days} {dict.tour.daysShort} / {tour.nights} {dict.tour.nightsShort}
            </span>
          </div>
        </div>

        {/* Main 2-column content */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
          {/* Left column: Gallery + Details */}
          <div className="lg:col-span-8 space-y-10">
            {/* 1. Gallery */}
            <TourGallery
              images={tour.tour_images ?? []}
              title={tr?.title ?? tour.slug}
              locale={locale}
            />

            {/* 3. Brief info grid */}
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 rounded-2xl border border-[#101D2C]/10 bg-white p-6">
              <div>
                <p className="text-xs text-[#222831]/55 flex items-center gap-1.5">
                  <Globe className="h-3.5 w-3.5 text-[#C6A66B]" />
                  {dict.tour.country}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#101D2C]">{destTr?.name ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-[#222831]/55 flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#C6A66B]" />
                  {dict.tour.city}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#101D2C]">{tr?.city ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-[#222831]/55 flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#C6A66B]" />
                  {dict.tour.duration}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#101D2C]">
                  {tour.days} {dict.tour.daysShort} / {tour.nights} {dict.tour.nightsShort}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#222831]/55">{dict.tour.dates}</p>
                <p className="mt-1 text-sm font-semibold text-[#101D2C]">
                  {tour.start_date && tour.end_date
                    ? `${tour.start_date} — ${tour.end_date}`
                    : dict.tour.flexibleDates}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#222831]/55">{dict.tour.travelType}</p>
                <p className="mt-1 text-sm font-semibold text-[#101D2C] capitalize">
                  {catTr?.name ?? tour.travel_type}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#222831]/55 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 text-[#C6A66B]" />
                  {dict.tour.availableSeats}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#101D2C]">
                  {tour.available_seats ?? "—"}
                </p>
              </div>
            </div>

            {/* 5. Detailed description */}
            <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 sm:p-8 space-y-3">
              <h2 className="font-display text-2xl font-semibold text-[#101D2C]">
                {dict.tour.descriptionTitle}
              </h2>
              <p className="text-base leading-relaxed text-[#222831]/80 whitespace-pre-line">
                {tr?.full_description ?? tr?.short_description ?? ""}
              </p>
            </section>

            {/* 6. Hotel Information */}
            {tour.hotel_name && (
              <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 sm:p-8 space-y-5">
                <h2 className="font-display text-2xl font-semibold text-[#101D2C]">
                  {dict.tour.hotelTitle}
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div className="flex items-start gap-3 rounded-xl bg-[#F8F7F3] p-4">
                    <Hotel className="mt-0.5 h-5 w-5 text-[#C6A66B]" />
                    <div>
                      <p className="text-xs text-[#222831]/55">{dict.tour.hotelName}</p>
                      <p className="font-semibold text-[#101D2C]">{tour.hotel_name}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl bg-[#F8F7F3] p-4">
                    <Sparkles className="mt-0.5 h-5 w-5 text-[#C6A66B]" />
                    <div>
                      <p className="text-xs text-[#222831]/55">{dict.tour.hotelCategory}</p>
                      <p className="font-semibold text-[#101D2C]">{tour.hotel_category ?? "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl bg-[#F8F7F3] p-4">
                    <BedDouble className="mt-0.5 h-5 w-5 text-[#C6A66B]" />
                    <div>
                      <p className="text-xs text-[#222831]/55">{dict.tour.roomType}</p>
                      <p className="font-semibold text-[#101D2C]">{tour.room_type ?? "—"}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 rounded-xl bg-[#F8F7F3] p-4">
                    <Utensils className="mt-0.5 h-5 w-5 text-[#C6A66B]" />
                    <div>
                      <p className="text-xs text-[#222831]/55">{dict.tour.mealPlan}</p>
                      <p className="font-semibold text-[#101D2C]">{tour.meal_plan ?? "—"}</p>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* 7. Itinerary */}
            {tr?.itinerary && tr.itinerary.length > 0 && (
              <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 sm:p-8 space-y-6">
                <h2 className="font-display text-2xl font-semibold text-[#101D2C]">
                  {dict.tour.itineraryTitle}
                </h2>
                <div className="space-y-5 border-l-2 border-[#C6A66B]/40 pl-6">
                  {tr.itinerary.map((step) => (
                    <div key={step.day} className="relative">
                      <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-[#C6A66B] ring-4 ring-white" />
                      <p className="text-xs font-bold uppercase tracking-wider text-[#9c7d44]">
                        {dict.tour.dayLabel} {step.day}
                      </p>
                      <h3 className="mt-1 text-base font-semibold text-[#101D2C]">{step.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#222831]/75">
                        {step.description}
                      </p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 8 & 9. Included / Excluded */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4">
                <h3 className="font-display text-xl font-semibold text-[#101D2C]">
                  {dict.tour.includedTitle}
                </h3>
                <ul className="space-y-2.5">
                  {(tr?.included_items ?? []).map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#222831]/80">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4">
                <h3 className="font-display text-xl font-semibold text-[#101D2C]">
                  {dict.tour.excludedTitle}
                </h3>
                <ul className="space-y-2.5">
                  {(tr?.excluded_items ?? []).map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#222831]/75">
                      <X className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {/* 10. Additional Conditions */}
            {tr?.additional_conditions && (
              <section className="rounded-2xl border border-[#C6A66B]/30 bg-[#C6A66B]/8 p-6 space-y-2">
                <h3 className="font-display text-lg font-semibold text-[#101D2C]">
                  {dict.tour.conditionsTitle}
                </h3>
                <p className="text-sm leading-relaxed text-[#222831]/80">
                  {tr.additional_conditions}
                </p>
              </section>
            )}
          </div>

          {/* Right column: Price + 11. Booking Request Form */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6">
            <div className="rounded-2xl border border-[#101D2C]/15 bg-white p-6 shadow-lg space-y-5">
              <div className="border-b border-[#101D2C]/10 pb-5">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-display text-3xl font-bold text-[#101D2C]">
                    {formatMoney(tour.base_price, tour.currency, locale)}
                  </span>
                  {tour.old_price && tour.old_price > tour.base_price && (
                    <span className="text-sm text-[#222831]/45 line-through">
                      {formatMoney(tour.old_price, tour.currency, locale)}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-[#222831]/65">
                  {tour.price_type === "per_package"
                    ? dict.tour.perPackage
                    : dict.tour.perPerson}
                </p>
              </div>

              <div>
                <h2 className="font-display text-xl font-semibold text-[#101D2C]">
                  {dict.tour.requestCardTitle}
                </h2>
              </div>

              <TourRequestForm
                tourId={tour.id}
                tourTitle={tr?.title ?? tour.slug}
                locale={locale}
                dict={dict}
              />
            </div>
          </aside>
        </div>

        {/* 12. Similar Tour Packages */}
        {similarTours.length > 0 && (
          <section className="pt-8 border-t border-[#101D2C]/10 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#101D2C]">
              {dict.tour.similarTitle}
            </h2>
            <div className="grid grid-cols-1 gap-7 md:grid-cols-3">
              {similarTours.map((sim) => (
                <TourCard key={sim.id} tour={sim} locale={locale} dict={dict} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
