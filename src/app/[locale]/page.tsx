import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Headphones,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pickLocalizedField, pickTranslation } from "@/lib/i18n/config";
import {
  getCategories,
  getDestinations,
  getHeroBanner,
  getPublishedReviews,
  getPublishedTours,
  getSiteSettings,
} from "@/lib/data/public-queries";
import { TourCard } from "@/components/public/TourCard";
import { HeroSearchForm } from "@/components/public/HeroSearchForm";
import { CorporateRequestForm } from "@/components/public/CorporateRequestForm";
import { HomeCtaSection } from "@/components/public/HomeCtaSection";
import { Badge } from "@/components/ui/primitives";
import type { Locale } from "@/types/database";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);

  const [banner, settings, destinations, categories, featuredTours, specialTours, reviews] =
    await Promise.all([
      getHeroBanner(),
      getSiteSettings(),
      getDestinations(),
      getCategories(),
      getPublishedTours({ locale, featuredOnly: true, sort: "popular" }),
      getPublishedTours({ locale, specialOnly: true, sort: "popular" }),
      getPublishedReviews(),
    ]);

  const heroTitle = pickLocalizedField(banner as unknown as Record<string, unknown>, "title", locale);
  const heroSubtitle = pickLocalizedField(
    banner as unknown as Record<string, unknown>,
    "subtitle",
    locale
  );
  const heroCta = pickLocalizedField(banner as unknown as Record<string, unknown>, "cta", locale);

  const popularDestinations = destinations.filter((d) => d.is_popular).slice(0, 5);
  const whyIcons = [Award, Users, Headphones, ShieldCheck];

  return (
    <div>
      {/* 2. Hero Section */}
      <section className="relative min-h-[620px] lg:min-h-[680px] flex items-center bg-[#101D2C] overflow-hidden">
        <Image
          src={banner.image_url}
          alt={heroTitle}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#101D2C] via-[#101D2C]/55 to-[#101D2C]/35" />

        <div className="relative z-10 mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <Badge variant="gold" className="bg-[#C6A66B]/20 text-[#F8F7F3] border-[#C6A66B]/40">
              {dict.hero.badge}
            </Badge>
            <h1 className="mt-5 font-display text-4xl font-semibold tracking-tight text-[#F8F7F3] sm:text-5xl lg:text-6xl leading-[1.1]">
              {heroTitle}
            </h1>
            <p className="mt-5 max-w-2xl text-base sm:text-lg leading-relaxed text-[#F8F7F3]/85">
              {heroSubtitle}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={`/${locale}/tours`}
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-[#C6A66B] px-7 text-sm font-semibold text-[#101D2C] shadow-lg transition-colors hover:bg-[#b59356]"
              >
                {heroCta || dict.nav.pickTour}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={`/${locale}/corporate`}
                className="inline-flex h-12 items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 text-sm font-medium text-[#F8F7F3] backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                {dict.nav.corporate}
              </Link>
            </div>
          </div>

          <HeroSearchForm
            locale={locale}
            dict={dict}
            destinations={destinations}
            categories={categories}
          />
        </div>
      </section>

      {/* 3. Popular Destinations */}
      <section className="py-20 bg-[#F8F7F3]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#101D2C]">
                {dict.home.popularDestinationsTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#222831]/70">
                {dict.home.popularDestinationsSub}
              </p>
            </div>
            <Link
              href={`/${locale}/destinations`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101D2C] hover:text-[#9c7d44]"
            >
              {dict.home.allDestinations}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
            {popularDestinations.map((dest) => {
              const tr = pickTranslation(dest.destination_translations, locale);
              return (
                <Link
                  key={dest.id}
                  href={`/${locale}/destinations/${dest.slug}`}
                  className="group relative aspect-[3/4] overflow-hidden rounded-2xl bg-[#101D2C] shadow-sm"
                >
                  {dest.image_url && (
                    <Image
                      src={dest.image_url}
                      alt={tr?.name ?? dest.slug}
                      fill
                      sizes="(max-width: 768px) 100vw, 20vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105 opacity-85"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101D2C]/90 via-[#101D2C]/25 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-[#F8F7F3]">
                    <h3 className="font-display text-xl font-semibold">{tr?.name ?? dest.slug}</h3>
                    <p className="mt-1 text-xs text-[#C6A66B] font-medium">
                      {dest.tours_count} {dict.home.toursCount}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. Featured Packages */}
      <section className="py-20 bg-white border-y border-[#101D2C]/8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#101D2C]">
                {dict.home.featuredTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#222831]/70">
                {dict.home.featuredSub}
              </p>
            </div>
            <Link
              href={`/${locale}/tours`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101D2C] hover:text-[#9c7d44]"
            >
              {dict.home.allTours}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
            {featuredTours.slice(0, 6).map((tour) => (
              <TourCard key={tour.id} tour={tour} locale={locale} dict={dict} />
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Choose Us */}
      <section className="py-20 bg-[#F8F7F3]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#101D2C]">
              {dict.home.whyUsTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#222831]/70">
              {dict.home.whyUsSub}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {dict.home.whyItems.map((item, idx) => {
              const Icon = whyIcons[idx % whyIcons.length];
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 shadow-sm"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#101D2C] text-[#C6A66B]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-display text-lg font-semibold text-[#101D2C]">
                    {item.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#222831]/70">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Special Offers */}
      {specialTours.length > 0 && (
        <section className="py-20 bg-white border-y border-[#101D2C]/8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#9c7d44]">
              <Sparkles className="h-4 w-4" />
              <span>{dict.tour.specialOfferBadge}</span>
            </div>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-[#101D2C]">
              {dict.home.specialOffersTitle}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#222831]/70">
              {dict.home.specialOffersSub}
            </p>

            <div className="mt-10 grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
              {specialTours.slice(0, 3).map((tour) => (
                <TourCard key={tour.id} tour={tour} locale={locale} dict={dict} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. Corporate Travel (B2B) */}
      <section className="py-20 bg-[#101D2C] text-[#F8F7F3]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-5">
              <Badge variant="gold" className="bg-[#C6A66B]/20 text-[#C6A66B] border-[#C6A66B]/40">
                {dict.home.corporateBadge}
              </Badge>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
                {dict.home.corporateTitle}
              </h2>
              <p className="text-sm sm:text-base leading-relaxed text-[#F8F7F3]/75">
                {dict.home.corporateSub}
              </p>
              <ul className="space-y-3 pt-2">
                {dict.home.corporatePoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2.5 text-sm text-[#F8F7F3]/90">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A66B]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7 rounded-2xl border border-white/15 bg-white/5 p-6 sm:p-8 backdrop-blur-sm">
              <CorporateRequestForm locale={locale} dict={dict} darkSurface />
            </div>
          </div>
        </div>
      </section>

      {/* 8. Testimonials */}
      <section className="py-20 bg-white border-b border-[#101D2C]/8">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#101D2C]">
                {dict.home.testimonialsTitle}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#222831]/70">
                {dict.home.testimonialsSub}
              </p>
            </div>
            <Link
              href={`/${locale}/reviews`}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101D2C] hover:text-[#9c7d44]"
            >
              {dict.nav.reviews}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {reviews.slice(0, 3).map((review) => {
              const tr = pickTranslation(review.reviews_translations, locale);
              return (
                <article
                  key={review.id}
                  className="flex flex-col justify-between rounded-2xl border border-[#101D2C]/10 bg-[#F8F7F3] p-6"
                >
                  <div>
                    <div className="flex items-center gap-1 text-[#C6A66B]">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-current" />
                      ))}
                    </div>
                    <p className="mt-4 text-sm leading-relaxed text-[#222831]/85">
                      “{tr?.content ?? ""}”
                    </p>
                  </div>
                  <div className="mt-6 border-t border-[#101D2C]/10 pt-4">
                    <p className="text-sm font-semibold text-[#101D2C]">{review.author_name}</p>
                    <p className="text-xs text-[#222831]/60">
                      {[review.author_location, tr?.trip_label].filter(Boolean).join(" • ")}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Newsletter / Contact CTA */}
      <HomeCtaSection locale={locale} dict={dict} settings={settings} />
    </div>
  );
}
