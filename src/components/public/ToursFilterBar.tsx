"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { pickTranslation } from "@/lib/i18n/config";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { CategoryRecord, DestinationRecord, Locale } from "@/types/database";
import { Button, Input, Select } from "@/components/ui/primitives";

interface ToursFilterBarProps {
  locale: Locale;
  dict: Dictionary;
  destinations: DestinationRecord[];
  categories: CategoryRecord[];
  initial: {
    q: string;
    country: string;
    city: string;
    category: string;
    minPrice: string;
    maxPrice: string;
    duration: string;
    sort: string;
  };
}

export function ToursFilterBar({
  locale,
  dict,
  destinations,
  categories,
  initial,
}: ToursFilterBarProps) {
  const router = useRouter();
  const [state, setState] = useState(initial);

  function applyFilters(nextState = state) {
    const params = new URLSearchParams();
    if (nextState.q.trim()) params.set("q", nextState.q.trim());
    if (nextState.country) params.set("country", nextState.country);
    if (nextState.city.trim()) params.set("city", nextState.city.trim());
    if (nextState.category) params.set("category", nextState.category);
    if (nextState.minPrice) params.set("minPrice", nextState.minPrice);
    if (nextState.maxPrice) params.set("maxPrice", nextState.maxPrice);
    if (nextState.duration) params.set("duration", nextState.duration);
    if (nextState.sort && nextState.sort !== "popular") params.set("sort", nextState.sort);
    const qs = params.toString();
    router.push(`/${locale}/tours${qs ? `?${qs}` : ""}`);
  }

  function handleReset() {
    const empty = {
      q: "",
      country: "",
      city: "",
      category: "",
      minPrice: "",
      maxPrice: "",
      duration: "",
      sort: "popular",
    };
    setState(empty);
    router.push(`/${locale}/tours`);
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        applyFilters();
      }}
      className="rounded-2xl border border-[#101D2C]/10 bg-white p-5 sm:p-6 shadow-sm space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-[#101D2C]">
          <SlidersHorizontal className="h-4 w-4 text-[#C6A66B]" />
          <span>{dict.tour.catalogTitle}</span>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#222831]/65 hover:text-[#101D2C] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          {dict.tour.resetFilters}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#222831]/40" />
          <Input
            className="pl-10"
            placeholder={dict.tour.searchPlaceholder}
            value={state.q}
            onChange={(e) => setState({ ...state, q: e.target.value })}
          />
        </div>

        <Select
          value={state.country}
          onChange={(e) => {
            const next = { ...state, country: e.target.value };
            setState(next);
            applyFilters(next);
          }}
        >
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

        <Input
          placeholder={dict.tour.cityLabel}
          value={state.city}
          onChange={(e) => setState({ ...state, city: e.target.value })}
        />

        <Select
          value={state.category}
          onChange={(e) => {
            const next = { ...state, category: e.target.value };
            setState(next);
            applyFilters(next);
          }}
        >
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

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Input
          type="number"
          min={0}
          placeholder={`${dict.tour.priceRangeLabel} min`}
          value={state.minPrice}
          onChange={(e) => setState({ ...state, minPrice: e.target.value })}
        />
        <Input
          type="number"
          min={0}
          placeholder={`${dict.tour.priceRangeLabel} max`}
          value={state.maxPrice}
          onChange={(e) => setState({ ...state, maxPrice: e.target.value })}
        />

        <Select
          value={state.duration}
          onChange={(e) => {
            const next = { ...state, duration: e.target.value };
            setState(next);
            applyFilters(next);
          }}
        >
          <option value="">{dict.hero.anyDuration}</option>
          <option value="short">{dict.hero.shortStay}</option>
          <option value="medium">{dict.hero.mediumStay}</option>
          <option value="long">{dict.hero.longStay}</option>
        </Select>

        <Select
          value={state.sort}
          onChange={(e) => {
            const next = { ...state, sort: e.target.value };
            setState(next);
            applyFilters(next);
          }}
        >
          <option value="popular">{dict.tour.sortPopular}</option>
          <option value="price_asc">{dict.tour.sortPriceAsc}</option>
          <option value="price_desc">{dict.tour.sortPriceDesc}</option>
          <option value="newest">{dict.tour.sortNewest}</option>
        </Select>

        <Button type="submit" variant="primary" className="w-full">
          {dict.hero.searchButton}
        </Button>
      </div>
    </form>
  );
}
