import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MapPin } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pickTranslation } from "@/lib/i18n/config";
import { getDestinations } from "@/lib/data/public-queries";
import { Badge } from "@/components/ui/primitives";
import { buildLocalizedAlternates } from "@/lib/seo/structured-data";
import type { Locale } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale as Locale);
  return {
    title: dict.destinations.title,
    description: dict.destinations.subtitle,
    alternates: buildLocalizedAlternates(locale, "/destinations"),
  };
}

export default async function DestinationsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);
  const destinations = await getDestinations();

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl border-b border-[#E7E1D8] pb-6">
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#222222]">
            {dict.destinations.title}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#5C5852]">
            {dict.destinations.subtitle}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
          {destinations.map((dest) => {
            const tr = pickTranslation(dest.destination_translations, locale);
            return (
              <Link
                key={dest.id}
                href={`/${locale}/destinations/${dest.slug}`}
                className="group overflow-hidden rounded border border-[#E7E1D8] bg-white transition-all hover:shadow-md flex flex-col"
              >
                <div className="relative aspect-[16/10] bg-[#EFEAE2] overflow-hidden">
                  {dest.image_url && (
                    <Image
                      src={dest.image_url}
                      alt={tr?.name ?? dest.slug}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute left-3.5 top-3.5">
                    <Badge variant="navy">
                      {dest.tours_count} {dict.home.toursCount}
                    </Badge>
                  </div>
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <h2 className="font-display text-2xl font-bold text-[#222222]">
                    {tr?.name ?? dest.slug}
                  </h2>
                  <p className="mt-2 text-sm text-[#5C5852] line-clamp-2">
                    {tr?.short_description ?? ""}
                  </p>
                  {tr?.popular_cities && tr.popular_cities.length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {tr.popular_cities.slice(0, 4).map((city) => (
                        <span
                          key={city}
                          className="inline-flex items-center gap-1 rounded bg-[#F5F1EB] px-2.5 py-1 text-xs text-[#222222]"
                        >
                          <MapPin className="h-3 w-3 text-[#D94436]" />
                          {city}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="mt-auto pt-5 flex items-center gap-1.5 text-sm font-bold text-[#D94436]">
                    <span>{dict.destinations.exploreCountry}</span>
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
