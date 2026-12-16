import type { MetadataRoute } from "next";
import { LOCALES } from "@/lib/i18n/config";
import { getDestinations, getPublishedTours } from "@/lib/data/public-queries";
import { getSiteUrl } from "@/lib/utils";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = getSiteUrl();
  const [tours, destinations] = await Promise.all([
    getPublishedTours({ locale: "ru" }),
    getDestinations(),
  ]);

  const staticPaths = [
    "",
    "/tours",
    "/destinations",
    "/about",
    "/corporate",
    "/contacts",
    "/faq",
    "/reviews",
    "/privacy",
    "/terms",
  ];

  const entries: MetadataRoute.Sitemap = [];

  for (const locale of LOCALES) {
    for (const path of staticPaths) {
      entries.push({
        url: `${siteUrl}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" || path === "/tours" ? "daily" : "weekly",
        priority: path === "" ? 1.0 : 0.8,
      });
    }

    for (const tour of tours) {
      entries.push({
        url: `${siteUrl}/${locale}/tours/${tour.slug}`,
        lastModified: new Date(tour.updated_at),
        changeFrequency: "weekly",
        priority: 0.9,
      });
    }

    for (const dest of destinations) {
      entries.push({
        url: `${siteUrl}/${locale}/destinations/${dest.slug}`,
        lastModified: new Date(dest.updated_at),
        changeFrequency: "weekly",
        priority: 0.85,
      });
    }
  }

  return entries;
}
