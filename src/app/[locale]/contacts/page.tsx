import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getSiteSettings } from "@/lib/data/public-queries";
import { TourRequestForm } from "@/components/public/TourRequestForm";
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
    title: dict.pages.contactsTitle,
    description: dict.pages.contactsSub,
    alternates: buildLocalizedAlternates(locale, "/contacts"),
  };
}

export default async function ContactsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);
  const settings = await getSiteSettings();

  const address =
    locale === "uz"
      ? settings.contacts.address_uz
      : locale === "en"
        ? settings.contacts.address_en
        : settings.contacts.address_ru;

  const hours =
    locale === "uz"
      ? settings.contacts.work_hours_uz
      : locale === "en"
        ? settings.contacts.work_hours_en
        : settings.contacts.work_hours_ru;

  const branches = [
    {
      city: locale === "uz" ? "Farg'ona (Bosh ofis)" : locale === "en" ? "Fergana (Head Office)" : "Фергана (Головной офис)",
      address: locale === "uz" ? "Farobiy ko'chasi, 23V" : locale === "en" ? "23V Farobiy Street" : "ул. Фаробий, 23В",
    },
    {
      city: locale === "uz" ? "Toshkent" : locale === "en" ? "Tashkent" : "Ташкент",
      address: locale === "uz" ? "Bobur ko'chasi, 17" : locale === "en" ? "17 Babur Street" : "ул. Бабура, 17",
    },
    {
      city: locale === "uz" ? "Andijon" : locale === "en" ? "Andijan" : "Андижан",
      address: locale === "uz" ? "Lermontov ko'chasi, 39A" : locale === "en" ? "39A Lermontov Street" : "ул. Лермонтова, 39А",
    },
    {
      city: locale === "uz" ? "Namangan" : locale === "en" ? "Namangan" : "Наманган",
      address: locale === "uz" ? "Hamroh ko'chasi, 64" : locale === "en" ? "64 Khamrokh Street" : "ул. Хамрох, 64",
    },
    {
      city: locale === "uz" ? "Qo'qon" : locale === "en" ? "Kokand" : "Коканд",
      address: locale === "uz" ? "Turkiston ko'chasi, 1" : locale === "en" ? "1 Turkiston Street" : "ул. Туркистон, 1",
    },
    {
      city: locale === "uz" ? "Jizzax" : locale === "en" ? "Jizzakh" : "Джизак",
      address: locale === "uz" ? "Sh. Rashidov ko'chasi" : locale === "en" ? "Sh. Rashidov Street" : "ул. Ш. Рашидова",
    },
  ];

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-3 border-b border-[#E7E1D8] pb-6">
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#222222]">
            {dict.pages.contactsTitle}
          </h1>
          <p className="text-base text-[#5C5852]">{dict.pages.contactsSub}</p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded border border-[#E7E1D8] bg-white p-6 space-y-2">
                <MapPin className="h-5 w-5 text-[#D94436]" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#5C5852]">
                  {dict.pages.officeAddress}
                </h2>
                <p className="text-sm font-medium text-[#222222]">{address}</p>
              </div>

              <div className="rounded border border-[#E7E1D8] bg-white p-6 space-y-2">
                <Clock className="h-5 w-5 text-[#D94436]" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#5C5852]">
                  {dict.pages.workHours}
                </h2>
                <p className="text-sm font-medium text-[#222222]">{hours}</p>
              </div>

              <div className="rounded border border-[#E7E1D8] bg-white p-6 space-y-2">
                <Phone className="h-5 w-5 text-[#D94436]" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#5C5852]">
                  {dict.forms.phone}
                </h2>
                <p className="text-sm font-bold text-[#222222]">{settings.contacts.phone}</p>
                <p className="text-xs text-[#5C5852]">{settings.contacts.phone_secondary}</p>
              </div>

              <div className="rounded border border-[#E7E1D8] bg-white p-6 space-y-2">
                <Mail className="h-5 w-5 text-[#D94436]" />
                <h2 className="text-xs font-bold uppercase tracking-wider text-[#5C5852]">
                  Email &amp; {dict.pages.messengers}
                </h2>
                <p className="text-sm font-medium text-[#222222]">{settings.contacts.email}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={settings.contacts.telegram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded bg-[#F5F1EB] px-2.5 py-1 text-xs font-bold text-[#222222] hover:bg-[#D94436] hover:text-white transition-colors"
                  >
                    <Send className="h-3 w-3" />
                    Telegram
                  </a>
                  <a
                    href={settings.contacts.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded bg-[#F5F1EB] px-2.5 py-1 text-xs font-bold text-[#222222] hover:bg-[#090F43] hover:text-white transition-colors"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>

            {/* 6 Regional Offices */}
            <div className="rounded border border-[#E7E1D8] bg-[#F5F1EB] p-5 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-[#222222]">
                {locale === "uz"
                  ? "O'zbekiston bo'ylab 6 ta ofis"
                  : locale === "en"
                    ? "6 Offices Across Uzbekistan"
                    : "6 офисов по Узбекистану"}
              </h2>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {branches.map((branch) => (
                  <div key={branch.city} className="rounded border border-[#E7E1D8] bg-white px-3.5 py-2.5">
                    <p className="text-xs font-bold text-[#D94436]">{branch.city}</p>
                    <p className="text-xs text-[#222222]">{branch.address}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Embedded location map (Fergana HQ) */}
            <div className="overflow-hidden rounded border border-[#E7E1D8] bg-white">
              <iframe
                title="Dilrabo Travel Fergana HQ Map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=71.7750%2C40.3750%2C71.8050%2C40.3950&layer=mapnik"
                className="h-64 w-full border-0"
                loading="lazy"
              />
            </div>
          </div>

          <div className="lg:col-span-6 rounded border border-[#E7E1D8] bg-[#F5F1EB]/40 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold text-[#222222]">
              {dict.forms.customModalTitle}
            </h2>
            <p className="mt-1 mb-6 text-sm text-[#5C5852]">{dict.forms.customModalSub}</p>
            <TourRequestForm locale={locale} dict={dict} />
          </div>
        </div>
      </div>
    </div>
  );
}
