"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { pickTranslation } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { CategoryRecord, DestinationRecord, Locale } from "@/types/database";
import { Button, Select } from "@/components/ui/primitives";

interface HeroSearchFormProps {
  locale: Locale;
  dict: Dictionary;
  destinations: DestinationRecord[];
  categories: CategoryRecord[];
  totalToursCount: number;
}

export function HeroSearchForm({
  locale,
  dict,
  destinations,
  categories,
  totalToursCount,
}: HeroSearchFormProps) {
  const router = useRouter();
  const [country, setCountry] = useState("");
  const [category, setCategory] = useState("");
  const [duration, setDuration] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (country) params.set("country", country);
    if (category) params.set("category", category);
    if (duration) params.set("duration", duration);
    const qs = params.toString();
    router.push(`/${locale}/tours${qs ? `?${qs}` : ""}`);
  }

  const widgetTitle =
    locale === "uz"
      ? "Sayohatingizni tanlang:"
      : locale === "en"
        ? "Choose your journey:"
        : "Выберите ваше путешествие:";

  const availableNote =
    locale === "uz"
      ? `${totalToursCount} ta tur tanlash uchun mavjud`
      : locale === "en"
        ? `${totalToursCount} curated tours available`
        : `${totalToursCount} туров доступно к подбору`;

  return (
    <form
      onSubmit={handleSearch}
      className="rounded border border-white/60 bg-white/95 p-5 sm:p-6 shadow-2xl backdrop-blur-md space-y-3.5 text-left"
    >
      <div className="flex items-center justify-between gap-2 border-b border-[#E7E1D8] pb-3">
        <h2 className="font-display text-lg font-bold text-[#222222]">{widgetTitle}</h2>
        <span className="text-[11px] font-semibold text-[#2D7A4F]">{availableNote}</span>
      </div>

      <div>
        <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#666666]">
          {dict.hero.searchDestination}
        </label>
        <Select value={country} onChange={(e) => setCountry(e.target.value)}>
          <option value="">{dict.hero.allDestinations}</option>
          {destinations.map((dest) => {
            const tr = pickTranslation(dest.destination_translations, locale);
            return (
              <option key={dest.id} value={dest.slug}>
                {tr?.name ?? dest.slug}
              </option>
            );
          })}
        </Select>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#666666]">
            {dict.hero.searchCategory}
          </label>
          <Select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">{dict.hero.allCategories}</option>
            {categories.map((cat) => {
              const tr = pickTranslation(cat.category_translations, locale);
              return (
                <option key={cat.id} value={cat.slug}>
                  {tr?.name ?? cat.slug}
                </option>
              );
            })}
          </Select>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-[#666666]">
            {dict.hero.searchDuration}
          </label>
          <Select value={duration} onChange={(e) => setDuration(e.target.value)}>
            <option value="">{dict.hero.anyDuration}</option>
            <option value="short">{dict.hero.shortStay}</option>
            <option value="medium">{dict.hero.mediumStay}</option>
            <option value="long">{dict.hero.longStay}</option>
          </Select>
        </div>
      </div>

      <Button type="submit" variant="gold" size="lg" className="w-full">
        <Search className="h-4 w-4" />
        {dict.hero.searchButton}
      </Button>
    </form>
  );
}
