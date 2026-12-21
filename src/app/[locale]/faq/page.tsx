import type { Metadata } from "next";
import { HelpCircle } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { buildFaqJsonLd, buildLocalizedAlternates, safeJsonLd } from "@/lib/seo/structured-data";
import { getSiteUrl } from "@/lib/utils";
import type { Locale } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale as Locale);
  return {
    title: dict.pages.faqTitle,
    description: dict.pages.faqSub,
    alternates: buildLocalizedAlternates(locale, "/faq"),
  };
}

export default async function FaqPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);

  const items: Record<Locale, { q: string; a: string }[]> = {
    ru: [
      {
        q: "Нужно ли оплачивать тур онлайн прямо на сайте?",
        a: "Нет. На первом этапе сайт работает как система бронирования по заявке: менеджер проверяет актуальные места на рейсе и в отеле, согласовывает условия и оформляет договор.",
      },
      {
        q: "Можно ли адаптировать готовый турпакет под индивидуальные даты?",
        a: "Да, любой тур можно скорректировать по датам вылета, категории номера, типу питания и составу туристов.",
      },
      {
        q: "Работаете ли вы с корпоративными клиентами и юридическими лицами?",
        a: "Да, мы организуем деловые поездки, конференции и групповые выезды с полным пакетом закрывающих документов.",
      },
      {
        q: "Как быстро менеджер связывается после отправки заявки?",
        a: "Наши 4 менеджера работают ежедневно без выходных (Пн–Вс, 08:00–23:00) и отвечают в течение 15–30 минут удобным для вас способом: звонок, Telegram или WhatsApp.",
      },
    ],
    uz: [
      {
        q: "Saytda tur uchun darhol onlayn to'lov qilish kerakmi?",
        a: "Yo'q. Sayt ariza orqali bron qilish tizimi sifatida ishlaydi: menejer reys va mehmonxonadagi bo'sh joylarni tekshiradi, shartlarni kelishadi va rasmiy shartnoma tuzadi.",
      },
      {
        q: "Tayyor turpaketni individual sanalarga moslashtirish mumkinmi?",
        a: "Ha, har qanday turni uchish sanalari, xona toifasi va sayyohlar soniga qarab moslashtirish mumkin.",
      },
      {
        q: "Korporativ mijozlar va yuridik shaxslar bilan ishlaysizmi?",
        a: "Ha, biznes safarlari, konferensiyalar va guruh dasturlarini barcha hisobot hujjatlari bilan tashkil qilamiz.",
      },
      {
        q: "Ariza yuborilgandan so'ng menejer qancha vaqtda bog'lanadi?",
        a: "Menejerlarimiz har kuni dam olish kunlarisiz (Du–Ya, 08:00–23:00) ishlaydi va 15–30 daqiqa ichida siz tanlagan aloqa usuli orqali javob beradi.",
      },
    ],
    en: [
      {
        q: "Do I pay online immediately on the website?",
        a: "No. Inquiries go directly to our advisory team, who verify real-time flight and room availability before confirming and issuing your official agreement.",
      },
      {
        q: "Can a published package be customized to my dates?",
        a: "Yes. Every itinerary can be tailored around your preferred departure dates, room category, and group size.",
      },
      {
        q: "Do you handle corporate B2B travel and MICE events?",
        a: "Yes, we manage executive trips, conferences, and group programs with corporate contracts and invoicing.",
      },
      {
        q: "How quickly will an advisor respond to my request?",
        a: "Our advisors operate 7 days a week (Mon–Sun, 08:00–23:00 Tashkent time) and respond within 15–30 minutes via phone, Telegram, or WhatsApp.",
      },
    ],
  };

  const faqJsonLd = buildFaqJsonLd(getSiteUrl(), locale, items[locale]);

  return (
    <div className="bg-white py-12 sm:py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
      />
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3 border-b border-[#E7E1D8] pb-6">
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#222222]">
            {dict.pages.faqTitle}
          </h1>
          <p className="text-base text-[#5C5852]">{dict.pages.faqSub}</p>
        </div>

        <div className="space-y-4">
          {items[locale].map((item) => (
            <div
              key={item.q}
              className="rounded border border-[#E7E1D8] bg-[#F5F1EB]/40 p-6 space-y-2"
            >
              <div className="flex items-start gap-3">
                <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#D94436]" />
                <h2 className="font-display text-lg font-bold text-[#222222]">{item.q}</h2>
              </div>
              <p className="pl-8 text-sm leading-relaxed text-[#5C5852]">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
