import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getDemoStore } from "@/lib/data/demo-store";
import { requireStaff } from "@/lib/auth/session";
import type {
  ActivityLogRecord,
  BannerRecord,
  CategoryRecord,
  CustomerRecord,
  DestinationRecord,
  PageRecord,
  RequestNoteRecord,
  RequestRecord,
  ReviewRecord,
  SiteSettingsMap,
  StaffUserRecord,
  TourRecord,
} from "@/types/database";

export async function getAdminDashboardData() {
  await requireStaff();

  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    return {
      stats: {
        totalTours: store.tours.length,
        publishedTours: store.tours.filter((t) => t.status === "published").length,
        draftTours: store.tours.filter((t) => t.status === "draft").length,
        totalRequests: store.requests.length,
        newRequests: store.requests.filter((r) => r.status === "new").length,
        inProgressRequests: store.requests.filter((r) =>
          ["contacted", "in_progress", "offer_sent", "confirmed"].includes(r.status)
        ).length,
        completedRequests: store.requests.filter((r) => r.status === "completed").length,
      },
      recentRequests: store.requests.slice(0, 6),
      recentTours: store.tours.slice(0, 5),
      popularDestinations: store.destinations.filter((d) => d.is_popular).slice(0, 5),
      allRequestsForChart: store.requests,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) throw new Error("Supabase unavailable");

  const [{ data: tours }, { data: requests }, { data: destinations }] = await Promise.all([
    supabase
      .from("tours")
      .select("id, slug, base_price, currency, status, created_at, tour_translations(locale, title)")
      .order("created_at", { ascending: false }),
    supabase
      .from("requests")
      .select("id, reference_code, full_name, phone, company_name, status, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("destinations")
      .select("id, slug, country_code, destination_translations(locale, name)")
      .eq("is_popular", true)
      .order("sort_order", { ascending: true })
      .limit(5),
  ]);

  const tourList = (tours as TourRecord[] | null) ?? [];
  const reqList = (requests as RequestRecord[] | null) ?? [];

  return {
    stats: {
      totalTours: tourList.length,
      publishedTours: tourList.filter((t) => t.status === "published").length,
      draftTours: tourList.filter((t) => t.status === "draft").length,
      totalRequests: reqList.length,
      newRequests: reqList.filter((r) => r.status === "new").length,
      inProgressRequests: reqList.filter((r) =>
        ["contacted", "in_progress", "offer_sent", "confirmed"].includes(r.status)
      ).length,
      completedRequests: reqList.filter((r) => r.status === "completed").length,
    },
    recentRequests: reqList.slice(0, 6),
    recentTours: tourList.slice(0, 5),
    popularDestinations: ((destinations as DestinationRecord[] | null) ?? []).slice(0, 5),
    allRequestsForChart: reqList,
  };
}

export async function getAdminTours(): Promise<TourRecord[]> {
  await requireStaff(["admin", "content_manager", "manager"]);

  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    return store.tours.map((t) => ({
      ...t,
      destination: store.destinations.find((d) => d.id === t.destination_id) ?? null,
      category: store.categories.find((c) => c.id === t.category_id) ?? null,
    }));
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("tours")
    .select(
      "id, slug, destination_id, category_id, tour_type, travel_type, base_price, old_price, currency, price_type, days, nights, start_date, end_date, available_seats, status, is_featured, is_special_offer, sort_order, popularity_score, created_at, updated_at, tour_translations(locale, title, city), tour_images(id, url, is_main), destination:destinations(id, slug, destination_translations(locale, name)), category:categories(id, slug, category_translations(locale, name))"
    )
    .order("created_at", { ascending: false });

  return (data as TourRecord[] | null) ?? [];
}

export async function getAdminTourById(id: string): Promise<TourRecord | null> {
  await requireStaff(["admin", "content_manager"]);

  if (!isSupabaseConfigured()) {
    return getDemoStore().tours.find((t) => t.id === id) ?? null;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data } = await supabase
    .from("tours")
    .select("*, tour_translations(*), tour_images(*)")
    .eq("id", id)
    .maybeSingle();

  return (data as TourRecord | null) ?? null;
}

export async function getAdminDestinations(): Promise<DestinationRecord[]> {
  await requireStaff(["admin", "content_manager"]);

  if (!isSupabaseConfigured()) {
    return getDemoStore().destinations;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("destinations")
    .select("*, destination_translations(*)")
    .order("sort_order", { ascending: true });

  return (data as DestinationRecord[] | null) ?? [];
}

export async function getAdminCategories(): Promise<CategoryRecord[]> {
  await requireStaff(["admin", "content_manager"]);

  if (!isSupabaseConfigured()) {
    return getDemoStore().categories;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("categories")
    .select("*, category_translations(*)")
    .order("sort_order", { ascending: true });

  return (data as CategoryRecord[] | null) ?? [];
}

export async function getAdminRequests(): Promise<{
  requests: RequestRecord[];
  notesByRequest: Record<string, RequestNoteRecord[]>;
  managers: StaffUserRecord[];
}> {
  await requireStaff(["admin", "manager"]);

  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const notesByRequest: Record<string, RequestNoteRecord[]> = {};
    for (const note of store.requestNotes) {
      notesByRequest[note.request_id] = notesByRequest[note.request_id] ?? [];
      notesByRequest[note.request_id].push(note);
    }
    return {
      requests: store.requests,
      notesByRequest,
      managers: store.staffUsers.filter((u) => u.is_active),
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { requests: [], notesByRequest: {}, managers: [] };

  const [{ data: reqs }, { data: notes }, { data: users }, { data: userRoles }] = await Promise.all([
    supabase
      .from("requests")
      .select("*, tour:tours(slug, tour_translations(locale, title))")
      .order("created_at", { ascending: false }),
    supabase
      .from("request_notes")
      .select("*, author:users(full_name)")
      .order("created_at", { ascending: false }),
    supabase
      .from("users")
      .select("id, email, full_name, phone, is_active, created_at")
      .eq("is_active", true),
    supabase.from("user_roles").select("user_id, role"),
  ]);

  const roleByUserId = new Map<string, StaffUserRecord["role"]>();
  for (const r of (userRoles as { user_id: string; role: StaffUserRecord["role"] }[] | null) ?? []) {
    roleByUserId.set(r.user_id, r.role);
  }

  const notesByRequest: Record<string, RequestNoteRecord[]> = {};
  for (const n of (notes as (RequestNoteRecord & { author?: { full_name?: string } })[] | null) ?? []) {
    notesByRequest[n.request_id] = notesByRequest[n.request_id] ?? [];
    notesByRequest[n.request_id].push({
      ...n,
      author_name: n.author?.full_name ?? null,
    });
  }

  const managers: StaffUserRecord[] = ((users as unknown[]) ?? []).map((u: unknown) => {
    const row = u as Record<string, unknown>;
    const id = String(row.id);
    return {
      id,
      email: String(row.email),
      full_name: String(row.full_name),
      phone: (row.phone as string | null) ?? null,
      is_active: Boolean(row.is_active),
      role: roleByUserId.get(id) ?? null,
      created_at: String(row.created_at),
    };
  });

  const normalizedReqs: RequestRecord[] = ((reqs as unknown[]) ?? []).map((r: unknown) => {
    const row = r as RequestRecord & {
      tour?: { slug?: string; tour_translations?: { locale: string; title: string }[] } | null;
    };
    const tourTitle =
      row.tour?.tour_translations?.find((t) => t.locale === "ru")?.title ??
      row.tour?.tour_translations?.[0]?.title ??
      null;
    const assigned = managers.find((m) => m.id === row.assigned_to);
    return {
      ...row,
      tour_title: tourTitle,
      tour_slug: row.tour?.slug ?? null,
      assigned_to_name: assigned?.full_name ?? null,
    };
  });

  return { requests: normalizedReqs, notesByRequest, managers };
}

export async function getAdminCustomers(): Promise<{
  customers: CustomerRecord[];
  requestCounts: Record<string, number>;
}> {
  await requireStaff(["admin", "manager"]);

  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    const requestCounts: Record<string, number> = {};
    for (const r of store.requests) {
      if (r.customer_id) {
        requestCounts[r.customer_id] = (requestCounts[r.customer_id] ?? 0) + 1;
      }
    }
    return { customers: store.customers, requestCounts };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { customers: [], requestCounts: {} };

  const [{ data: customers }, { data: reqs }] = await Promise.all([
    supabase.from("customers").select("*").order("updated_at", { ascending: false }),
    supabase.from("requests").select("customer_id"),
  ]);

  const requestCounts: Record<string, number> = {};
  for (const r of reqs ?? []) {
    if (r.customer_id) {
      requestCounts[r.customer_id] = (requestCounts[r.customer_id] ?? 0) + 1;
    }
  }

  return {
    customers: (customers as CustomerRecord[] | null) ?? [],
    requestCounts,
  };
}

export async function getAdminReviews(): Promise<ReviewRecord[]> {
  await requireStaff(["admin", "content_manager"]);

  if (!isSupabaseConfigured()) {
    return getDemoStore().reviews;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("reviews")
    .select("*, reviews_translations(*)")
    .order("created_at", { ascending: false });

  return (data as ReviewRecord[] | null) ?? [];
}

export async function getAdminContentData(): Promise<{
  banner: BannerRecord;
  settings: SiteSettingsMap;
  aboutPage: PageRecord | null;
}> {
  await requireStaff(["admin", "content_manager"]);

  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    return {
      banner: store.banner,
      settings: store.settings,
      aboutPage: store.pages.find((p) => p.slug === "about") ?? null,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    const store = getDemoStore();
    return { banner: store.banner, settings: store.settings, aboutPage: null };
  }

  const [{ data: banner }, { data: settingsRows }, { data: aboutPage }] = await Promise.all([
    supabase.from("banners").select("*").eq("key", "hero_main").maybeSingle(),
    supabase.from("site_settings").select("key, value"),
    supabase.from("pages").select("*, page_translations(*)").eq("slug", "about").maybeSingle(),
  ]);

  const store = getDemoStore();
  const mapped: Record<string, unknown> = {};
  for (const r of settingsRows ?? []) mapped[r.key] = r.value;

  return {
    banner: (banner as BannerRecord | null) ?? store.banner,
    settings: {
      brand: (mapped.brand as SiteSettingsMap["brand"]) ?? store.settings.brand,
      contacts: (mapped.contacts as SiteSettingsMap["contacts"]) ?? store.settings.contacts,
    },
    aboutPage: (aboutPage as PageRecord | null) ?? null,
  };
}

export async function getAdminUsersAndLogs(): Promise<{
  users: StaffUserRecord[];
  logs: ActivityLogRecord[];
}> {
  await requireStaff(["admin"]);

  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
    return { users: store.staffUsers, logs: store.activityLogs };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { users: [], logs: [] };

  const [{ data: users }, { data: userRoles }, { data: logs }] = await Promise.all([
    supabase
      .from("users")
      .select("id, email, full_name, phone, is_active, created_at")
      .order("created_at", { ascending: false }),
    supabase.from("user_roles").select("user_id, role"),
    supabase
      .from("activity_logs")
      .select("*, actor:users(full_name)")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  const roleByUserId = new Map<string, StaffUserRecord["role"]>();
  for (const r of (userRoles as { user_id: string; role: StaffUserRecord["role"] }[] | null) ?? []) {
    roleByUserId.set(r.user_id, r.role);
  }

  const mappedUsers: StaffUserRecord[] = ((users as unknown[]) ?? []).map((u: unknown) => {
    const row = u as Record<string, unknown>;
    const id = String(row.id);
    return {
      id,
      email: String(row.email),
      full_name: String(row.full_name),
      phone: (row.phone as string | null) ?? null,
      is_active: Boolean(row.is_active),
      role: roleByUserId.get(id) ?? null,
      created_at: String(row.created_at),
    };
  });

  const mappedLogs: ActivityLogRecord[] = ((logs as unknown[]) ?? []).map((l: unknown) => {
    const row = l as ActivityLogRecord & { actor?: { full_name?: string } };
    return {
      ...row,
      actor_name: row.actor?.full_name ?? null,
    };
  });

  return { users: mappedUsers, logs: mappedLogs };
}
