import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { DEFAULT_HERO_BANNER, DEFAULT_SITE_SETTINGS } from "@/lib/data/defaults";
import { requireStaff } from "@/lib/auth/session";
import { loadDemoStore } from "@/lib/data/demo-loader";
import type {
  ActivityLogRecord,
  AppRole,
  BannerRecord,
  BranchCode,
  CategoryRecord,
  CrmRole,
  CustomerRecord,
  DestinationRecord,
  PageRecord,
  RequestNoteRecord,
  RequestRecord,
  ReviewRecord,
  SiteSettingsMap,
  StaffUserRecord,
  TourRecord,
  VisitorEventRecord,
} from "@/types/database";

export interface GeoAnalyticsSummary {
  migrationPending: boolean;
  totalVisits30d: number;
  topCountries: { code: string; name: string; count: number }[];
  topRegions: { label: string; countryCode: string; count: number }[];
  byLocale: { locale: string; count: number }[];
  byDevice: { desktop: number; mobile: number };
}

function aggregateGeoEvents(
  events: VisitorEventRecord[],
  migrationPending: boolean
): GeoAnalyticsSummary {
  const countryMap = new Map<string, { code: string; name: string; count: number }>();
  const regionMap = new Map<string, { label: string; countryCode: string; count: number }>();
  const localeMap = new Map<string, number>();
  let desktop = 0;
  let mobile = 0;

  for (const ev of events) {
    const code = ev.country_code || "UNKNOWN";
    const cName = ev.country_name || code;
    const prevC = countryMap.get(code);
    countryMap.set(code, { code, name: cName, count: (prevC?.count ?? 0) + 1 });

    const regionLabel = [ev.city, ev.region].filter(Boolean).join(", ") || cName;
    const regKey = `${code}:${regionLabel}`;
    const prevR = regionMap.get(regKey);
    regionMap.set(regKey, {
      label: regionLabel,
      countryCode: code,
      count: (prevR?.count ?? 0) + 1,
    });

    if (ev.locale) {
      localeMap.set(ev.locale.toUpperCase(), (localeMap.get(ev.locale.toUpperCase()) ?? 0) + 1);
    }
    if (ev.device_type === "mobile") mobile += 1;
    else desktop += 1;
  }

  return {
    migrationPending,
    totalVisits30d: events.length,
    topCountries: Array.from(countryMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6),
    topRegions: Array.from(regionMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 8),
    byLocale: Array.from(localeMap.entries())
      .map(([locale, count]) => ({ locale, count }))
      .sort((a, b) => b.count - a.count),
    byDevice: { desktop, mobile },
  };
}

