"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check, Compass, Globe, Menu, Phone, Star, X } from "lucide-react";
import { LOCALES, LOCALE_LABELS } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale, SiteSettingsMap } from "@/types/database";
import { Button } from "@/components/ui/primitives";
import { InquiryModal } from "./InquiryModal";

interface SiteHeaderProps {
  locale: Locale;
  dict: Dictionary;
  settings: SiteSettingsMap;
}

export function SiteHeader({ locale, dict, settings }: SiteHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const navItems = [
    { href: `/${locale}/destinations`, label: dict.nav.destinations },
    { href: `/${locale}/tours`, label: dict.nav.tours },
    { href: `/${locale}/corporate`, label: dict.nav.corporate },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/reviews`, label: dict.nav.reviews },
    { href: `/${locale}/contacts`, label: dict.nav.contacts },
  ];

  const uspStrip =
    locale === "uz"
      ? [
          "Kichik guruhlar (2–12 kishi)",
          "Mahalliy ekspert gidlar",
          "Kafolatlangan jo'nash sanalari",
          "O'zbekiston bo'ylab 6 ta filial",
        ]
      : locale === "en"
        ? [
            "Small groups (2–12 guests)",
            "Local scholar guides",
            "Guaranteed departures",
            "6 Dilrabo branches across Uzbekistan",
          ]
        : [
            "Малые группы (2–12 гостей)",
            "Местные эксперты-гиды",
            "Гарантированные выезды",
            "6 филиалов Dilrabo по Узбекистану",
          ];

  function buildLocaleHref(targetLocale: Locale): string {
    if (!pathname) return `/${targetLocale}`;
    const segments = pathname.split("/");
    if (segments.length > 1 && (LOCALES as readonly string[]).includes(segments[1])) {
      segments[1] = targetLocale;
      return segments.join("/") || `/${targetLocale}`;
    }
    return `/${targetLocale}${pathname}`;
  }

  return (
    <>
      {/* Top SKR-style USP Strip */}
      <div className="hidden lg:block border-b border-[#E7E1D8] bg-[#F5F1EB]">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8 text-xs text-[#3A3530]">
          <div className="flex items-center gap-6">
            {uspStrip.map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[#D94436] stroke-[2.5]" />
                <span>{item}</span>
              </span>
            ))}
          </div>
          <div className="flex items-center gap-4 text-[11px] font-medium">
            <span className="inline-flex items-center gap-1 text-[#2D7A4F] font-semibold">
              <Star className="h-3.5 w-3.5 fill-[#2D7A4F] text-[#2D7A4F]" />
              4.9 / 5
            </span>
            <a
              href={`tel:${settings.contacts.phone.replace(/\s+/g, "")}`}
              className="inline-flex items-center gap-1 text-[#222222] hover:text-[#D94436]"
            >
              <Phone className="h-3 w-3 text-[#2D7A4F]" />
              {settings.contacts.phone}
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation Bar */}
      <header className="sticky top-0 z-40 border-b border-[#E7E1D8] bg-white/97 backdrop-blur-md shadow-[0_1px_4px_rgba(0,0,0,0.04)]">
        <div className="mx-auto flex h-[74px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link href={`/${locale}`} className="flex items-center gap-3 group">
            <span className="flex h-11 w-11 items-center justify-center rounded border border-[#E7E1D8] bg-white shadow-sm text-[#D94436] transition-colors group-hover:border-[#D94436]">
              <Compass className="h-6 w-6" />
            </span>
            <div className="leading-tight">
              <span className="font-display text-xl font-bold tracking-tight text-[#D94436] block">
                {settings.brand.name}
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#666666] hidden sm:block">
                booking.dilrabo.com
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-[13px] font-semibold uppercase tracking-wide transition-colors py-2 border-b-2 ${
                    active
                      ? "border-[#D94436] text-[#D94436]"
                      : "border-transparent text-[#222222] hover:text-[#D94436]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-2.5">
            {/* Language Switcher */}
            <div
              className="hidden sm:flex items-center rounded border border-[#D4CEC3] bg-[#F5F1EB] p-0.5"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="ml-1.5 mr-1 h-3.5 w-3.5 text-[#666666]" />
              {LOCALES.map((loc) => (
                <Link
                  key={loc}
                  href={buildLocaleHref(loc)}
                  className={`rounded-sm px-2 py-1 text-[11px] font-bold transition-colors ${
                    locale === loc
                      ? "bg-[#D94436] text-white"
                      : "text-[#444444] hover:text-[#D94436]"
                  }`}
                >
                  {LOCALE_LABELS[loc].code}
                </Link>
              ))}
            </div>

            <Button
              variant="coral"
              size="sm"
              className="hidden sm:inline-flex uppercase tracking-wide text-xs"
              onClick={() => setModalOpen(true)}
            >
              {dict.nav.pickTour}
            </Button>

            <button
              type="button"
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded border border-[#D4CEC3] text-[#222222]"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#E7E1D8] bg-white px-4 pb-6 pt-4 space-y-4">
            <nav className="flex flex-col space-y-1">
              <Link
                href={`/${locale}`}
                onClick={() => setMobileOpen(false)}
                className="rounded px-3 py-2.5 text-sm font-semibold text-[#222222] hover:bg-[#F5F1EB]"
              >
                {dict.nav.home}
              </Link>
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded px-3 py-2.5 text-sm font-semibold text-[#222222] hover:bg-[#F5F1EB]"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center justify-between pt-3 border-t border-[#E7E1D8]">
              <div className="flex items-center gap-1.5">
                {LOCALES.map((loc) => (
                  <Link
                    key={loc}
                    href={buildLocaleHref(loc)}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded px-3 py-1.5 text-xs font-bold ${
                      locale === loc
                        ? "bg-[#D94436] text-white"
                        : "bg-[#F5F1EB] border border-[#D4CEC3] text-[#222222]"
                    }`}
                  >
                    {LOCALE_LABELS[loc].code}
                  </Link>
                ))}
              </div>
              <Button
                variant="coral"
                size="sm"
                onClick={() => {
                  setMobileOpen(false);
                  setModalOpen(true);
                }}
              >
                {dict.nav.pickTour}
              </Button>
            </div>
          </div>
        )}
      </header>

      <InquiryModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        locale={locale}
        dict={dict}
      />
    </>
  );
}
