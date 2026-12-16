import type { Metadata } from "next";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { getSiteSettings } from "@/lib/data/public-queries";
import { TourRequestForm } from "@/components/public/TourRequestForm";
import type { Locale } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale as Locale);
  return { title: dict.pages.contactsTitle, description: dict.pages.contactsSub };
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

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-2xl space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#101D2C]">
            {dict.pages.contactsTitle}
          </h1>
          <p className="text-base text-[#222831]/75">{dict.pages.contactsSub}</p>
        </div>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-2">
                <MapPin className="h-5 w-5 text-[#C6A66B]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#222831]/55">
                  {dict.pages.officeAddress}
                </h2>
                <p className="text-sm font-medium text-[#101D2C]">{address}</p>
              </div>

              <div className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-2">
                <Clock className="h-5 w-5 text-[#C6A66B]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#222831]/55">
                  {dict.pages.workHours}
                </h2>
                <p className="text-sm font-medium text-[#101D2C]">{hours}</p>
              </div>

              <div className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-2">
                <Phone className="h-5 w-5 text-[#C6A66B]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#222831]/55">
                  {dict.forms.phone}
                </h2>
                <p className="text-sm font-semibold text-[#101D2C]">{settings.contacts.phone}</p>
                <p className="text-xs text-[#222831]/65">{settings.contacts.phone_secondary}</p>
              </div>

              <div className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-2">
                <Mail className="h-5 w-5 text-[#C6A66B]" />
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[#222831]/55">
                  Email &amp; {dict.pages.messengers}
                </h2>
                <p className="text-sm font-medium text-[#101D2C]">{settings.contacts.email}</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <a
                    href={settings.contacts.telegram}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-[#F8F7F3] px-2.5 py-1 text-xs font-semibold text-[#101D2C] hover:bg-[#C6A66B]/30"
                  >
                    <Send className="h-3 w-3" />
                    Telegram
                  </a>
                  <a
                    href={settings.contacts.whatsapp}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-md bg-[#F8F7F3] px-2.5 py-1 text-xs font-semibold text-[#101D2C] hover:bg-[#C6A66B]/30"
                  >
                    WhatsApp
                  </a>
                </div>
              </div>
            </div>

            {/* Embedded location map */}
            <div className="overflow-hidden rounded-2xl border border-[#101D2C]/10 bg-white shadow-sm">
              <iframe
                title="Office Location Map"
                src="https://www.openstreetmap.org/export/embed.html?bbox=69.2650%2C41.3050%2C69.2950%2C41.3250&layer=mapnik"
                className="h-72 w-full border-0"
                loading="lazy"
              />
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-[#101D2C]/10 bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="font-display text-2xl font-semibold text-[#101D2C]">
              {dict.forms.customModalTitle}
            </h2>
            <p className="mt-1 mb-6 text-sm text-[#222831]/70">{dict.forms.customModalSub}</p>
            <TourRequestForm locale={locale} dict={dict} />
          </div>
        </div>
      </div>
    </div>
  );
}