export async function getAdminDashboardData() {
  await requireStaff();

  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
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
      geoAnalytics: aggregateGeoEvents([], false),
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) throw new Error("Supabase unavailable");

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const [
    totalToursRes,
    publishedToursRes,
    draftToursRes,
    totalRequestsRes,
    newRequestsRes,
    inProgressRequestsRes,
    completedRequestsRes,
    recentToursRes,
    recentRequestsRes,
    chartRequestsRes,
    popularDestRes,
    visitorEventsRes,
  ] = await Promise.all([
    supabase.from("tours").select("*", { count: "exact", head: true }),
    supabase.from("tours").select("*", { count: "exact", head: true }).eq("status", "published"),
    supabase.from("tours").select("*", { count: "exact", head: true }).eq("status", "draft"),
    supabase.from("requests").select("*", { count: "exact", head: true }),
    supabase.from("requests").select("*", { count: "exact", head: true }).eq("status", "new"),
    supabase
      .from("requests")
      .select("*", { count: "exact", head: true })
      .in("status", ["contacted", "in_progress", "offer_sent", "confirmed"]),
    supabase.from("requests").select("*", { count: "exact", head: true }).eq("status", "completed"),
    supabase
      .from("tours")
      .select("id, slug, base_price, currency, status, created_at, tour_translations(locale, title)")
      .order("created_at", { ascending: false })
      .limit(5),
    supabase
      .from("requests")
      .select("id, reference_code, full_name, phone, company_name, status, created_at")
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("requests")
      .select("id, created_at")
      .gte("created_at", sevenDaysAgo.toISOString()),
    supabase
      .from("destinations")
      .select("id, slug, country_code, destination_translations(locale, name)")
      .eq("is_popular", true)
      .order("sort_order", { ascending: true })
      .limit(5),
    // ponytail: 30-day event slice capped at 2000 rows in memory; move to SQL GROUP BY RPC if daily traffic exceeds 10k visits
    supabase
      .from("visitor_events")
      .select("id, country_code, country_name, region, city, locale, path, device_type, referrer_host, created_at")
      .gte("created_at", thirtyDaysAgo.toISOString())
      .order("created_at", { ascending: false })
      .limit(2000),
  ]);

  const visitorEvents = (visitorEventsRes.data as VisitorEventRecord[] | null) ?? [];
  const geoMigrationPending = Boolean(visitorEventsRes.error);

  return {
    stats: {
      totalTours: totalToursRes.count ?? 0,
      publishedTours: publishedToursRes.count ?? 0,
      draftTours: draftToursRes.count ?? 0,
      totalRequests: totalRequestsRes.count ?? 0,
      newRequests: newRequestsRes.count ?? 0,
      inProgressRequests: inProgressRequestsRes.count ?? 0,
      completedRequests: completedRequestsRes.count ?? 0,
    },
    recentRequests: (recentRequestsRes.data as RequestRecord[] | null) ?? [],
    recentTours: (recentToursRes.data as TourRecord[] | null) ?? [],
    popularDestinations: (popularDestRes.data as DestinationRecord[] | null) ?? [],
    allRequestsForChart: (chartRequestsRes.data as RequestRecord[] | null) ?? [],
    geoAnalytics: aggregateGeoEvents(visitorEvents, geoMigrationPending),
  };
}

export async function getAdminTours(): Promise<TourRecord[]> {
  await requireStaff(["admin", "content_manager", "manager"]);

  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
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
    .order("created_at", { ascending: false })
    .limit(300);

  return (data as TourRecord[] | null) ?? [];
}

