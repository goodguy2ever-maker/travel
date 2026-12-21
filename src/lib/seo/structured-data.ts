import { pickTranslation } from "@/lib/i18n/config";
import { getSiteUrl } from "@/lib/utils";
import type {
  DestinationTranslation,
  Locale,
  SiteSettingsMap,
  TourRecord,
  TourTranslation,
} from "@/types/database";

export function buildLocalizedAlternates(locale: string, subPath = "") {
  const siteUrl = getSiteUrl();
  const normalizedSub = subPath.startsWith("/") || subPath === "" ? subPath : `/${subPath}`;
  return {
    canonical: `${siteUrl}/${locale}${normalizedSub}`,
    languages: {
      ru: `${siteUrl}/ru${normalizedSub}`,
      uz: `${siteUrl}/uz${normalizedSub}`,
      en: `${siteUrl}/en${normalizedSub}`,
    },
  };
}

/**
 * Safely serializes JSON-LD for embedding inside a `<script type="application/ld+json">` tag.
 */
export function safeJsonLd(payload: unknown): string {
  return JSON.stringify(payload).replace(/</g, "\\u003c");
}

function normalizeUrl(raw: string | undefined, fallbackPrefix: string): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  const clean = trimmed.replace(/^@/, "");
  return `${fallbackPrefix}${clean}`;
}

export function buildTravelAgencyJsonLd(
  siteUrl: string,
  locale: Locale,
  settings: SiteSettingsMap
) {
  const description =
    locale === "uz"
      ? settings.brand.tagline_uz
      : locale === "en"
        ? settings.brand.tagline_en
        : settings.brand.tagline_ru;

  const sameAs = [
    normalizeUrl(settings.contacts.instagram, "https://instagram.com/"),
    normalizeUrl(settings.contacts.telegram, "https://t.me/"),
  ].filter((u): u is string => Boolean(u));

  const addressText =
    locale === "uz"
      ? settings.contacts.address_uz
      : locale === "en"
        ? settings.contacts.address_en
        : settings.contacts.address_ru;

  return {
    "@context": "https://schema.org",
    "@type": ["TravelAgency", "Organization"],
    "@id": `${siteUrl}/#organization`,
    name: settings.brand.name || "Dilrabo Travel",
    url: `${siteUrl}/${locale}`,
    logo: `${siteUrl}/images/dilrabo-logo.png`,
    description,
    foundingDate: "2018",
    telephone: settings.contacts.phone,
    email: settings.contacts.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: addressText,
      addressLocality: "Tashkent",
      addressCountry: "UZ",
    },
    areaServed: [
      { "@type": "Country", name: "Uzbekistan" },
      { "@type": "Country", name: "Turkey" },
      { "@type": "Country", name: "United Arab Emirates" },
      { "@type": "Country", name: "Thailand" },
      { "@type": "Country", name: "Maldives" },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday",
        ],
        opens: "08:00",
        closes: "23:00",
      },
    ],
    sameAs,
  };
}

export function buildTourJsonLd(params: {
  siteUrl: string;
  locale: Locale;
  tour: TourRecord;
  tr: TourTranslation | null | undefined;
  destTr: DestinationTranslation | null | undefined;
  mainImageUrl: string | undefined;
  priceOnRequestLabel: string;
  homeLabel: string;
  toursLabel: string;
}) {
  const {
    siteUrl,
    locale,
    tour,
    tr,
    destTr,
    mainImageUrl,
    priceOnRequestLabel,
    homeLabel,
    toursLabel,
  } = params;

  const tourUrl = `${siteUrl}/${locale}/tours/${tour.slug}`;
  const offer: Record<string, unknown> = {
    "@type": "Offer",
    url: tourUrl,
    priceCurrency: tour.currency || "USD",
    availability:
      tour.status === "published"
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
  };

  if (tour.base_price > 0) {
    offer.price = tour.base_price;
  } else {
    offer.priceSpecification = {
      "@type": "PriceSpecification",
      priceCurrency: tour.currency || "USD",
      description: priceOnRequestLabel,
    };
  }

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TouristTrip",
        "@id": `${tourUrl}#trip`,
        name: tr?.title ?? tour.slug,
        description: tr?.short_description ?? tr?.full_description ?? "",
        url: tourUrl,
        image: mainImageUrl,
        touristType: tour.travel_type,
        provider: {
          "@id": `${siteUrl}/#organization`,
        },
        ...(destTr?.name
          ? {
              contentLocation: {
                "@type": "Place",
                name: tr?.city ? `${tr.city}, ${destTr.name}` : destTr.name,
              },
            }
          : {}),
        itinerary: (tr?.itinerary ?? []).map((item) => ({
          "@type": "ListItem",
          position: item.day,
          name: item.title,
          description: item.description,
        })),
        offers: offer,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: homeLabel,
            item: `${siteUrl}/${locale}`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: toursLabel,
            item: `${siteUrl}/${locale}/tours`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: tr?.title ?? tour.slug,
            item: tourUrl,
          },
        ],
      },
    ],
  };
}

export function buildFaqJsonLd(
  siteUrl: string,
  locale: Locale,
  items: { q: string; a: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: `${siteUrl}/${locale}/faq`,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };
}

export function formatTourSummaryLine(tour: TourRecord, siteUrl: string): string {
  const en = pickTranslation(tour.tour_translations, "en");
  const ru = pickTranslation(tour.tour_translations, "ru");
  const destEn = pickTranslation(tour.destination?.destination_translations, "en");
  const title = en?.title ?? ru?.title ?? tour.slug;
  const dest = [destEn?.name, en?.city ?? ru?.city].filter(Boolean).join(" / ");
  const priceText =
    tour.base_price > 0
      ? `from ${tour.base_price} ${tour.currency}`
      : "price on request";
  return `- ${title} (${dest || tour.tour_type}, ${tour.days}d/${tour.nights}n, ${priceText}): ${siteUrl}/ru/tours/${tour.slug} | ${siteUrl}/en/tours/${tour.slug}`;
}
