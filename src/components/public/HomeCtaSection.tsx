"use client";

import { useState } from "react";
import { Mail, Phone, Sparkles } from "lucide-react";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale, SiteSettingsMap } from "@/types/database";
import { Button } from "@/components/ui/primitives";
import { InquiryModal } from "./InquiryModal";

interface HomeCtaSectionProps {
  locale: Locale;
  dict: Dictionary;
  settings: SiteSettingsMap;
}

export function HomeCtaSection({ locale, dict, settings }: HomeCtaSectionProps) {
  const [open, setOpen] = useState(false);

  return (
    <section className="py-20 bg-[#F8F7F3]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-[#101D2C] px-6 py-14 sm:px-12 sm:py-16 text-[#F8F7F3] shadow-xl">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7 space-y-4">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold leading-tight">
                {dict.home.ctaTitle}
              </h2>
              <p className="text-base text-[#F8F7F3]/75 max-w-2xl leading-relaxed">
                {dict.home.ctaSub}
              </p>
              <div className="pt-2">
                <Button variant="gold" size="lg" onClick={() => setOpen(true)}>
                  <Sparkles className="h-4 w-4" />
                  {dict.home.ctaButton}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-white/15 bg-white/5 p-6 space-y-4">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6A66B]/20 text-[#C6A66B]">
                  <Phone className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#F8F7F3]/60">
                    {dict.forms.contactPhone}
                  </p>
                  <a
                    href={`tel:${settings.contacts.phone.replace(/\s+/g, "")}`}
                    className="text-base font-semibold hover:text-[#C6A66B]"
                  >
                    {settings.contacts.phone}
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6A66B]/20 text-[#C6A66B]">
                  <Mail className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#F8F7F3]/60">Email</p>
                  <a
                    href={`mailto:${settings.contacts.email}`}
                    className="text-base font-semibold hover:text-[#C6A66B]"
                  >
                    {settings.contacts.email}
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <InquiryModal open={open} onClose={() => setOpen(false)} locale={locale} dict={dict} />
    </section>
  );
}
