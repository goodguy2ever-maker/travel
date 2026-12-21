import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isValidLocale, LOCALES } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getSiteSettings } from "@/lib/data/public-queries";
import { getSiteUrl } from "@/lib/utils";
import { SiteHeader } from "@/components/public/SiteHeader";
import { SiteFooter } from "@/components/public/SiteFooter";
import { VisitTracker } from "@/components/public/VisitTracker";
import { buildTravelAgencyJsonLd, safeJsonLd } from "@/lib/seo/structured-data";
import type { Locale } from "@/types/database";

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isValidLocale(locale)) return {};
  const settings = await getSiteSettings();
  const siteUrl = getSiteUrl();
  const tagline =
    locale === "uz"
      ? settings.brand.tagline_uz
      : locale === "en"
        ? settings.brand.tagline_en
        : settings.brand.tagline_ru;

  return {
    title: {
      default: `${settings.brand.name} — ${tagline}`,
      template: `%s | ${settings.brand.name}`,
    },
    description: tagline,
    alternates: {
      canonical: `${siteUrl}/${locale}`,
      languages: {
        ru: `${siteUrl}/ru`,
        uz: `${siteUrl}/uz`,
        en: `${siteUrl}/en`,
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "uz" ? "uz_UZ" : locale === "en" ? "en_US" : "ru_RU",
      siteName: settings.brand.name,
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isValidLocale(locale)) {
    notFound();
  }

  const typedLocale = locale as Locale;
  const [dict, settings] = await Promise.all([
    Promise.resolve(getDictionary(typedLocale)),
    getSiteSettings(),
  ]);

  const orgJsonLd = buildTravelAgencyJsonLd(getSiteUrl(), typedLocale, settings);

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#222222]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(orgJsonLd) }}
      />
      <VisitTracker locale={typedLocale} />
      <SiteHeader locale={typedLocale} dict={dict} settings={settings} />
      <main className="flex-1">{children}</main>
      <SiteFooter locale={typedLocale} dict={dict} settings={settings} />
    </div>
  );
}
