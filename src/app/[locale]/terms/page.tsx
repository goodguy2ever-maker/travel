import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildLocalizedAlternates } from "@/lib/seo/structured-data";
import type { Locale } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: getDictionary(locale as Locale).pages.termsTitle,
    alternates: buildLocalizedAlternates(locale, "/terms"),
  };
}

export default async function TermsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6 rounded border border-[#E7E1D8] bg-[#F5F1EB]/40 p-8 sm:p-10">
        <h1 className="font-display text-3xl font-bold text-[#222222]">
          {dict.pages.termsTitle}
        </h1>
        <p className="text-sm leading-relaxed text-[#222831]/80">
          {locale === "uz"
            ? "Saytda ko'rsatilgan narxlar va dasturlar ma'lumot xarakteriga ega. Yakuniy band qilish va bo'sh joylar mavjudligi menejer tomonidan tasdiqlanadi."
            : locale === "en"
              ? "All tour prices and itineraries published on this website are informational; final seat availability and confirmation are verified by a travel advisor."
              : "Стоимость и программы туров на сайте носят информационный характер. Наличие свободных мест и итоговое подтверждение бронирования выполняются менеджером после обработки заявки."}
        </p>
      </div>
    </div>
  );
}
