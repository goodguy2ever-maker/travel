import type { Metadata } from "next";
import { Star } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pickTranslation } from "@/lib/i18n/config";
import { getPublishedReviews } from "@/lib/data/public-queries";
import type { Locale } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale as Locale);
  return { title: dict.pages.reviewsTitle, description: dict.pages.reviewsSub };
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
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="max-w-2xl space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#101D2C]">
            {dict.pages.reviewsTitle}
          </h1>
          <p className="text-base text-[#222831]/75">{dict.pages.reviewsSub}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {reviews.map((review) => {
            const tr = pickTranslation(review.reviews_translations, locale);
            return (
              <article
                key={review.id}
                className="flex flex-col justify-between rounded-2xl border border-[#101D2C]/10 bg-white p-7 shadow-sm"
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
    </div>
  );
}