export async function getAdminTourById(id: string): Promise<TourRecord | null> {
  await requireStaff(["admin", "content_manager"]);

  if (!isSupabaseConfigured()) {
    return (await loadDemoStore()).tours.find((t) => t.id === id) ?? null;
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
    return (await loadDemoStore()).destinations;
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
    return (await loadDemoStore()).categories;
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
    const store = await loadDemoStore();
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
      .order("created_at", { ascending: false })
      .limit(500),
    supabase
      .from("request_notes")
      .select("*, author:users(full_name)")
      .order("created_at", { ascending: false })
      .limit(1500),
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

  const managerNameById = new Map<string, string>(
    managers.map((m) => [m.id, m.full_name])
  );

  const normalizedReqs: RequestRecord[] = ((reqs as unknown[]) ?? []).map((r: unknown) => {
    const row = r as RequestRecord & {
      tour?: { slug?: string; tour_translations?: { locale: string; title: string }[] } | null;
    };
    const tourTitle =
      row.tour?.tour_translations?.find((t) => t.locale === "ru")?.title ??
      row.tour?.tour_translations?.[0]?.title ??
      null;
    return {
      ...row,
      tour_title: tourTitle,
      tour_slug: row.tour?.slug ?? null,
      assigned_to_name: row.assigned_to ? (managerNameById.get(row.assigned_to) ?? null) : null,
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
    const store = await loadDemoStore();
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
    supabase
      .from("customers")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(500),
    supabase
      .from("requests")
      .select("customer_id")
      .not("customer_id", "is", null)
      .limit(2000),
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
    return (await loadDemoStore()).reviews;
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  const { data } = await supabase
    .from("reviews")
    .select("*, reviews_translations(*)")
    .order("created_at", { ascending: false })
    .limit(200);

  return (data as ReviewRecord[] | null) ?? [];
}

export async function getAdminContentData(): Promise<{
  banner: BannerRecord;
  settings: SiteSettingsMap;
  aboutPage: PageRecord | null;
}> {
  await requireStaff(["admin", "content_manager"]);

  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
    return {
      banner: store.banner,
      settings: store.settings,
      aboutPage: store.pages.find((p) => p.slug === "about") ?? null,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return { banner: DEFAULT_HERO_BANNER, settings: DEFAULT_SITE_SETTINGS, aboutPage: null };
  }

  const [{ data: banner }, { data: settingsRows }, { data: aboutPage }] = await Promise.all([
    supabase.from("banners").select("*").eq("key", "hero_main").maybeSingle(),
    supabase.from("site_settings").select("key, value"),
    supabase.from("pages").select("*, page_translations(*)").eq("slug", "about").maybeSingle(),
  ]);

  const mapped: Record<string, unknown> = {};
  for (const r of settingsRows ?? []) mapped[r.key] = r.value;

  return {
    banner: (banner as BannerRecord | null) ?? DEFAULT_HERO_BANNER,
    settings: {
      brand: (mapped.brand as SiteSettingsMap["brand"]) ?? DEFAULT_SITE_SETTINGS.brand,
      contacts: (mapped.contacts as SiteSettingsMap["contacts"]) ?? DEFAULT_SITE_SETTINGS.contacts,
    },
    aboutPage: (aboutPage as PageRecord | null) ?? null,
  };
}

export async function getAdminUsersAndLogs(): Promise<{
  users: StaffUserRecord[];
  logs: ActivityLogRecord[];
  crmMigrationPending: boolean;
}> {
  await requireStaff(["admin"]);

  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
    return { users: store.staffUsers, logs: store.activityLogs, crmMigrationPending: false };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { users: [], logs: [], crmMigrationPending: false };

  const [extUsersRes, userRolesRes, logsRes] = await Promise.all([
    supabase
      .from("users")
      .select(
        "id, email, full_name, phone, is_active, crm_enabled, crm_role, branch_code, can_export_crm, created_at"
      )
      .order("created_at", { ascending: false }),
    supabase.from("user_roles").select("user_id, role"),
    supabase
      .from("activity_logs")
      .select("*, actor:users(full_name)")
      .order("created_at", { ascending: false })
      .limit(50),
  ]);

  let crmMigrationPending = false;
  let usersData = extUsersRes.data as unknown[] | null;

  if (extUsersRes.error) {
    crmMigrationPending = true;
    const legacyRes = await supabase
      .from("users")
      .select("id, email, full_name, phone, is_active, created_at")
      .order("created_at", { ascending: false });
    usersData = legacyRes.data as unknown[] | null;
  }

  const roleByUserId = new Map<string, AppRole>();
  for (const r of (userRolesRes.data as { user_id: string; role: AppRole }[] | null) ?? []) {
    roleByUserId.set(r.user_id, r.role);
  }

  const mappedUsers: StaffUserRecord[] = (usersData ?? []).map((u: unknown) => {
    const row = u as Record<string, unknown>;
    const id = String(row.id);
    const role = roleByUserId.get(id) ?? null;
    const defaultCrmEnabled = role === "admin" || role === "manager";
    const defaultCrmRole: CrmRole =
      role === "admin" ? "director" : role === "manager" ? "manager" : "none";
    return {
      id,
      email: String(row.email),
      full_name: String(row.full_name),
      phone: (row.phone as string | null) ?? null,
      is_active: Boolean(row.is_active),
      role,
      crm_enabled:
        typeof row.crm_enabled === "boolean" ? row.crm_enabled : defaultCrmEnabled,
      crm_role: (row.crm_role as CrmRole | undefined) ?? defaultCrmRole,
      branch_code:
        (row.branch_code as BranchCode | undefined) ??
        (role === "admin" ? "all" : "tashkent"),
      can_export_crm:
        typeof row.can_export_crm === "boolean"
          ? row.can_export_crm
          : role === "admin",
      created_at: String(row.created_at),
    };
  });

  const mappedLogs: ActivityLogRecord[] = ((logsRes.data as unknown[]) ?? []).map((l: unknown) => {
    const row = l as ActivityLogRecord & { actor?: { full_name?: string } };
    return {
      ...row,
      actor_name: row.actor?.full_name ?? null,
    };
  });

  return { users: mappedUsers, logs: mappedLogs, crmMigrationPending };
}
