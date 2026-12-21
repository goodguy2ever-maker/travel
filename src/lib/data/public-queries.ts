import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { DEFAULT_HERO_BANNER, DEFAULT_SITE_SETTINGS } from "./defaults";
import { pickTranslation } from "@/lib/i18n/config";

async function loadDemoStore() {
  const { getDemoStore } = await import("./demo-store");
  return getDemoStore();
}
import type {
  BannerRecord,
  CategoryRecord,
  DestinationRecord,
  Locale,
  PageRecord,
  ReviewRecord,
  SiteSettingsMap,
  TourRecord,
} from "@/types/database";

export interface TourCatalogFilters {
  locale: Locale;
  q?: string;
  countrySlug?: string;
  city?: string;
  categorySlug?: string;
  minPrice?: number;
  maxPrice?: number;
  duration?: "short" | "medium" | "long" | "";
  sort?: "popular" | "price_asc" | "price_desc" | "newest";
  specialOnly?: boolean;
  featuredOnly?: boolean;
}

const fetchCachedSiteSettings = unstable_cache(
  async (): Promise<SiteSettingsMap> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return DEFAULT_SITE_SETTINGS;

    const { data } = await supabase.from("site_settings").select("key, value");
    if (!data || data.length === 0) return DEFAULT_SITE_SETTINGS;

    const mapped: Record<string, unknown> = {};
    for (const row of data) {
      mapped[row.key] = row.value;
    }

    return {
      brand: (mapped.brand as SiteSettingsMap["brand"]) ?? DEFAULT_SITE_SETTINGS.brand,
      contacts: (mapped.contacts as SiteSettingsMap["contacts"]) ?? DEFAULT_SITE_SETTINGS.contacts,
    };
  },
  ["public-site-settings"],
  { revalidate: 60, tags: ["cms"] }
);

export const getSiteSettings = cache(async (): Promise<SiteSettingsMap> => {
  if (!isSupabaseConfigured()) {
    return (await loadDemoStore()).settings;
  }
  return fetchCachedSiteSettings();
});

const fetchCachedHeroBanner = unstable_cache(
  async (): Promise<BannerRecord | null> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return null;

    const { data } = await supabase
      .from("banners")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true })
      .limit(1)
      .maybeSingle();

    return (data as BannerRecord | null) ?? null;
  },
  ["public-hero-banner"],
  { revalidate: 60, tags: ["cms"] }
);

export const getHeroBanner = cache(async (): Promise<BannerRecord> => {
  if (!isSupabaseConfigured()) {
    return (await loadDemoStore()).banner;
  }
  return (await fetchCachedHeroBanner()) ?? DEFAULT_HERO_BANNER;
});

const fetchCachedCategories = unstable_cache(
  async (): Promise<CategoryRecord[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    const { data } = await supabase
      .from("categories")
      .select("*, category_translations(*)")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });

    return (data as CategoryRecord[] | null) ?? [];
  },
  ["public-categories"],
  { revalidate: 60, tags: ["categories"] }
);

export const getCategories = cache(async (): Promise<CategoryRecord[]> => {
  if (!isSupabaseConfigured()) {
    return (await loadDemoStore()).categories.filter((c) => c.is_active);
  }
  return fetchCachedCategories();
});

const fetchCachedDestinations = unstable_cache(
  async (): Promise<(DestinationRecord & { tours_count: number })[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    const [{ data: dests }, { data: tours }] = await Promise.all([
      supabase
        .from("destinations")
        .select("*, destination_translations(*)")
        .eq("is_published", true)
        .order("sort_order", { ascending: true }),
      supabase.from("tours").select("id, destination_id").eq("status", "published"),
    ]);

    const counts = new Map<string, number>();
    for (const t of tours ?? []) {
      if (t.destination_id) {
        counts.set(t.destination_id, (counts.get(t.destination_id) ?? 0) + 1);
      }
    }

    return ((dests as DestinationRecord[] | null) ?? []).map((d) => ({
      ...d,
      tours_count: counts.get(d.id) ?? 0,
    }));
  },
  ["public-destinations"],
  { revalidate: 60, tags: ["destinations", "tours"] }
);

