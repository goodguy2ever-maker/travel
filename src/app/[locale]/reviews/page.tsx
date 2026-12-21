import type { Metadata } from "next";
import { Star } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pickTranslation } from "@/lib/i18n/config";
import { getPublishedReviews } from "@/lib/data/public-queries";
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
    title: dict.pages.reviewsTitle,
    description: dict.pages.reviewsSub,
    alternates: buildLocalizedAlternates(locale, "/reviews"),
  };
}

export default async function ReviewsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);
  const reviews = await getPublishedReviews();

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-3 border-b border-[#E7E1D8] pb-6">
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#222222]">
            {dict.pages.reviewsTitle}
          </h1>
          <p className="text-base text-[#5C5852]">{dict.pages.reviewsSub}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => {
            const tr = pickTranslation(review.reviews_translations, locale);
            return (
              <article
                key={review.id}
                className="flex flex-col justify-between rounded border border-[#E7E1D8] bg-[#F5F1EB]/40 p-7"
              >
                <div>
                  <div className="flex items-center gap-1 text-[#F4B400]">
                    {Array.from({ length: review.rating }).map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#222222]">
                    “{tr?.content ?? ""}”
                  </p>
                </div>
                <div className="mt-6 border-t border-[#E7E1D8] pt-4">
                  <p className="text-sm font-bold text-[#222222]">{review.author_name}</p>
                  <p className="text-xs text-[#5C5852]">
                    {[review.author_location, tr?.trip_label].filter(Boolean).join(" • ")}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
