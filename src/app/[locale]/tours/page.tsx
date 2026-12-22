import type { Metadata } from "next";
import Link from "next/link";
import { Compass } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pickTranslation } from "@/lib/i18n/config";
import {
  getCategories,
  getDestinations,
  getPublishedTours,
} from "@/lib/data/public-queries";
import { TourCard } from "@/components/public/TourCard";
import { ToursFilterBar } from "@/components/public/ToursFilterBar";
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
    title: dict.tour.catalogTitle,
    description: dict.tour.catalogSub,
    alternates: buildLocalizedAlternates(locale, "/tours"),
  };
}

export default async function ToursCatalogPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ locale: rawLocale }, query] = await Promise.all([params, searchParams]);
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);

  const str = (key: string) =>
    typeof query[key] === "string" ? (query[key] as string) : "";

  const q = str("q");
  const country = str("country");
  const city = str("city");
  const category = str("category");
  const minPrice = str("minPrice");
  const maxPrice = str("maxPrice");
  const duration = str("duration") as "short" | "medium" | "long" | "";
  const sort = (str("sort") || "popular") as "popular" | "price_asc" | "price_desc" | "newest";

  const [destinations, categories, tours] = await Promise.all([
    getDestinations(),
    getCategories(),
    getPublishedTours({
      locale,
      q,
      countrySlug: country || undefined,
      city: city || undefined,
      categorySlug: category || undefined,
      minPrice: minPrice ? Number(minPrice) : undefined,
      maxPrice: maxPrice ? Number(maxPrice) : undefined,
      duration,
      sort,
    }),
  ]);

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#D94436]">
            {dict.tour.catalogTitle}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#555555]">
            {dict.tour.catalogSub}
          </p>
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/${locale}/tours`}
            className={`rounded px-4 py-1.5 text-xs font-semibold transition-colors ${
              !category
                ? "bg-[#D94436] text-white"
                : "bg-[#F5F1EB] border border-[#E7E1D8] text-[#222222] hover:border-[#D94436]"
            }`}
          >
            {dict.hero.allCategories}
          </Link>
          {categories.map((cat) => {
            const tr = pickTranslation(cat.category_translations, locale);
            const active = category === cat.slug;
            return (
              <Link
                key={cat.id}
                href={`/${locale}/tours?category=${cat.slug}`}
                className={`rounded px-4 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#090F43] text-white"
                    : "bg-[#F5F1EB] border border-[#E7E1D8] text-[#222222] hover:border-[#D94436]"
                }`}
              >
                {tr?.name ?? cat.slug}
              </Link>
            );
          })}
        </div>

        <ToursFilterBar
          locale={locale}
          dict={dict}
          destinations={destinations}
          categories={categories}
          initial={{
            q,
            country,
            city,
            category,
            minPrice,
            maxPrice,
            duration,
            sort,
          }}
        />

        {tours.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#101D2C]/20 bg-white px-6 py-16 text-center space-y-3">
            <Compass className="mx-auto h-10 w-10 text-[#C6A66B]" />
            <h3 className="font-display text-xl font-semibold text-[#101D2C]">
              {dict.tour.noToursTitle}
            </h3>
            <p className="text-sm text-[#222831]/70 max-w-md mx-auto">
              {dict.tour.noToursSub}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {tours.map((tour) => (
              <TourCard key={tour.id} tour={tour} locale={locale} dict={dict} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
