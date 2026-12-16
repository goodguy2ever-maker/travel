import Link from "next/link";
import { Compass, Mail, MapPin, Phone, Send } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale, SiteSettingsMap } from "@/types/database";

interface SiteFooterProps {
  locale: Locale;
  dict: Dictionary;
  settings: SiteSettingsMap;
}

export function SiteFooter({ locale, dict, settings }: SiteFooterProps) {
  const address =
    locale === "uz"
      ? settings.contacts.address_uz
      : locale === "en"
        ? settings.contacts.address_en
        : settings.contacts.address_ru;

  const tagline =
    locale === "uz"
      ? settings.brand.tagline_uz
      : locale === "en"
        ? settings.brand.tagline_en
        : settings.brand.tagline_ru;

  return (
    <footer className="mt-auto bg-[#101D2C] text-[#F8F7F3]">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <Link href={`/${locale}`} className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6A66B] text-[#101D2C]">
                <Compass className="h-5 w-5" />
              </span>
              <span className="font-display text-xl font-semibold">
                {settings.brand.name}
              </span>
            </Link>
            <p className="text-sm leading-relaxed text-[#F8F7F3]/70">{tagline}</p>
            <p className="text-xs leading-relaxed text-[#C6A66B]/90">
              {dict.footer.noAutoPayNote}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#C6A66B]">
              {dict.footer.navigation}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F8F7F3]/80">
              <li>
                <Link href={`/${locale}`} className="hover:text-[#C6A66B] transition-colors">
                  {dict.nav.home}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/destinations`} className="hover:text-[#C6A66B] transition-colors">
                  {dict.nav.destinations}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/tours`} className="hover:text-[#C6A66B] transition-colors">
                  {dict.nav.tours}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/corporate`} className="hover:text-[#C6A66B] transition-colors">
                  {dict.nav.corporate}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/about`} className="hover:text-[#C6A66B] transition-colors">
                  {dict.nav.about}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#C6A66B]">
              {dict.footer.legal}
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#F8F7F3]/80">
              <li>
                <Link href={`/${locale}/reviews`} className="hover:text-[#C6A66B] transition-colors">
                  {dict.nav.reviews}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/faq`} className="hover:text-[#C6A66B] transition-colors">
                  {dict.nav.faq}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/contacts`} className="hover:text-[#C6A66B] transition-colors">
                  {dict.nav.contacts}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/privacy`} className="hover:text-[#C6A66B] transition-colors">
                  {dict.footer.privacy}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}/terms`} className="hover:text-[#C6A66B] transition-colors">
                  {dict.footer.terms}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.15em] text-[#C6A66B]">
              {dict.footer.contacts}
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#F8F7F3]/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A66B]" />
                <span>{address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#C6A66B]" />
                <a href={`tel:${settings.contacts.phone.replace(/\s+/g, "")}`} className="hover:text-[#C6A66B]">
                  {settings.contacts.phone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#C6A66B]" />
                <a href={`mailto:${settings.contacts.email}`} className="hover:text-[#C6A66B]">
                  {settings.contacts.email}
                </a>
              </li>
              <li className="flex items-center gap-3 pt-2">
                <a
                  href={settings.contacts.telegram}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs hover:border-[#C6A66B] hover:text-[#C6A66B] transition-colors"
                >
                  <Send className="h-3.5 w-3.5" />
                  Telegram
                </a>
                <a
                  href={settings.contacts.whatsapp}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs hover:border-[#C6A66B] hover:text-[#C6A66B] transition-colors"
                >
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 text-xs text-[#F8F7F3]/55 sm:flex-row">
          <p>
            © {new Date().getFullYear()} {settings.brand.name}. {dict.footer.rights}
          </p>
          <p>B2C &amp; B2B Travel Platform • RU / UZ / EN</p>
        </div>
      </div>
    </footer>
  );
}
