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
}

export function HeroSearchForm({
  locale,
  dict,
  destinations,
  categories,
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

  return (
    <form
      onSubmit={handleSearch}
      className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-white/20 bg-[#F8F7F3]/95 p-3 sm:p-4 shadow-2xl backdrop-blur-md md:grid-cols-4"
    >
      <div className="text-left">
        <label className="mb-1 block px-1 text-[11px] font-semibold uppercase tracking-wider text-[#222831]/60">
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

      <div className="text-left">
        <label className="mb-1 block px-1 text-[11px] font-semibold uppercase tracking-wider text-[#222831]/60">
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

      <div className="text-left">
        <label className="mb-1 block px-1 text-[11px] font-semibold uppercase tracking-wider text-[#222831]/60">
          {dict.hero.searchDuration}
        </label>
        <Select value={duration} onChange={(e) => setDuration(e.target.value)}>
          <option value="">{dict.hero.anyDuration}</option>
          <option value="short">{dict.hero.shortStay}</option>
          <option value="medium">{dict.hero.mediumStay}</option>
          <option value="long">{dict.hero.longStay}</option>
        </Select>
      </div>

      <div className="flex items-end">
        <Button type="submit" variant="gold" size="md" className="w-full h-11">
          <Search className="h-4 w-4" />
          {dict.hero.searchButton}
        </Button>
      </div>
    </form>
  );
}
