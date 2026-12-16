import type { Metadata } from "next";
import { HelpCircle } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale as Locale);
  return { title: dict.pages.faqTitle, description: dict.pages.faqSub };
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
        a: "В рабочее время (Пн–Сб, 09:00–20:00) мы отвечаем в течение 15–30 минут удобным для вас способом: звонок, Telegram или WhatsApp.",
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
        a: "Ish vaqtida (Du–Sha, 09:00–20:00) 15–30 daqiqa ichida siz tanlagan aloqa usuli orqali javob beramiz.",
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
        a: "During business hours (Mon–Sat, 09:00–20:00), an advisor responds within 15–30 minutes via your chosen channel.",
      },
    ],
  };

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#101D2C]">
            {dict.pages.faqTitle}
          </h1>
          <p className="text-base text-[#222831]/75">{dict.pages.faqSub}</p>
        </div>

        <div className="space-y-4">
          {items[locale].map((item) => (
            <div
              key={item.q}
              className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-2 shadow-sm"
            >
              <div className="flex items-start gap-3">
                <HelpCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#C6A66B]" />
                <h2 className="font-display text-lg font-semibold text-[#101D2C]">{item.q}</h2>
              </div>
              <p className="pl-8 text-sm leading-relaxed text-[#222831]/80">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
