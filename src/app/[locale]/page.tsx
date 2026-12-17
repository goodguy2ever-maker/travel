import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  MapPin,
  Phone,
  Star,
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
import type { Locale } from "@/types/database";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);

  const [banner, settings, destinations, categories, allTours, reviews] =
    await Promise.all([
      getHeroBanner(),
      getSiteSettings(),
      getDestinations(),
      getCategories(),
      getPublishedTours({ locale, sort: "popular" }),
      getPublishedReviews(),
    ]);

  const heroTitle = pickLocalizedField(banner as unknown as Record<string, unknown>, "title", locale);
  const heroSubtitle = pickLocalizedField(
    banner as unknown as Record<string, unknown>,
    "subtitle",
    locale
  );

  const featuredTours = allTours.filter((t) => t.is_featured || t.is_special_offer);
  const displayTours = (featuredTours.length > 0 ? featuredTours : allTours).slice(0, 5);
  const popularDestinations = destinations.filter((d) => d.is_popular).slice(0, 6);

  const trustChecks =
    locale === "uz"
      ? [
          "2018-yildan beri faoliyat",
          "Kichik guruhlar: 2–12 mehmon",
          "O'zbek va rus/ingliz tilli gidlar",
          "O'zbekistonda 6 ta ofis va filial",
          "Kafolatlangan jo'nash sanalari",
          "Saytda oldindan to'lovsiz bron",
        ]
      : locale === "en"
        ? [
            "Operating since 2018",
            "Small groups: 2–12 guests",
            "Expert local scholar guides",
            "6 branches across Uzbekistan",
            "Guaranteed departure dates",
            "Free, no-obligation booking request",
          ]
        : [
            "Работаем с 2018 года",
            "Малые группы: 2–12 гостей",
            "Экспертные местные гиды",
            "6 офисов Dilrabo по Узбекистану",
            "Гарантированные выезды от 2 чел.",
            "Заявка бесплатно и без предоплаты",
          ];

  const categoryTiles =
    locale === "uz"
      ? [
          {
            title: "SAMARQAND VA BUXORO (INTENSIV)",
            sub: "«Afrosiyob» tezyurar poyezdida 2 kun / 1 kecha",
            href: `/${locale}/tours/intensivnyj-tur-samarkand-i-buhara-2-dnya-1-noch`,
            img: "https://dilrabotravel.com/thumb/2/VTg_-dnKbXiuLO1Bn6Qb3w/2000r2000/d/scale_1200_556067.jpg",
          },
          {
            title: "O'ZBEKISTON POYEZD SAYOHATI",
            sub: "9 kun / 8 kecha • Qo'qon, Marg'ilon, Rishton, Samarqand, Buxoro",
            href: `/${locale}/tours/devyatidnevnoe-poezdnoe-puteshestvie-po-uzbekistanu`,
            img: "https://dilrabotravel.com/thumb/2/XCvEMVgUtRWLQQzOYAZiaQ/2000r2000/d/stp25_55498150_2.jpg",
          },
          {
            title: "O'ZBEKISTON JOZIBASI",
            sub: "8 kun • Xiva, Qizilqum, Buxoro va Samarqand",
            href: `/${locale}/tours/ocharovanie-uzbekistana-8-dnej`,
            img: "https://dilrabotravel.com/thumb/2/lYTnpTWjPWpZskd9P-keLg/2000r2000/d/4a5a6133.jpg",
          },
        ]
      : locale === "en"
        ? [
            {
              title: "INTENSIVE SAMARKAND & BUKHARA",
              sub: "2 days / 1 night via high-speed Afrosiyob train",
              href: `/${locale}/tours/intensivnyj-tur-samarkand-i-buhara-2-dnya-1-noch`,
              img: "https://dilrabotravel.com/thumb/2/VTg_-dnKbXiuLO1Bn6Qb3w/2000r2000/d/scale_1200_556067.jpg",
            },
            {
              title: "9-DAY TRAIN JOURNEY",
              sub: "Kokand, Margilan, Rishtan, Samarkand & Bukhara",
              href: `/${locale}/tours/devyatidnevnoe-poezdnoe-puteshestvie-po-uzbekistanu`,
              img: "https://dilrabotravel.com/thumb/2/XCvEMVgUtRWLQQzOYAZiaQ/2000r2000/d/stp25_55498150_2.jpg",
            },
            {
              title: "THE CHARM OF UZBEKISTAN",
              sub: "8 days • Khiva, Bukhara & Samarkand",
              href: `/${locale}/tours/ocharovanie-uzbekistana-8-dnej`,
              img: "https://dilrabotravel.com/thumb/2/lYTnpTWjPWpZskd9P-keLg/2000r2000/d/4a5a6133.jpg",
            },
          ]
        : [
            {
              title: "ИНТЕНСИВНЫЙ ТУР: САМАРКАНД И БУХАРА",
              sub: "2 дня / 1 ночь на скоростном поезде «Афросиоб»",
              href: `/${locale}/tours/intensivnyj-tur-samarkand-i-buhara-2-dnya-1-noch`,
              img: "https://dilrabotravel.com/thumb/2/VTg_-dnKbXiuLO1Bn6Qb3w/2000r2000/d/scale_1200_556067.jpg",
            },
            {
              title: "ПОЕЗДНОЕ ПУТЕШЕСТВИЕ (9 ДНЕЙ)",
              sub: "Коканд, Маргилан, Риштан, Самарканд и Бухара",
              href: `/${locale}/tours/devyatidnevnoe-poezdnoe-puteshestvie-po-uzbekistanu`,
              img: "https://dilrabotravel.com/thumb/2/XCvEMVgUtRWLQQzOYAZiaQ/2000r2000/d/stp25_55498150_2.jpg",
            },
            {
              title: "ОЧАРОВАНИЕ УЗБЕКИСТАНА (8 ДНЕЙ)",
              sub: "Ташкент, Хива, Бухара и Самарканд",
              href: `/${locale}/tours/ocharovanie-uzbekistana-8-dnej`,
              img: "https://dilrabotravel.com/thumb/2/lYTnpTWjPWpZskd9P-keLg/2000r2000/d/4a5a6133.jpg",
            },
          ];

  return (
    <div className="bg-white">
      {/* 1. SKR-Style Hero with Right Search Widget & Bottom Trust Strip */}
      <section className="relative bg-[#1C2833] overflow-hidden">
        <Image
          src={banner.image_url}
          alt={heroTitle}
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/35 to-black/30" />

        <div className="relative z-10 mx-auto max-w-7xl px-4 pt-12 pb-8 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            {/* Left headline + promo starburst */}
            <div className="lg:col-span-7 text-white space-y-5">
              <div className="inline-flex items-center gap-2 rounded bg-[#D94436] px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow">
                Dilrabo Travel • Est. 2018
              </div>
              <h1 className="font-display text-3xl sm:text-5xl font-bold leading-[1.12] drop-shadow">
                {heroTitle}
              </h1>
              <p className="max-w-xl text-sm sm:text-base leading-relaxed text-white/95 drop-shadow">
                {heroSubtitle}
              </p>
            </div>

            {/* Right translucent search widget */}
            <div className="lg:col-span-5">
              <HeroSearchForm
                locale={locale}
                dict={dict}
                destinations={destinations}
                categories={categories}
                totalToursCount={allTours.length}
              />
            </div>
          </div>

          {/* Bottom Split Trust / Consultation Strip */}
          <div className="mt-8 grid grid-cols-1 overflow-hidden rounded border border-white/50 bg-white/95 shadow-lg backdrop-blur-md lg:grid-cols-12">
            <div className="p-5 sm:p-6 lg:col-span-8">
              <p className="font-display text-sm sm:text-base font-bold uppercase tracking-wide text-[#D94436]">
                {locale === "uz"
                  ? "KICHIK GURUHLAR — O'ZBEKISTON VA DUNYO BO'YLAB"
                  : locale === "en"
                    ? "SMALL GROUPS — ACROSS UZBEKISTAN & WORLDWIDE"
                    : "МАЛЫЕ ГРУППЫ — ПО УЗБЕКИСТАНУ И ВСЕМУ МИРУ"}
              </p>
              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {trustChecks.map((check) => (
                  <div
                    key={check}
                    className="flex items-center gap-1.5 text-xs font-medium text-[#222222]"
                  >
                    <Check className="h-3.5 w-3.5 shrink-0 text-[#2D7A4F] stroke-[2.5]" />
                    <span>{check}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-col justify-center border-t border-[#E7E1D8] bg-[#F5F1EB] p-5 sm:p-6 lg:col-span-4 lg:border-l lg:border-t-0">
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
                {locale === "uz"
                  ? "Mutaxassis maslahati"
                  : locale === "en"
                    ? "Personal Travel Advisor"
                    : "Консультация специалиста"}
              </p>
              <a
                href={`tel:${settings.contacts.phone.replace(/\s+/g, "")}`}
                className="mt-1 inline-flex items-center gap-2 text-xl font-extrabold text-[#2D7A4F] hover:underline"
              >
                <Phone className="h-4 w-4" />
                {settings.contacts.phone}
              </a>
              <p className="mt-1 text-[11px] text-[#555555]">
                {locale === "uz"
                  ? settings.contacts.work_hours_uz
                  : locale === "en"
                    ? settings.contacts.work_hours_en
                    : settings.contacts.work_hours_ru}{" "}
                •{" "}
                {locale === "uz"
                  ? "bepul · shaxsiy"
                  : locale === "en"
                    ? "free · personal"
                    : "бесплатно · лично"}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Three Photo Tiles Section */}
      <section className="py-14 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#D94436] text-center">
            {locale === "uz"
              ? "Dilrabo Travel: Kichik guruhli turlar va mualliflik sayohatlari"
              : locale === "en"
                ? "Dilrabo Travel: Specialist for Small-Group & Cultural Tours"
                : "Dilrabo Travel: Специалист по авторским турам в малых группах"}
          </h2>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {categoryTiles.map((tile) => (
              <Link
                key={tile.title}
                href={tile.href}
                className="group relative aspect-[16/10] overflow-hidden rounded shadow-sm bg-[#222222]"
              >
                <Image
                  src={tile.img}
                  alt={tile.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 33vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105 opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                  <h3 className="font-display text-lg font-bold tracking-wide">{tile.title}</h3>
                  <p className="mt-1 text-xs text-white/90">{tile.sub}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Social Proof & 6-Branch Dilrabo Network Split */}
      <section className="border-y border-[#E7E1D8] bg-[#FAF8F5] py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {/* Guest rating seal */}
            <div className="flex flex-col justify-between rounded border border-[#E7E1D8] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:gap-6">
              <div className="space-y-3">
                <h2 className="font-display text-xl font-bold text-[#D94436]">
                  {dict.home.testimonialsTitle}
                </h2>
                <p className="text-sm text-[#555555]">{dict.home.testimonialsSub}</p>
                <Link
                  href={`/${locale}/reviews`}
                  className="inline-flex h-9 items-center rounded bg-[#D94436] px-4 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#bf372a]"
                >
                  {dict.nav.reviews}
                </Link>
              </div>
              <div className="mt-4 sm:mt-0 shrink-0 rounded border border-[#E7E1D8] bg-[#F5F1EB] px-5 py-4 text-center">
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#666666]">
                  GUEST RATING
                </p>
                <p className="mt-1 font-display text-3xl font-bold text-[#2D7A4F]">4,9 / 5</p>
                <div className="mt-1 flex justify-center gap-0.5 text-[#F5A623]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <p className="mt-1 text-[11px] text-[#555555]">1,240+ отзывов</p>
              </div>
            </div>

            {/* Dilrabo 6-office Uzbekistan & Fergana presence */}
            <div className="flex flex-col justify-between rounded border border-[#E7E1D8] bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:gap-6">
              <div className="space-y-3">
                <h2 className="font-display text-xl font-bold text-[#D94436]">
                  {locale === "uz"
                    ? "O'zbekiston bo'ylab 6 ta ofis va Farg'ona vodiysi"
                    : locale === "en"
                      ? "6 Offices Across Uzbekistan & Fergana Heartland"
                      : "6 офисов в Узбекистане и экспертность в Фергане"}
                </h2>
                <p className="text-sm text-[#555555]">
                  {locale === "uz"
                    ? "Farg'ona, Toshkent, Andijon, Namangan, Qo'qon va Jizzaxdagi jamoamiz 08:00–23:00 xizmat ko'rsatadi."
                    : locale === "en"
                      ? "Dedicated local teams in Fergana, Tashkent, Andijan, Namangan, Kokand, and Jizzakh open daily 08:00–23:00."
                      : "Собственные офисы в Фергане, Ташкенте, Андижане, Намангане, Коканде и Джизаке — на связи ежедневно 08:00–23:00."}
                </p>
                <Link
                  href={`/${locale}/about`}
                  className="inline-flex h-9 items-center rounded bg-[#2D7A4F] px-4 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#23613e]"
                >
                  {dict.nav.about}
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SKR-Style Popular Tours (2/3) + Guest Reviews & B2B Sidebar (1/3) */}
      <section className="py-14 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* Left 2/3: Horizontal Tour Cards */}
            <div className="lg:col-span-8 space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E7E1D8] pb-3">
                <div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#D94436]">
                    {dict.home.featuredTitle}
                  </h2>
                  <p className="mt-1 text-sm text-[#666666]">{dict.home.featuredSub}</p>
                </div>
                <Link
                  href={`/${locale}/tours`}
                  className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#D94436] hover:underline"
                >
                  {dict.home.allTours}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="space-y-5">
                {displayTours.map((tour) => (
                  <TourCard
                    key={tour.id}
                    tour={tour}
                    locale={locale}
                    dict={dict}
                    variant="horizontal"
                  />
                ))}
              </div>
            </div>

            {/* Right 1/3: Reviews & Corporate Promo Sidebar */}
            <aside className="lg:col-span-4 space-y-6">
              <div className="rounded border border-[#E7E1D8] bg-[#FAF8F5] p-5 space-y-4">
                <h2 className="font-display text-xl font-bold text-[#D94436]">
                  {dict.home.testimonialsTitle}
                </h2>
                <div className="divide-y divide-[#E7E1D8]">
                  {reviews.slice(0, 3).map((review) => {
                    const tr = pickTranslation(review.reviews_translations, locale);
                    return (
                      <div key={review.id} className="py-4 first:pt-0 last:pb-0 space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#222222]">
                            {review.author_name}
                          </span>
                          <span className="flex gap-0.5 text-[#F5A623]">
                            {Array.from({ length: review.rating }).map((_, i) => (
                              <Star key={i} className="h-3 w-3 fill-current" />
                            ))}
                          </span>
                        </div>
                        {tr?.trip_label && (
                          <p className="text-[11px] font-semibold text-[#D94436]">{tr.trip_label}</p>
                        )}
                        <p className="text-xs leading-relaxed text-[#555555] line-clamp-3">
                          “{tr?.content ?? ""}”
                        </p>
                      </div>
                    );
                  })}
                </div>
                <Link
                  href={`/${locale}/reviews`}
                  className="inline-flex w-full h-9 items-center justify-center rounded border border-[#D94436] bg-white text-xs font-bold uppercase tracking-wider text-[#D94436] hover:bg-[#D94436] hover:text-white transition-colors"
                >
                  {dict.nav.reviews} →
                </Link>
              </div>

              <div className="rounded border border-[#E7E1D8] bg-[#F5F1EB] p-5 space-y-3">
                <div className="flex items-center gap-2 text-[#D94436]">
                  <Building2 className="h-5 w-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    {dict.home.corporateBadge}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#222222]">
                  {dict.home.corporateTitle}
                </h3>
                <p className="text-xs leading-relaxed text-[#555555]">
                  {dict.home.corporateSub}
                </p>
                <Link
                  href={`/${locale}/corporate`}
                  className="inline-flex h-9 w-full items-center justify-center rounded bg-[#2D7A4F] text-xs font-bold uppercase tracking-wider text-white hover:bg-[#23613e]"
                >
                  {dict.nav.corporate}
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* 5. Popular Destinations Strip */}
      <section className="border-t border-[#E7E1D8] bg-[#FAF8F5] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#D94436]">
                {dict.home.popularDestinationsTitle}
              </h2>
              <p className="mt-1 text-sm text-[#666666]">{dict.home.popularDestinationsSub}</p>
            </div>
            <Link
              href={`/${locale}/destinations`}
              className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#D94436] hover:underline"
            >
              {dict.home.allDestinations} ({destinations.length}) →
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {popularDestinations.map((dest) => {
              const tr = pickTranslation(dest.destination_translations, locale);
              return (
                <Link
                  key={dest.id}
                  href={`/${locale}/destinations/${dest.slug}`}
                  className="group relative aspect-[3/4] overflow-hidden rounded bg-[#222222] shadow-sm"
                >
                  {dest.image_url && (
                    <Image
                      src={dest.image_url}
                      alt={tr?.name ?? dest.slug}
                      fill
                      sizes="(max-width: 768px) 50vw, 16vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105 opacity-85"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 text-white">
                    <h3 className="font-display text-base font-bold">{tr?.name ?? dest.slug}</h3>
                    <p className="mt-0.5 text-[11px] text-[#EFEAE2] flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#D94436]" />
                      {dest.tours_count} {dict.home.toursCount}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. B2B Corporate Inquiry Block */}
      <section className="border-t border-[#E7E1D8] bg-[#F5F1EB] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5 space-y-4">
              <span className="inline-block rounded bg-[#D94436] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white">
                {dict.home.corporateBadge}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#222222]">
                {dict.home.corporateTitle}
              </h2>
              <p className="text-sm leading-relaxed text-[#555555]">{dict.home.corporateSub}</p>
              <ul className="space-y-2.5 pt-2">
                {dict.home.corporatePoints.map((pt) => (
                  <li key={pt} className="flex items-start gap-2 text-sm text-[#222222]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2D7A4F]" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7 rounded border border-[#E7E1D8] bg-white p-6 sm:p-8 shadow-sm">
              <CorporateRequestForm locale={locale} dict={dict} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
