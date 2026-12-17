import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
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
  Star,
  Users,
  Utensils,
  X,
} from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pickTranslation } from "@/lib/i18n/config";
import {
  getSimilarTours,
  getSiteSettings,
  getTourBySlug,
} from "@/lib/data/public-queries";
import { formatMoney, getSiteUrl } from "@/lib/utils";
import { TourGallery } from "@/components/public/TourGallery";
import { TourCard } from "@/components/public/TourCard";
import { TourDetailInteractive } from "@/components/public/TourDetailInteractive";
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

  const [tour, settings] = await Promise.all([
    getTourBySlug(slug),
    getSiteSettings(),
  ]);
  if (!tour) {
    notFound();
  }

  const similarTours = await getSimilarTours(tour, locale);
  const tr = pickTranslation(tour.tour_translations, locale);
  const destTr = pickTranslation(tour.destination?.destination_translations, locale);
  const catTr = pickTranslation(tour.category?.category_translations, locale);
  const mainImage = tour.tour_images?.find((i) => i.is_main) ?? tour.tour_images?.[0];
  const siteUrl = getSiteUrl();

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
  const workHours =
    locale === "uz"
      ? settings.contacts.work_hours_uz
      : locale === "en"
        ? settings.contacts.work_hours_en
        : settings.contacts.work_hours_ru;

  const anchorTabs = [
    { href: "#overview", label: dict.tour.descriptionTitle },
    { href: "#itinerary", label: dict.tour.itineraryTitle },
    ...(tour.tour_departures && tour.tour_departures.length > 0
      ? [
          {
            href: "#dates",
            label:
              locale === "uz"
                ? "Sanalar va narxlar"
                : locale === "en"
                  ? "Dates & Prices"
                  : "Даты и цены",
          },
        ]
      : []),
    { href: "#services", label: dict.tour.includedTitle },
  ];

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

  const leftContent = (
    <>
      {/* 1. Gallery */}
      <TourGallery
        images={tour.tour_images ?? []}
        title={tr?.title ?? tour.slug}
        locale={locale}
      />

      {/* 3. Overview & Brief Info */}
      <section id="overview" className="scroll-mt-32 space-y-6">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 rounded border border-[#E7E1D8] bg-[#FAF8F5] p-5">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#666666] flex items-center gap-1">
              <Globe className="h-3.5 w-3.5 text-[#D94436]" />
              {dict.tour.country}
            </p>
            <p className="mt-1 text-sm font-bold text-[#222222]">{destTr?.name ?? "—"}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#666666] flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-[#D94436]" />
              {dict.tour.city}
            </p>
            <p className="mt-1 text-sm font-bold text-[#222222]">{tr?.city ?? "—"}</p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#666666] flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-[#D94436]" />
              {dict.tour.duration}
            </p>
            <p className="mt-1 text-sm font-bold text-[#222222]">
              {tour.days} {dict.tour.daysShort} / {tour.nights} {dict.tour.nightsShort}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#666666]">{dict.tour.dates}</p>
            <p className="mt-1 text-sm font-bold text-[#222222]">
              {tour.start_date && tour.end_date
                ? `${tour.start_date} — ${tour.end_date}`
                : dict.tour.flexibleDates}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#666666]">
              {dict.tour.travelType}
            </p>
            <p className="mt-1 text-sm font-bold text-[#222222] capitalize">
              {catTr?.name ?? tour.travel_type}
            </p>
          </div>
          <div>
            <p className="text-[11px] uppercase tracking-wider text-[#666666] flex items-center gap-1">
              <Users className="h-3.5 w-3.5 text-[#D94436]" />
              {locale === "uz" ? "Guruh" : locale === "en" ? "Group size" : "Размер группы"}
            </p>
            <p className="mt-1 text-sm font-bold text-[#222222]">{groupLabel}</p>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="font-display text-2xl font-bold text-[#D94436]">
            {dict.tour.descriptionTitle}
          </h2>
          <p className="text-base leading-relaxed text-[#333333] whitespace-pre-line">
            {tr?.full_description ?? tr?.short_description ?? ""}
          </p>
        </div>
      </section>

      {/* 7. SKR-Style Day-by-Day Itinerary with Coral Numerals */}
      {tr?.itinerary && tr.itinerary.length > 0 && (
        <section id="itinerary" className="scroll-mt-32 space-y-5 border-t border-[#E7E1D8] pt-8">
          <h2 className="font-display text-2xl font-bold text-[#D94436]">
            {dict.tour.itineraryTitle}
          </h2>
          <div className="divide-y divide-[#E7E1D8] rounded border border-[#E7E1D8] bg-white">
            {tr.itinerary.map((step) => (
              <div key={step.day} className="flex gap-5 p-5">
                <div className="shrink-0 w-12 text-center">
                  <span className="font-display text-3xl font-bold text-[#D94436] leading-none">
                    {step.day}
                  </span>
                  <span className="mt-0.5 block text-[10px] font-bold uppercase tracking-wider text-[#666666]">
                    {dict.tour.dayLabel}
                  </span>
                </div>
                <div className="space-y-1">
                  <h3 className="text-base font-bold text-[#222222]">{step.title}</h3>
                  <p className="text-sm leading-relaxed text-[#555555]">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 6, 8, 9, 10. Hotel & Services (Included / Excluded) */}
      <section id="services" className="scroll-mt-32 space-y-6 border-t border-[#E7E1D8] pt-8">
        {tour.hotel_name && (
          <div className="rounded border border-[#E7E1D8] bg-[#FAF8F5] p-6 space-y-4">
            <h2 className="font-display text-xl font-bold text-[#D94436]">
              {dict.tour.hotelTitle}
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded bg-white p-3.5 border border-[#E7E1D8]">
                <Hotel className="mt-0.5 h-4 w-4 text-[#D94436]" />
                <div>
                  <p className="text-[11px] uppercase text-[#666666]">{dict.tour.hotelName}</p>
                  <p className="text-sm font-bold text-[#222222]">{tour.hotel_name}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded bg-white p-3.5 border border-[#E7E1D8]">
                <Sparkles className="mt-0.5 h-4 w-4 text-[#D94436]" />
                <div>
                  <p className="text-[11px] uppercase text-[#666666]">{dict.tour.hotelCategory}</p>
                  <p className="text-sm font-bold text-[#222222]">{tour.hotel_category ?? "—"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded bg-white p-3.5 border border-[#E7E1D8]">
                <BedDouble className="mt-0.5 h-4 w-4 text-[#D94436]" />
                <div>
                  <p className="text-[11px] uppercase text-[#666666]">{dict.tour.roomType}</p>
                  <p className="text-sm font-bold text-[#222222]">{tour.room_type ?? "—"}</p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded bg-white p-3.5 border border-[#E7E1D8]">
                <Utensils className="mt-0.5 h-4 w-4 text-[#D94436]" />
                <div>
                  <p className="text-[11px] uppercase text-[#666666]">{dict.tour.mealPlan}</p>
                  <p className="text-sm font-bold text-[#222222]">{tour.meal_plan ?? "—"}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div className="rounded border border-[#E7E1D8] bg-white p-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#2D7A4F]">
              {dict.tour.includedTitle}
            </h3>
            <ul className="space-y-2">
              {(tr?.included_items ?? []).map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-[#333333]">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[#2D7A4F] stroke-[2.5]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded border border-[#E7E1D8] bg-white p-6 space-y-3">
            <h3 className="font-display text-lg font-bold text-[#D94436]">
              {dict.tour.excludedTitle}
            </h3>
            <ul className="space-y-2">
              {(tr?.excluded_items ?? []).map((item) => (
                <li key={item} className="flex items-start gap-2 text-sm text-[#555555]">
                  <X className="mt-0.5 h-4 w-4 shrink-0 text-[#D94436]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {tr?.additional_conditions && (
          <div className="rounded border border-[#E7E1D8] bg-[#F5F1EB] p-5 space-y-1.5">
            <h3 className="font-display text-base font-bold text-[#222222]">
              {dict.tour.conditionsTitle}
            </h3>
            <p className="text-sm text-[#444444]">{tr.additional_conditions}</p>
          </div>
        )}
      </section>
    </>
  );

  const priceBlock = (
    <div className="space-y-1">
      <div className="flex items-baseline gap-2">
        {isPriceOnRequest ? (
          <span className="font-display text-2xl font-bold text-[#2D7A4F]">
            {priceOnRequestLabel}
          </span>
        ) : (
          <>
            <span className="text-xs font-semibold uppercase text-[#666666]">{fromLabel}</span>
            <span className="font-display text-3xl font-bold text-[#222222]">
              {formatMoney(tour.base_price, tour.currency, locale)}
            </span>
            {tour.old_price && tour.old_price > tour.base_price && (
              <span className="text-sm text-[#888888] line-through">
                {formatMoney(tour.old_price, tour.currency, locale)}
              </span>
            )}
          </>
        )}
      </div>
      <p className="text-xs text-[#666666]">
        {tour.price_type === "per_package" ? dict.tour.perPackage : dict.tour.perPerson} •{" "}
        <span className="font-semibold text-[#2D7A4F]">{groupLabel}</span>
      </p>
    </div>
  );

  return (
    <div className="bg-white pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* SKR-Style Tour Hero Panorama with Floating Summary Card */}
      <section className="relative min-h-[340px] sm:min-h-[400px] bg-[#222222] flex items-end overflow-hidden">
        {mainImage?.url && (
          <Image
            src={mainImage.url}
            alt={tr?.title ?? tour.slug}
            fill
            priority
            sizes="100vw"
            className="object-cover opacity-85"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="max-w-xl rounded bg-white/95 p-6 shadow-xl backdrop-blur-md space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider text-[#666666]">
              <span>
                {tour.days} {dict.tour.daysShort} • {catTr?.name ?? tour.travel_type}
              </span>
              <span className="inline-flex items-center gap-1 text-[#F5A623]">
                <Star className="h-3.5 w-3.5 fill-current" />
                <span className="text-[#222222]">4.9</span>
              </span>
            </div>
            <p className="font-display text-2xl sm:text-3xl font-bold uppercase text-[#D94436]">
              {destTr?.name ?? tr?.city ?? ""}
            </p>
            <h1 className="text-lg sm:text-xl font-bold text-[#222222] leading-snug">
              {tr?.title ?? tour.slug}
            </h1>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E7E1D8] text-xs">
              <span className="font-bold text-[#222222] text-sm">
                {isPriceOnRequest
                  ? priceOnRequestLabel
                  : `${fromLabel} ${formatMoney(tour.base_price, tour.currency, locale)}`}
              </span>
              <span className="inline-flex items-center gap-1 font-semibold text-[#D94436]">
                <Users className="h-3.5 w-3.5" />
                {groupLabel}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Breadcrumb & Sticky Anchor Bar */}
      <div className="border-b border-[#E7E1D8] bg-[#FAF8F5]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs text-[#666666]">
            <Link href={`/${locale}`} className="hover:text-[#D94436]">
              {dict.nav.home}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/${locale}/tours`} className="hover:text-[#D94436]">
              {dict.nav.tours}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-[#222222]">{tr?.title ?? tour.slug}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-4">
            {anchorTabs.map((tab) => (
              <a
                key={tab.href}
                href={tab.href}
                className="text-xs font-bold uppercase tracking-wider text-[#444444] hover:text-[#D94436]"
              >
                {tab.label}
              </a>
            ))}
            <a
              href="#inquiry-sidebar"
              className="rounded bg-[#D94436] px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#bf372a]"
            >
              {dict.tour.submitRequest}
            </a>
          </div>
        </div>
      </div>

      {/* Main 2-column Interactive Area */}
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8 space-y-14">
        <TourDetailInteractive
          tourId={tour.id}
          tourTitle={tr?.title ?? tour.slug}
          currency={tour.currency}
          singleSupplement={tour.single_supplement}
          departures={tour.tour_departures ?? []}
          locale={locale}
          dict={dict}
          phone={settings.contacts.phone}
          workHours={workHours}
          leftContent={leftContent}
          priceBlock={priceBlock}
        />

        {similarTours.length > 0 && (
          <section className="border-t border-[#E7E1D8] pt-10 space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#D94436]">
              {dict.tour.similarTitle}
            </h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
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