export const getDestinations = cache(
  async (): Promise<(DestinationRecord & { tours_count: number })[]> => {
    if (!isSupabaseConfigured()) {
      const store = await loadDemoStore();
      const publishedTours = store.tours.filter((t) => t.status === "published");
      return store.destinations
        .filter((d) => d.is_published)
        .sort((a, b) => a.sort_order - b.sort_order)
        .map((d) => ({
          ...d,
          tours_count: publishedTours.filter((t) => t.destination_id === d.id).length,
        }));
    }

    return fetchCachedDestinations();
  }
);

const fetchCachedDestinationBySlug = unstable_cache(
  async (slug: string): Promise<DestinationRecord | null> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return null;

    const { data } = await supabase
      .from("destinations")
      .select("*, destination_translations(*)")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    return (data as DestinationRecord | null) ?? null;
  },
  ["public-destination-by-slug"],
  { revalidate: 60, tags: ["destinations"] }
);

export const getDestinationBySlug = cache(async (slug: string): Promise<DestinationRecord | null> => {
  if (!isSupabaseConfigured()) {
    return (
      (await loadDemoStore()).destinations.find((d) => d.slug === slug && d.is_published) ?? null
    );
  }
  return fetchCachedDestinationBySlug(slug);
});

const fetchCachedPublishedTours = unstable_cache(
  async (): Promise<TourRecord[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    const { data } = await supabase
      .from("tours")
      .select(
        `
        id, slug, destination_id, category_id, tour_type, travel_type,
        base_price, old_price, currency, price_type, days, nights,
        start_date, end_date, available_seats, min_group_size, max_group_size,
        guaranteed_departures, status, is_featured, is_special_offer,
        sort_order, popularity_score, created_at, updated_at,
        tour_translations(locale, title, short_description, city, seo_title, seo_description),
        tour_images(id, url, is_main, sort_order, alt_ru, alt_uz, alt_en),
        destination:destinations(id, slug, country_code, destination_translations(locale, name)),
        category:categories(id, slug, icon, category_translations(locale, name))
      `
      )
      .eq("status", "published")
      .order("sort_order", { ascending: true });

    return (data as TourRecord[] | null) ?? [];
  },
  ["public-published-tours"],
  { revalidate: 60, tags: ["tours"] }
);

export async function getPublishedTours(filters: TourCatalogFilters): Promise<TourRecord[]> {
  let tours: TourRecord[] = [];

  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
    tours = store.tours
      .filter((t) => t.status === "published")
      .map((t) => ({
        ...t,
        destination: store.destinations.find((d) => d.id === t.destination_id) ?? null,
        category: store.categories.find((c) => c.id === t.category_id) ?? null,
      }));
  } else {
    tours = await fetchCachedPublishedTours();
  }

  // Apply rich filters uniformly
  const qLower = filters.q?.trim().toLowerCase();
  const cityLower = filters.city?.trim().toLowerCase();

  let filtered = tours.filter((tour) => {
    if (filters.featuredOnly && !tour.is_featured) return false;
    if (filters.specialOnly && !tour.is_special_offer) return false;
    if (filters.countrySlug && tour.destination?.slug !== filters.countrySlug) return false;
    if (filters.categorySlug && tour.category?.slug !== filters.categorySlug) return false;
    if (typeof filters.minPrice === "number" && tour.base_price < filters.minPrice) return false;
    if (typeof filters.maxPrice === "number" && tour.base_price > filters.maxPrice) return false;

    if (filters.duration === "short" && tour.days > 4) return false;
    if (filters.duration === "medium" && (tour.days < 5 || tour.days > 7)) return false;
    if (filters.duration === "long" && tour.days < 8) return false;

    const tr = pickTranslation(tour.tour_translations, filters.locale);
    if (cityLower) {
      const cityVal = (tr?.city ?? "").toLowerCase();
      if (!cityVal.includes(cityLower)) return false;
    }

    if (qLower) {
      const destTr = pickTranslation(tour.destination?.destination_translations, filters.locale);
      const haystack = [
        tr?.title ?? "",
        tr?.city ?? "",
        tr?.short_description ?? "",
        destTr?.name ?? "",
      ]
        .join(" ")
        .toLowerCase();
      if (!haystack.includes(qLower)) return false;
    }

    return true;
  });

  // Sort
  const sort = filters.sort ?? "popular";
  filtered = [...filtered].sort((a, b) => {
    if (sort === "price_asc") return a.base_price - b.base_price;
    if (sort === "price_desc") return b.base_price - a.base_price;
    if (sort === "newest") {
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    }
    return b.popularity_score - a.popularity_score || a.sort_order - b.sort_order;
  });

  return filtered;
}

