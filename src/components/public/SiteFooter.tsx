import Link from "next/link";
import { ArrowRight, Compass, Mail, MapPin, Phone, Send, Star } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale, SiteSettingsMap } from "@/types/database";

interface SiteFooterProps {
  locale: Locale;
  dict: Dictionary;
  settings: SiteSettingsMap;
}

export function SiteFooter({ locale, dict, settings }: SiteFooterProps) {
  const branches =
    locale === "uz"
      ? [
          "Farg'ona (Bosh ofis): Farobiy ko'ch., 23V",
          "Toshkent: Bobur ko'ch., 17",
          "Andijon: Lermontov ko'ch., 39A",
          "Namangan: Xamrox ko'ch., 64",
          "Qo'qon: Turkiston ko'ch., 1",
          "Jizzax: Sh. Rashidov ko'ch.",
        ]
      : locale === "en"
        ? [
            "Fergana (HQ): 23V Farobiy St.",
            "Tashkent: 17 Babur St.",
            "Andijan: 39A Lermontov St.",
            "Namangan: 64 Khamrokh St.",
            "Kokand: 1 Turkiston St.",
            "Jizzakh: Rashidov St.",
          ]
        : [
            "Фергана (Главный офис): ул. Фаробий, 23В",
            "Ташкент: ул. Бобура, 17",
            "Андижан: ул. Лермонтова, 39А",
            "Наманган: ул. Хамрох, 64",
            "Коканд: ул. Туркистон, 1",
            "Джизак: ул. Ш. Рашидова",
          ];

  const tagline =
    locale === "uz"
      ? settings.brand.tagline_uz
      : locale === "en"
        ? settings.brand.tagline_en
        : settings.brand.tagline_ru;

  return (
    <footer className="mt-auto border-t border-[#E7E1D8] bg-[#FAF8F5] text-[#222222]">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Top brand & trust bar */}
        <div className="flex flex-col gap-6 pb-10 border-b border-[#E7E1D8] md:flex-row md:items-center md:justify-between">
          <div className="space-y-1.5">
            <Link href={`/${locale}`} className="inline-flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded border border-[#E7E1D8] bg-white text-[#D94436]">
                <Compass className="h-5 w-5" />
              </span>
              <span className="font-display text-2xl font-bold text-[#D94436]">
                {settings.brand.name}
              </span>
            </Link>
            <p className="text-xs text-[#666666]">{tagline}</p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2 rounded bg-[#F5F1EB] px-4 py-2 border border-[#E7E1D8]">
              <Star className="h-4 w-4 fill-[#2D7A4F] text-[#2D7A4F]" />
              <span className="text-sm font-bold text-[#222222]">4.9 / 5</span>
              <span className="text-xs text-[#666666]">Verified Guest Rating</span>
            </div>
            <Link
              href={`/${locale}/tours`}
              className="inline-flex h-10 items-center gap-2 rounded bg-[#D94436] px-5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#bf372a]"
            >
              {dict.home.allTours}
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* SKR-style 4 columns with warm-sand section header bars */}
        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="rounded-sm bg-[#EBE4D8] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#3A3530]">
              {dict.footer.navigation}
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-[#444444]">
              <li>
                <Link href={`/${locale}`} className="hover:text-[#D94436]">
                  {dict.nav.home}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/destinations`} className="hover:text-[#D94436]">
                  {dict.nav.destinations}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/tours`} className="hover:text-[#D94436]">
                  {dict.nav.tours}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/corporate`} className="hover:text-[#D94436]">
                  {dict.nav.corporate}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/about`} className="hover:text-[#D94436]">
                  {dict.nav.about}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="rounded-sm bg-[#EBE4D8] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#3A3530]">
              {dict.footer.legal}
            </div>
            <ul className="mt-4 space-y-2.5 text-sm text-[#444444]">
              <li>
                <Link href={`/${locale}/reviews`} className="hover:text-[#D94436]">
                  {dict.nav.reviews}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/faq`} className="hover:text-[#D94436]">
                  {dict.nav.faq}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/contacts`} className="hover:text-[#D94436]">
                  {dict.nav.contacts}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/privacy`} className="hover:text-[#D94436]">
                  {dict.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/terms`} className="hover:text-[#D94436]">
                  {dict.footer.terms}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <div className="rounded-sm bg-[#EBE4D8] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#3A3530]">
              {locale === "uz" ? "Filiallar" : locale === "en" ? "Branch Offices" : "Филиалы"}
            </div>
            <ul className="mt-4 space-y-2 text-xs text-[#444444]">
              {branches.map((b) => (
                <li key={b} className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#D94436]" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="rounded-sm bg-[#EBE4D8] px-3 py-2 text-xs font-bold uppercase tracking-wider text-[#3A3530]">
              {dict.footer.contacts}
            </div>
            <ul className="mt-4 space-y-3 text-sm text-[#444444]">
              <li className="flex items-center gap-2 font-semibold text-[#2D7A4F]">
                <Phone className="h-4 w-4 shrink-0" />
                <a href={`tel:${settings.contacts.phone.replace(/\s+/g, "")}`}>
                  {settings.contacts.phone}
                </a>
              </li>
              <li className="text-xs text-[#666666]">{settings.contacts.phone_secondary}</li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0 text-[#D94436]" />
                <a href={`mailto:${settings.contacts.email}`} className="hover:text-[#D94436]">
                  {settings.contacts.email}
                </a>
              </li>
              <li className="flex items-center gap-2 pt-1">
                <a
                  href={settings.contacts.telegram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded border border-[#D4CEC3] bg-white px-3 py-1.5 text-xs font-semibold hover:border-[#D94436] hover:text-[#D94436]"
                >
                  <Send className="h-3 w-3" />
                  Telegram
                </a>
                <a
                  href={settings.contacts.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded border border-[#D4CEC3] bg-white px-3 py-1.5 text-xs font-semibold hover:border-[#2D7A4F] hover:text-[#2D7A4F]"
                >
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-[#E7E1D8] pt-6 text-xs text-[#666666] sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.brand.name}. {dict.footer.rights}
          </p>
          <p>{dict.footer.noAutoPayNote}</p>
        </div>
      </div>
    </footer>
  );
}
