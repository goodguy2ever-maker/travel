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
    <div className="bg-white py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <nav className="flex items-center gap-2 text-xs text-[#5C5852]">
          <Link href={`/${locale}`} className="hover:text-[#D94436]">
            {dict.nav.home}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link href={`/${locale}/destinations`} className="hover:text-[#D94436]">
            {dict.nav.destinations}
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="font-bold text-[#222222]">{tr?.name ?? destination.slug}</span>
        </nav>

        <div className="relative min-h-[340px] overflow-hidden rounded bg-[#222222] flex items-end">
          {destination.image_url && (
            <Image
              src={destination.image_url}
              alt={tr?.name ?? destination.slug}
              fill
              priority
              sizes="100vw"
              className="object-cover opacity-75"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent" />
          <div className="relative z-10 p-8 sm:p-12 text-white max-w-3xl">
            <h1 className="font-display text-4xl sm:text-5xl font-bold">
              {tr?.name ?? destination.slug}
            </h1>
            {tr?.short_description && (
              <p className="mt-3 text-base sm:text-lg text-white/90">
                {tr.short_description}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded border border-[#E7E1D8] bg-white p-6 sm:p-8 space-y-4">
              <p className="text-base leading-relaxed text-[#222222]">
                {tr?.description ?? tr?.short_description}
              </p>
              {tr?.popular_cities && tr.popular_cities.length > 0 && (
                <div className="pt-2">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#5C5852]">
                    {dict.destinations.popularCities}
                  </h2>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {tr.popular_cities.map((city) => (
                      <Link
                        key={city}
                        href={`/${locale}/tours?country=${destination.slug}&city=${encodeURIComponent(city)}`}
                        className="inline-flex items-center gap-1.5 rounded border border-[#E7E1D8] bg-[#F5F1EB] px-3.5 py-1.5 text-xs font-semibold text-[#222222] hover:border-[#D94436] hover:text-[#D94436]"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#D94436]" />
                        {city}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-4 rounded border border-[#E7E1D8] bg-[#F5F1EB]/50 p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-bold text-[#222222]">
              <Info className="h-4 w-4 text-[#D94436]" />
              <span>{dict.destinations.countryInfo}</span>
            </div>
            <dl className="space-y-3 divide-y divide-[#E7E1D8]">
              {infoEntries.map(([key, val]) => (
                <div key={key} className="pt-3 first:pt-0">
                  <dt className="text-xs uppercase tracking-wider text-[#5C5852]">{key}</dt>
                  <dd className="mt-0.5 text-sm font-semibold text-[#222222]">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <section className="space-y-6">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#222222]">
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
