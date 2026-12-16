import type { Metadata } from "next";
import { getDictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return { title: getDictionary(locale as Locale).pages.privacyTitle };
}

export default async function PrivacyPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 space-y-6 rounded-2xl border border-[#101D2C]/10 bg-white p-8 sm:p-10">
        <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
          {dict.pages.privacyTitle}
        </h1>
        <p className="text-sm leading-relaxed text-[#222831]/80">
          {locale === "uz"
            ? "SilkHorizon Travel mijozlarning shaxsiy ma'lumotlarini (ism, telefon raqami, elektron pochta va sayohat parametrlari) faqat turistik arizalarni ko'rib chiqish va shaxsiy taklif tayyorlash maqsadida qayta ishlaydi."
            : locale === "en"
              ? "SilkHorizon Travel collects contact information (name, phone number, email, and travel preferences) solely to process travel inquiries and prepare personalized proposals."
              : "Агентство SilkHorizon Travel обрабатывает персональные данные клиентов (имя, номер телефона, email и параметры поездки) исключительно для обработки заявок на бронирование и подготовки туристических предложений."}
        </p>
        <p className="text-sm leading-relaxed text-[#222831]/80">
          {locale === "uz"
            ? "Ma'lumotlar himoyalangan serverlarda saqlanadi va uchinchi shaxslarga ruxsatsiz berilmaydi."
            : locale === "en"
              ? "All client records are stored securely with strict role-based access control and are never sold to third parties."
              : "Все данные защищены серверной авторизацией и политиками разграничения доступа (RLS) и не передаются третьим лицам без согласия клиента."}
        </p>
      </div>
    </div>
  );
}