const fetchCachedTourBySlug = unstable_cache(
  async (slug: string): Promise<TourRecord | null> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return null;

    const { data } = await supabase
      .from("tours")
      .select(
        `
        *,
        tour_translations(*),
        tour_images(*),
        tour_departures(*),
        destination:destinations(*, destination_translations(*)),
        category:categories(*, category_translations(*))
      `
      )
      .eq("slug", slug)
      .eq("status", "published")
      .maybeSingle();

    return (data as TourRecord | null) ?? null;
  },
  ["public-tour-by-slug"],
  { revalidate: 60, tags: ["tours"] }
);

export const getTourBySlug = cache(async (slug: string): Promise<TourRecord | null> => {
  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
    const found = store.tours.find((t) => t.slug === slug && t.status === "published");
    if (!found) return null;
    return {
      ...found,
      destination: store.destinations.find((d) => d.id === found.destination_id) ?? null,
      category: store.categories.find((c) => c.id === found.category_id) ?? null,
    };
  }
  return fetchCachedTourBySlug(slug);
});

export async function getSimilarTours(tour: TourRecord, locale: Locale): Promise<TourRecord[]> {
  const all = await getPublishedTours({ locale, sort: "popular" });
  return all
    .filter(
      (t) =>
        t.id !== tour.id &&
        (t.destination_id === tour.destination_id || t.category_id === tour.category_id)
    )
    .slice(0, 3);
}

const fetchCachedReviews = unstable_cache(
  async (): Promise<ReviewRecord[]> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return [];

    const { data } = await supabase
      .from("reviews")
      .select("*, reviews_translations(*)")
      .eq("status", "published")
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false });

    return (data as ReviewRecord[] | null) ?? [];
  },
  ["public-reviews"],
  { revalidate: 60, tags: ["reviews"] }
);

export const getPublishedReviews = cache(async (): Promise<ReviewRecord[]> => {
  if (!isSupabaseConfigured()) {
    return (await loadDemoStore()).reviews.filter((r) => r.status === "published");
  }
  return fetchCachedReviews();
});

const fetchCachedPageBySlug = unstable_cache(
  async (slug: string): Promise<PageRecord | null> => {
    const supabase = createPublicSupabaseClient();
    if (!supabase) return null;

    const { data } = await supabase
      .from("pages")
      .select("*, page_translations(*)")
      .eq("slug", slug)
      .eq("is_published", true)
      .maybeSingle();

    return (data as PageRecord | null) ?? null;
  },
  ["public-page-by-slug"],
  { revalidate: 60, tags: ["cms"] }
);

export const getPageBySlug = cache(async (slug: string): Promise<PageRecord | null> => {
  if (!isSupabaseConfigured()) {
    return (await loadDemoStore()).pages.find((p) => p.slug === slug && p.is_published) ?? null;
  }
  return fetchCachedPageBySlug(slug);
});
