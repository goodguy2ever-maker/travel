import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/utils";

const PUBLIC_ALLOW = ["/", "/ru/", "/uz/", "/en/", "/llms.txt", "/sitemap.xml"];
const PRIVATE_DISALLOW = ["/admin", "/admin/", "/cms-access", "/crm", "/crm/", "/api/"];

const AI_SEARCH_CRAWLERS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
];

export default function robots(): MetadataRoute.Robots {
  const siteUrl = getSiteUrl();
  return {
    rules: [
      {
        userAgent: "*",
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      },
      ...AI_SEARCH_CRAWLERS.map((userAgent) => ({
        userAgent,
        allow: PUBLIC_ALLOW,
        disallow: PRIVATE_DISALLOW,
      })),
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}
