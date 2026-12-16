"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Compass, Menu, X, Globe, Sparkles } from "lucide-react";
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
    { href: `/${locale}`, label: dict.nav.home },
    { href: `/${locale}/destinations`, label: dict.nav.destinations },
    { href: `/${locale}/tours`, label: dict.nav.tours },
    { href: `/${locale}/corporate`, label: dict.nav.corporate },
    { href: `/${locale}/about`, label: dict.nav.about },
    { href: `/${locale}/contacts`, label: dict.nav.contacts },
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
      <header className="sticky top-0 z-40 border-b border-[#101D2C]/10 bg-[#F8F7F3]/92 backdrop-blur-md">
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <Link
            href={`/${locale}`}
            className="flex items-center gap-2.5 text-[#101D2C] group"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#101D2C] text-[#C6A66B] transition-transform duration-200 group-hover:scale-105">
              <Compass className="h-5 w-5" />
            </span>
            <div className="leading-tight">
              <span className="font-display text-lg font-semibold tracking-tight block">
                {settings.brand.name}
              </span>
              <span className="text-[11px] uppercase tracking-[0.16em] text-[#222831]/60 hidden sm:block">
                Travel Concierge
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-7" aria-label="Main navigation">
            {navItems.map((item) => {
              const active =
                item.href === `/${locale}`
                  ? pathname === `/${locale}`
                  : pathname?.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`text-sm font-medium transition-colors ${
                    active
                      ? "text-[#101D2C] underline decoration-[#C6A66B] decoration-2 underline-offset-8"
                      : "text-[#222831]/75 hover:text-[#101D2C]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            {/* Language Switcher */}
            <div
              className="hidden sm:flex items-center rounded-lg border border-[#101D2C]/12 bg-white/80 p-0.5"
              role="group"
              aria-label="Language switcher"
            >
              <Globe className="ml-2 mr-1 h-3.5 w-3.5 text-[#222831]/50" />
              {LOCALES.map((loc) => (
                <Link
                  key={loc}
                  href={buildLocaleHref(loc)}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                    locale === loc
                      ? "bg-[#101D2C] text-[#F8F7F3]"
                      : "text-[#222831]/70 hover:text-[#101D2C]"
                  }`}
                >
                  {LOCALE_LABELS[loc].code}
                </Link>
              ))}
            </div>

            <Button
              variant="gold"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={() => setModalOpen(true)}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {dict.nav.pickTour}
            </Button>

            <button
              type="button"
              className="inline-flex lg:hidden h-10 w-10 items-center justify-center rounded-lg border border-[#101D2C]/15 text-[#101D2C]"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-[#101D2C]/10 bg-[#F8F7F3] px-4 pb-6 pt-4 space-y-4">
            <nav className="flex flex-col space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-[#101D2C] hover:bg-[#E9EAEC]/60"
                >
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="flex items-center justify-between pt-2 border-t border-[#101D2C]/10">
              <div className="flex items-center gap-1.5">
                {LOCALES.map((loc) => (
                  <Link
                    key={loc}
                    href={buildLocaleHref(loc)}
                    onClick={() => setMobileOpen(false)}
                    className={`rounded-md px-3 py-1.5 text-xs font-semibold ${
                      locale === loc
                        ? "bg-[#101D2C] text-[#F8F7F3]"
                        : "bg-white border border-[#101D2C]/15 text-[#101D2C]"
                    }`}
                  >
                    {LOCALE_LABELS[loc].code}
                  </Link>
                ))}
              </div>
              <Button
                variant="gold"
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
