import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ChevronRight, Info, MapPin } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pickTranslation } from "@/lib/i18n/config";
import { getDestinationBySlug, getPublishedTours } from "@/lib/data/public-queries";
import { getSiteUrl } from "@/lib/utils";
import { TourCard } from "@/components/public/TourCard";
import type { Locale } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const dest = await getDestinationBySlug(slug);
  if (!dest) return {};
  const tr = pickTranslation(dest.destination_translations, locale);
  const siteUrl = getSiteUrl();

  return {
    title: tr?.seo_title ?? tr?.name ?? dest.slug,
    description: tr?.seo_description ?? tr?.short_description ?? undefined,
    alternates: {
      canonical: `${siteUrl}/${locale}/destinations/${dest.slug}`,
      languages: {
        ru: `${siteUrl}/ru/destinations/${dest.slug}`,
        uz: `${siteUrl}/uz/destinations/${dest.slug}`,
        en: `${siteUrl}/en/destinations/${dest.slug}`,
      },
    },
  };
}

export default async function DestinationDetailPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: rawLocale, slug } = await params;
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);

  const destination = await getDestinationBySlug(slug);
  if (!destination) {
    notFound();
  }

  const tours = await getPublishedTours({ locale, countrySlug: destination.slug });
  const tr = pickTranslation(destination.destination_translations, locale);
  const infoEntries = Object.entries(tr?.country_info ?? {});

  return (
    <div className="py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <nav className="flex items-center gap-2 text-xs text-[#222831]/65">
          <Link href={`/${locale}`} className="hover:text-[#101D2C]">
            {dict.nav.home}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href={`/${locale}/destinations`} className="hover:text-[#101D2C]">
            {dict.nav.destinations}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-medium text-[#101D2C]">{tr?.name ?? destination.slug}</span>
        </nav>

        <div className="relative min-h-[360px] overflow-hidden rounded-3xl bg-[#101D2C] flex items-end">
          {destination.image_url && (
            <Image
              src={destination.image_url}
              alt={tr?.name ?? destination.slug}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-70"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#101D2C] via-[#101D2C]/35 to-transparent" />
          <div className="relative z-10 p-8 sm:p-12 text-[#F8F7F3] max-w-3xl">
            <h1 className="font-display text-4xl sm:text-5xl font-semibold">
              {tr?.name ?? destination.slug}
            </h1>
            {tr?.short_description && (
              <p className="mt-3 text-base sm:text-lg text-[#F8F7F3]/85">
                {tr.short_description}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 sm:p-8 space-y-4">
              <p className="text-base leading-relaxed text-[#222831]/80">
                {tr?.description ?? tr?.short_description}
              </p>
              {tr?.popular_cities && tr.popular_cities.length > 0 && (
                <div className="pt-2">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[#222831]/55">
                    {dict.destinations.popularCities}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tr.popular_cities.map((city) => (
                      <Link
                        key={city}
                        href={`/${locale}/tours?country=${destination.slug}&city=${encodeURIComponent(city)}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#101D2C]/15 bg-[#F8F7F3] px-3.5 py-1.5 text-xs font-medium text-[#101D2C] hover:border-[#C6A66B]"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#C6A66B]" />
                        {city}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#101D2C]">
              <Info className="h-4 w-4 text-[#C6A66B]" />
              <span>{dict.destinations.countryInfo}</span>
            </div>
            <dl className="space-y-3 divide-y divide-[#101D2C]/8">
              {infoEntries.map(([key, val]) => (
                <div key={key} className="pt-3 first:pt-0">
                  <dt className="text-xs uppercase tracking-wider text-[#222831]/50">{key}</dt>
                  <dd className="mt-0.5 text-sm font-medium text-[#101D2C]">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <section className="space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#101D2C]">
            {dict.destinations.availableTours}
          </h2>
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {tours.map((tour) => (
              <TourCard key={tour.id} tour={tour} locale={locale} dict={dict} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
