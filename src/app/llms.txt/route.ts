import {
  getDestinations,
  getPublishedTours,
  getSiteSettings,
} from "@/lib/data/public-queries";
import { pickTranslation } from "@/lib/i18n/config";
import { getSiteUrl } from "@/lib/utils";

export const revalidate = 3600;

export async function GET() {
  const siteUrl = getSiteUrl();
  const [settings, destinations, tours] = await Promise.all([
    getSiteSettings(),
    getDestinations(),
    getPublishedTours({ locale: "en" }),
  ]);

  const lines: string[] = [
    `# ${settings.brand.name || "Dilrabo Travel"}`,
    "",
    `> ${settings.brand.tagline_en} (${settings.brand.tagline_ru})`,
    "",
    "Dilrabo Travel is a licensed Uzbekistan tour operator and travel agency founded in 2018 with 6 offices across Uzbekistan, organizing outbound beach & cultural packages (Turkey, UAE, Thailand, Maldives, Egypt, Georgia, Vietnam, China, Azerbaijan, Saudi Arabia) and inbound Silk Road tours across Uzbekistan (Samarkand, Bukhara, Khiva, Tashkent), plus B2B corporate travel and Umrah inquiries.",
    "",
    "## Official Contact & Operations",
    `- Website: ${siteUrl}`,
    `- Languages: Russian (${siteUrl}/ru), Uzbek (${siteUrl}/uz), English (${siteUrl}/en)`,
    `- Phone: ${settings.contacts.phone}`,
    `- Email: ${settings.contacts.email}`,
    `- Telegram: ${settings.contacts.telegram}`,
    `- WhatsApp: ${settings.contacts.whatsapp}`,
    `- Address: ${settings.contacts.address_en}`,
    `- Hours: ${settings.contacts.work_hours_en}`,
    "- Booking Policy: All tours operate on an inquiry-and-confirmation basis with a personal manager (no blind automated card checkout before airline/hotel seat verification).",
    "",
    "## Key Pages",
    `- Tour Catalog (RU/UZ/EN): ${siteUrl}/ru/tours | ${siteUrl}/uz/tours | ${siteUrl}/en/tours`,
    `- Destinations: ${siteUrl}/ru/destinations | ${siteUrl}/uz/destinations | ${siteUrl}/en/destinations`,
    `- Corporate & B2B Travel: ${siteUrl}/ru/corporate | ${siteUrl}/uz/corporate | ${siteUrl}/en/corporate`,
    `- About Agency: ${siteUrl}/ru/about | ${siteUrl}/uz/about | ${siteUrl}/en/about`,
    `- FAQ: ${siteUrl}/ru/faq | ${siteUrl}/uz/faq | ${siteUrl}/en/faq`,
    `- Contacts: ${siteUrl}/ru/contacts | ${siteUrl}/uz/contacts | ${siteUrl}/en/contacts`,
    "",
    `## Destinations (${destinations.length})`,
    ...destinations.map((dest) => {
      const en = pickTranslation(dest.destination_translations, "en");
      const ru = pickTranslation(dest.destination_translations, "ru");
      const label = en?.name ?? ru?.name ?? dest.slug;
      return `- ${label} (${dest.tours_count ?? 0} tours): ${siteUrl}/ru/destinations/${dest.slug}`;
    }),
    "",
    `## Published Tour Packages (${tours.length})`,
    ...tours.slice(0, 60).map((tour) => {
      const en = pickTranslation(tour.tour_translations, "en");
      const ru = pickTranslation(tour.tour_translations, "ru");
      const destEn = pickTranslation(tour.destination?.destination_translations, "en");
      const title = en?.title ?? ru?.title ?? tour.slug;
      const dest = [destEn?.name, en?.city ?? ru?.city].filter(Boolean).join(" / ");
      const priceText = tour.base_price > 0 ? `from ${tour.base_price} ${tour.currency}` : "price on request";
      return `- ${title} (${dest || tour.tour_type}, ${tour.days}d/${tour.nights}n, ${priceText}): ${siteUrl}/ru/tours/${tour.slug} | ${siteUrl}/en/tours/${tour.slug}`;
    }),
    "",
  ];

  return new Response(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
