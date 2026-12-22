"use server";

import { revalidatePath, updateTag } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { DEMO_ADMIN_COOKIE, requireStaff } from "@/lib/auth/session";
import { requestStatusSchema, staffCreateSchema, tourUpsertSchema } from "@/lib/validation/schemas";
import { checkRateLimit, validateImageUpload } from "@/lib/security/rate-limit";
import { slugify } from "@/lib/utils";
import { loadDemoStore } from "@/lib/data/demo-loader";
import { recordActivity } from "@/lib/data/activity";
import { extractDocxParagraphs, parseTourFromDocxLines } from "@/lib/tours/docx-import";
import type {
  AppRole,
  BranchCode,
  CrmRole,
  Locale,
  RequestStatus,
  ReviewStatus,
  TourImageRecord,
  TourRecord,
  TourStatus,
  TourTranslation,
} from "@/types/database";

const PUBLIC_LOCALES = ["ru", "uz", "en"] as const;

function revalidateCatalogPaths() {
  updateTag("tours");
  updateTag("destinations");
  updateTag("categories");
  revalidatePath("/admin");
  revalidatePath("/admin/tours");
  revalidatePath("/admin/destinations");
  revalidatePath("/admin/categories");
  for (const loc of PUBLIC_LOCALES) {
    revalidatePath(`/${loc}`);
    revalidatePath(`/${loc}/tours`);
    revalidatePath(`/${loc}/destinations`);
  }
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
}

function revalidateRequestsPaths() {
  revalidatePath("/admin");
  revalidatePath("/admin/requests");
  revalidatePath("/admin/customers");
}

function revalidateReviewsPaths() {
  updateTag("reviews");
  revalidatePath("/admin");
  revalidatePath("/admin/reviews");
  for (const loc of PUBLIC_LOCALES) {
    revalidatePath(`/${loc}`);
    revalidatePath(`/${loc}/reviews`);
  }
}

function revalidateCmsPaths() {
  updateTag("cms");
  revalidatePath("/admin");
  revalidatePath("/admin/content");
  for (const loc of PUBLIC_LOCALES) {
    revalidatePath(`/${loc}`);
    revalidatePath(`/${loc}/about`);
    revalidatePath(`/${loc}/contacts`);
  }
  revalidatePath("/llms.txt");
}

async function enforceLoginRateLimit(key: string): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  const mem = checkRateLimit(key, 5, 300_000);
  if (!mem.allowed || !isSupabaseConfigured()) return mem;

  try {
    const adminClient = createAdminSupabaseClient();
    if (!adminClient) return mem;
    const { data, error } = await adminClient.rpc("consume_request_rate_limit", {
      p_key: key,
      p_limit: 5,
      p_window_seconds: 300,
    });
    if (error || !Array.isArray(data) || data.length === 0) return mem;
    const row = data[0] as { allowed: boolean; retry_after_seconds: number };
    return {
      allowed: Boolean(row.allowed),
      retryAfterSeconds: Number(row.retry_after_seconds) || 300,
    };
  } catch {
    return mem;
  }
}

// =============================================================================
// AUTHENTICATION
// =============================================================================
export async function loginAdminAction(formData: {
  email?: string;
  password?: string;
  demoRole?: AppRole;
  portal?: "cms" | "crm";
}) {
  if (!isSupabaseConfigured()) {
    const role: AppRole =
      formData.demoRole && ["admin", "manager", "content_manager"].includes(formData.demoRole)
        ? formData.demoRole
        : "admin";
    const cookieStore = await cookies();
    cookieStore.set(DEMO_ADMIN_COOKIE, role, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase client unavailable" };

  const email = (formData.email ?? "").trim();
  const password = formData.password ?? "";
  if (!email || !password) {
    return { ok: false as const, error: "Email and password are required." };
  }

  const hdrs = await headers();
  const ip =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    hdrs.get("x-real-ip") ??
    "local";
  const loginKey = `admin_login:${ip}:${email.toLowerCase()}`;
  const rate = await enforceLoginRateLimit(loginKey);
  if (!rate.allowed) {
    return {
      ok: false as const,
      error: `Too many login attempts. Try again in ${rate.retryAfterSeconds}s.`,
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user || !data.session) {
    return { ok: false as const, error: error?.message ?? "Invalid credentials" };
  }

  // Query staff profile using the newly issued access token because Next.js
  // response cookies written in this Server Action are not yet visible in cookieStore.getAll().
  const authedClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      global: {
        headers: {
          Authorization: `Bearer ${data.session.access_token}`,
        },
      },
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    }
  );

  const [{ data: profile, error: profileErr }, { data: roleRow, error: roleErr }] =
    await Promise.all([
      authedClient
        .from("users")
        .select("id, is_active, crm_enabled")
        .eq("id", data.user.id)
        .maybeSingle(),
      authedClient.from("user_roles").select("role").eq("user_id", data.user.id).maybeSingle(),
    ]);

  if (profileErr || roleErr) {
    await supabase.auth.signOut();
    return {
      ok: false as const,
      error: profileErr?.message ?? roleErr?.message ?? "Staff verification failed.",
    };
  }

  if (!profile || !profile.is_active || !roleRow?.role) {
    await supabase.auth.signOut();
    return { ok: false as const, error: "Account is not an active staff member." };
  }

  if (formData.portal === "cms" && roleRow.role === "manager") {
    await supabase.auth.signOut();
    return {
      ok: false as const,
      error: "Менеджеры по продажам входят через /crm/login.",
    };
  }

  if (
    formData.portal === "crm" &&
    roleRow.role !== "admin" &&
    roleRow.role !== "manager" &&
    !profile.crm_enabled
  ) {
    await supabase.auth.signOut();
    return {
      ok: false as const,
      error: "У этого аккаунта нет доступа к CRM.",
    };
  }

  return { ok: true as const };
}

export async function logoutAdminAction() {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    cookieStore.delete(DEMO_ADMIN_COOKIE);
    redirect("/admin/login");
  }
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/admin/login");
}

// =============================================================================
// TOURS MANAGEMENT
// =============================================================================
export interface TourFormPayload {
  id?: string;
  slug: string;
  destination_id: string | null;
  category_id: string | null;
  tour_type: "international" | "domestic" | "corporate";
  travel_type: "group" | "individual" | "family" | "vip";
  base_price: number;
  old_price: number | null;
  currency: string;
  price_type: "per_person" | "per_package";
  days: number;
  nights: number;
  start_date: string | null;
  end_date: string | null;
  available_seats: number | null;
  min_group_size?: number | null;
  max_group_size?: number | null;
  single_supplement?: number | null;
  hotel_name: string | null;
  hotel_category: string | null;
  room_type: string | null;
  meal_plan: string | null;
  status: TourStatus;
  is_featured: boolean;
  is_special_offer: boolean;
  sort_order: number;
  translations: Record<Locale, TourTranslation>;
  images: Omit<TourImageRecord, "tour_id">[];
}

export async function upsertTourAction(payload: TourFormPayload) {
  const staff = await requireStaff(["admin", "content_manager"]);
  const parsed = tourUpsertSchema.safeParse(payload);
  if (!parsed.success) {
    return { ok: false as const, error: parsed.error.issues[0]?.message ?? "Invalid tour fields" };
  }

  const cleanSlug = slugify(payload.slug || payload.translations.ru.title || "tour");

  if (!isSupabaseConfigured()) {
    const store = (await loadDemoStore());
    const now = new Date().toISOString();
    const id = payload.id || `tour-${Date.now()}`;
    const existingIdx = store.tours.findIndex((t) => t.id === id);

    const record: TourRecord = {
      id,
      slug: cleanSlug,
      destination_id: payload.destination_id || null,
      category_id: payload.category_id || null,
      tour_type: payload.tour_type,
      travel_type: payload.travel_type,
      base_price: Number(payload.base_price),
      old_price: payload.old_price ? Number(payload.old_price) : null,
      currency: payload.currency || "USD",
      price_type: payload.price_type,
      days: Number(payload.days),
      nights: Number(payload.nights),
      start_date: payload.start_date || null,
      end_date: payload.end_date || null,
      available_seats: payload.available_seats ?? null,
      min_group_size: payload.min_group_size ?? 2,
      max_group_size: payload.max_group_size ?? 12,
      single_supplement: payload.single_supplement ?? null,
      hotel_name: payload.hotel_name || null,
      hotel_category: payload.hotel_category || null,
      room_type: payload.room_type || null,
      meal_plan: payload.meal_plan || null,
      status: payload.status,
      is_featured: payload.is_featured,
      is_special_offer: payload.is_special_offer,
      sort_order: Number(payload.sort_order) || 0,
      popularity_score: existingIdx >= 0 ? store.tours[existingIdx].popularity_score : 50,
      created_at: existingIdx >= 0 ? store.tours[existingIdx].created_at : now,
      updated_at: now,
      tour_translations: (["ru", "uz", "en"] as Locale[]).map((loc) => ({
        ...payload.translations[loc],
        locale: loc,
        tour_id: id,
      })),
      tour_images: payload.images.map((img, idx) => ({
        ...img,
        id: img.id || `img-${Date.now()}-${idx}`,
        tour_id: id,
        sort_order: idx + 1,
      })),
    };

    if (existingIdx >= 0) {
      store.tours[existingIdx] = record;
    } else {
      store.tours.unshift(record);
    }

    await recordActivity(staff.userId, staff.fullName, existingIdx >= 0 ? "update_tour" : "create_tour", "tour", id, {
      slug: cleanSlug,
      status: payload.status,
    });
    revalidateCatalogPaths();
    return { ok: true as const, id };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const tourRow = {
    slug: cleanSlug,
    destination_id: payload.destination_id || null,
    category_id: payload.category_id || null,
    tour_type: payload.tour_type,
    travel_type: payload.travel_type,
    base_price: Number(payload.base_price),
    old_price: payload.old_price ? Number(payload.old_price) : null,
    currency: payload.currency || "USD",
    price_type: payload.price_type,
    days: Number(payload.days),
    nights: Number(payload.nights),
    start_date: payload.start_date || null,
    end_date: payload.end_date || null,
    available_seats: payload.available_seats ?? null,
    min_group_size: payload.min_group_size ?? 2,
    max_group_size: payload.max_group_size ?? 12,
    single_supplement: payload.single_supplement ?? null,
    hotel_name: payload.hotel_name || null,
    hotel_category: payload.hotel_category || null,
    room_type: payload.room_type || null,
    meal_plan: payload.meal_plan || null,
    status: payload.status,
    is_featured: payload.is_featured,
    is_special_offer: payload.is_special_offer,
    sort_order: Number(payload.sort_order) || 0,
    created_by: staff.userId,
  };

  let tourId = payload.id;
  if (tourId) {
    const { error } = await supabase.from("tours").update(tourRow).eq("id", tourId);
    if (error) return { ok: false as const, error: error.message };
  } else {
    const { data, error } = await supabase.from("tours").insert(tourRow).select("id").single();
    if (error || !data) return { ok: false as const, error: error?.message ?? "Failed to create tour" };
    tourId = data.id;
  }

  const translationsRows = (["ru", "uz", "en"] as Locale[]).map((loc) => ({
    tour_id: tourId,
    locale: loc,
    title: payload.translations[loc]?.title || payload.translations.ru.title || cleanSlug,
    city: payload.translations[loc]?.city || null,
    short_description: payload.translations[loc]?.short_description || null,
    full_description: payload.translations[loc]?.full_description || null,
    included_items: payload.translations[loc]?.included_items ?? [],
    excluded_items: payload.translations[loc]?.excluded_items ?? [],
    itinerary: payload.translations[loc]?.itinerary ?? [],
    additional_conditions: payload.translations[loc]?.additional_conditions || null,
    seo_title: payload.translations[loc]?.seo_title || null,
    seo_description: payload.translations[loc]?.seo_description || null,
  }));

  const { error: trErr } = await supabase
    .from("tour_translations")
    .upsert(translationsRows, { onConflict: "tour_id,locale" });
  if (trErr) return { ok: false as const, error: trErr.message };

  await supabase.from("tour_images").delete().eq("tour_id", tourId);
  if (payload.images.length > 0) {
    await supabase.from("tour_images").insert(
      payload.images.map((img, idx) => ({
        tour_id: tourId,
        storage_path: img.storage_path || null,
        url: img.url,
        is_main: img.is_main || idx === 0,
        sort_order: idx + 1,
        alt_ru: img.alt_ru || null,
        alt_uz: img.alt_uz || null,
        alt_en: img.alt_en || null,
      }))
    );
  }

  await recordActivity(
    staff.userId,
    staff.fullName,
    payload.id ? "update_tour" : "create_tour",
    "tour",
    tourId ?? null,
    { slug: cleanSlug, status: payload.status }
  );

  revalidateCatalogPaths();
  return { ok: true as const, id: tourId };
}

export async function updateTourStatusAction(tourId: string, status: TourStatus) {
  const staff = await requireStaff(["admin", "content_manager"]);

  if (!isSupabaseConfigured()) {
    const store = (await loadDemoStore());
    const tour = store.tours.find((t) => t.id === tourId);
    if (!tour) return { ok: false as const, error: "Tour not found" };
    tour.status = status;
    tour.updated_at = new Date().toISOString();
    await recordActivity(staff.userId, staff.fullName, "change_tour_status", "tour", tourId, { status });
    revalidateCatalogPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { error } = await supabase.from("tours").update({ status }).eq("id", tourId);
  if (error) return { ok: false as const, error: error.message };

  await recordActivity(staff.userId, staff.fullName, "change_tour_status", "tour", tourId, { status });
  revalidateCatalogPaths();
  return { ok: true as const };
}

export async function duplicateTourAction(tourId: string) {
  const staff = await requireStaff(["admin", "content_manager"]);

  if (!isSupabaseConfigured()) {
    const store = (await loadDemoStore());
    const original = store.tours.find((t) => t.id === tourId);
    if (!original) return { ok: false as const, error: "Tour not found" };
    const newId = `tour-${Date.now()}`;
    const copy: TourRecord = structuredClone(original);
    copy.id = newId;
    copy.slug = `${original.slug}-copy-${Date.now().toString().slice(-4)}`;
    copy.status = "draft";
    copy.created_at = new Date().toISOString();
    copy.updated_at = copy.created_at;
    copy.tour_translations = copy.tour_translations.map((t) => ({
      ...t,
      tour_id: newId,
      title: `${t.title} (Copy)`,
    }));
    store.tours.unshift(copy);
    await recordActivity(staff.userId, staff.fullName, "duplicate_tour", "tour", newId);
    revalidateCatalogPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { data: orig } = await supabase
    .from("tours")
    .select("*, tour_translations(*), tour_images(*)")
    .eq("id", tourId)
    .maybeSingle();

  if (!orig) return { ok: false as const, error: "Tour not found" };

  const { data: created, error } = await supabase
    .from("tours")
    .insert({
      slug: `${orig.slug}-copy-${Date.now().toString().slice(-4)}`,
      destination_id: orig.destination_id,
      category_id: orig.category_id,
      tour_type: orig.tour_type,
      travel_type: orig.travel_type,
      base_price: orig.base_price,
      old_price: orig.old_price,
      currency: orig.currency,
      price_type: orig.price_type,
      days: orig.days,
      nights: orig.nights,
      hotel_name: orig.hotel_name,
      hotel_category: orig.hotel_category,
      room_type: orig.room_type,
      meal_plan: orig.meal_plan,
      status: "draft",
      is_featured: false,
      is_special_offer: false,
      created_by: staff.userId,
    })
    .select("id")
    .single();

  if (error || !created) return { ok: false as const, error: error?.message ?? "Copy failed" };

  if (Array.isArray(orig.tour_translations) && orig.tour_translations.length > 0) {
    await supabase.from("tour_translations").insert(
      orig.tour_translations.map((t: TourTranslation) => ({
        tour_id: created.id,
        locale: t.locale,
        title: `${t.title} (Copy)`,
        city: t.city,
        short_description: t.short_description,
        full_description: t.full_description,
        included_items: t.included_items,
        excluded_items: t.excluded_items,
        itinerary: t.itinerary,
        additional_conditions: t.additional_conditions,
        seo_title: t.seo_title,
        seo_description: t.seo_description,
      }))
    );
  }

  await recordActivity(staff.userId, staff.fullName, "duplicate_tour", "tour", created.id);
  revalidateCatalogPaths();
  return { ok: true as const };
}

export async function deleteTourAction(tourId: string) {
  const staff = await requireStaff(["admin"]);

  if (!isSupabaseConfigured()) {
    const store = (await loadDemoStore());
    store.tours = store.tours.filter((t) => t.id !== tourId);
    await recordActivity(staff.userId, staff.fullName, "delete_tour", "tour", tourId);
    revalidateCatalogPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { error } = await supabase.from("tours").delete().eq("id", tourId);
  if (error) return { ok: false as const, error: error.message };

  await recordActivity(staff.userId, staff.fullName, "delete_tour", "tour", tourId);
  revalidateCatalogPaths();
  return { ok: true as const };
}

export async function uploadTourImageAction(formData: FormData) {
  await requireStaff(["admin", "content_manager"]);
  const file = formData.get("file") as File | null;
  if (!file) return { ok: false as const, error: "No file selected." };

  const check = validateImageUpload({ type: file.type, size: file.size, name: file.name });
  if (!check.valid) return { ok: false as const, error: check.error };

  if (!isSupabaseConfigured()) {
    return {
      ok: false as const,
      error: "Supabase Storage requires live Supabase env vars; paste an image URL in local demo mode.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const ext = file.name.split(".").pop() || "jpg";
  const path = `tours/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error } = await supabase.storage.from("tour-media").upload(path, file, {
    upsert: true,
    contentType: file.type,
  });

  if (error) return { ok: false as const, error: error.message };

  const { data } = supabase.storage.from("tour-media").getPublicUrl(path);
  return { ok: true as const, url: data.publicUrl, storagePath: path };
}

export async function parseTourDocxAction(formData: FormData) {
  await requireStaff(["admin", "content_manager"]);
  const file = formData.get("file") as File | null;
  if (!file) return { ok: false as const, error: "Файл не выбран." };
  if (file.size > 10 * 1024 * 1024) {
    return { ok: false as const, error: "Максимальный размер Word-файла — 10 МБ." };
  }
  const lowerName = file.name.toLowerCase();
  if (!lowerName.endsWith(".docx")) {
    return {
      ok: false as const,
      error: lowerName.endsWith(".doc")
        ? "Формат .doc не поддерживается. Пересохраните файл как .docx."
        : "Загрузите документ Word в формате .docx.",
    };
  }
  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const lines = extractDocxParagraphs(buffer);
    if (lines.length === 0) {
      return { ok: false as const, error: "В документе не найден текст для импорта." };
    }
    const parsed = parseTourFromDocxLines(lines);
    return { ok: true as const, data: parsed };
  } catch (err) {
    return {
      ok: false as const,
      error: err instanceof Error ? err.message : "Не удалось прочитать Word-файл.",
    };
  }
}

// =============================================================================
// DESTINATIONS & CATEGORIES
// =============================================================================
export async function upsertDestinationAction(input: {
  id?: string;
  slug: string;
  country_code: string;
  image_url: string;
  is_popular: boolean;
  is_published: boolean;
  sort_order: number;
  name_ru: string;
  name_uz: string;
  name_en: string;
  short_ru: string;
  short_uz: string;
  short_en: string;
  cities_ru: string;
  seo_title_ru?: string;
  seo_desc_ru?: string;
}) {
  const staff = await requireStaff(["admin", "content_manager"]);
  const cleanSlug = slugify(input.slug || input.name_en || input.name_ru);
  const citiesArr = input.cities_ru
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  if (!isSupabaseConfigured()) {
    const store = (await loadDemoStore());
    const id = input.id || `dest-${Date.now()}`;
    const now = new Date().toISOString();
    const idx = store.destinations.findIndex((d) => d.id === id);
    const next = {
      id,
      slug: cleanSlug,
      country_code: input.country_code,
      image_url: input.image_url,
      gallery_urls: input.image_url ? [input.image_url] : [],
      is_popular: input.is_popular,
      is_published: input.is_published,
      sort_order: input.sort_order,
      created_at: idx >= 0 ? store.destinations[idx].created_at : now,
      updated_at: now,
      destination_translations: [
        {
          locale: "ru" as const,
          name: input.name_ru,
          short_description: input.short_ru,
          description: input.short_ru,
          popular_cities: citiesArr,
          country_info: {},
          seo_title: input.seo_title_ru || null,
          seo_description: input.seo_desc_ru || null,
        },
        {
          locale: "uz" as const,
          name: input.name_uz || input.name_ru,
          short_description: input.short_uz || input.short_ru,
          description: input.short_uz || input.short_ru,
          popular_cities: citiesArr,
          country_info: {},
          seo_title: null,
          seo_description: null,
        },
        {
          locale: "en" as const,
          name: input.name_en || input.name_ru,
          short_description: input.short_en || input.short_ru,
          description: input.short_en || input.short_ru,
          popular_cities: citiesArr,
          country_info: {},
          seo_title: null,
          seo_description: null,
        },
      ],
    };
    if (idx >= 0) store.destinations[idx] = next;
    else store.destinations.push(next);

    await recordActivity(staff.userId, staff.fullName, "upsert_destination", "destination", id);
    revalidateCatalogPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  let destId = input.id;
  const row = {
    slug: cleanSlug,
    country_code: input.country_code,
    image_url: input.image_url || null,
    is_popular: input.is_popular,
    is_published: input.is_published,
    sort_order: input.sort_order,
  };

  if (destId) {
    const { error } = await supabase.from("destinations").update(row).eq("id", destId);
    if (error) return { ok: false as const, error: error.message };
  } else {
    const { data, error } = await supabase.from("destinations").insert(row).select("id").single();
    if (error || !data) return { ok: false as const, error: error?.message ?? "Failed" };
    destId = data.id;
  }

  await supabase.from("destination_translations").upsert(
    [
      {
        destination_id: destId,
        locale: "ru",
        name: input.name_ru,
        short_description: input.short_ru,
        description: input.short_ru,
        popular_cities: citiesArr,
        seo_title: input.seo_title_ru || null,
        seo_description: input.seo_desc_ru || null,
      },
      {
        destination_id: destId,
        locale: "uz",
        name: input.name_uz || input.name_ru,
        short_description: input.short_uz || input.short_ru,
        description: input.short_uz || input.short_ru,
        popular_cities: citiesArr,
      },
      {
        destination_id: destId,
        locale: "en",
        name: input.name_en || input.name_ru,
        short_description: input.short_en || input.short_ru,
        description: input.short_en || input.short_ru,
        popular_cities: citiesArr,
      },
    ],
    { onConflict: "destination_id,locale" }
  );

  await recordActivity(staff.userId, staff.fullName, "upsert_destination", "destination", destId ?? null);
  revalidateCatalogPaths();
  return { ok: true as const };
}

export async function upsertCategoryAction(input: {
  id?: string;
  slug: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
  name_ru: string;
  name_uz: string;
  name_en: string;
}) {
  const staff = await requireStaff(["admin", "content_manager"]);
  const cleanSlug = slugify(input.slug || input.name_en || input.name_ru);

  if (!isSupabaseConfigured()) {
    const store = (await loadDemoStore());
    const id = input.id || `cat-${Date.now()}`;
    const idx = store.categories.findIndex((c) => c.id === id);
    const next = {
      id,
      slug: cleanSlug,
      icon: input.icon || "compass",
      sort_order: input.sort_order,
      is_active: input.is_active,
      category_translations: [
        { locale: "ru" as const, name: input.name_ru, description: null },
        { locale: "uz" as const, name: input.name_uz || input.name_ru, description: null },
        { locale: "en" as const, name: input.name_en || input.name_ru, description: null },
      ],
    };
    if (idx >= 0) store.categories[idx] = next;
    else store.categories.push(next);

    revalidateCatalogPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  let catId = input.id;
  if (catId) {
    const { error } = await supabase
      .from("categories")
      .update({ slug: cleanSlug, icon: input.icon, sort_order: input.sort_order, is_active: input.is_active })
      .eq("id", catId);
    if (error) return { ok: false as const, error: error.message };
  } else {
    const { data, error } = await supabase
      .from("categories")
      .insert({ slug: cleanSlug, icon: input.icon, sort_order: input.sort_order, is_active: input.is_active })
      .select("id")
      .single();
    if (error || !data) return { ok: false as const, error: error?.message ?? "Failed" };
    catId = data.id;
  }

  await supabase.from("category_translations").upsert(
    [
      { category_id: catId, locale: "ru", name: input.name_ru },
      { category_id: catId, locale: "uz", name: input.name_uz || input.name_ru },
      { category_id: catId, locale: "en", name: input.name_en || input.name_ru },
    ],
    { onConflict: "category_id,locale" }
  );

  await recordActivity(staff.userId, staff.fullName, "upsert_category", "category", catId ?? null);
  revalidateCatalogPaths();
  return { ok: true as const };
}

// =============================================================================
// REQUESTS CRM & CUSTOMERS
// =============================================================================
export async function updateRequestStatusAction(requestId: string, status: RequestStatus) {
  const staff = await requireStaff(["admin", "manager"]);
  const parsed = requestStatusSchema.safeParse(status);
  if (!parsed.success) return { ok: false as const, error: "Invalid status" };

  if (!isSupabaseConfigured()) {
    const store = (await loadDemoStore());
    const req = store.requests.find((r) => r.id === requestId);
    if (!req) return { ok: false as const, error: "Request not found" };
    req.status = status;
    req.updated_at = new Date().toISOString();
    await recordActivity(staff.userId, staff.fullName, "update_request_status", "request", requestId, { status });
    revalidateRequestsPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { error } = await supabase.from("requests").update({ status }).eq("id", requestId);
  if (error) return { ok: false as const, error: error.message };

  await recordActivity(staff.userId, staff.fullName, "update_request_status", "request", requestId, { status });
  revalidateRequestsPaths();
  return { ok: true as const };
}

export async function assignRequestManagerAction(requestId: string, managerId: string | null) {
  const staff = await requireStaff(["admin", "manager"]);

  if (!isSupabaseConfigured()) {
    const store = (await loadDemoStore());
    const req = store.requests.find((r) => r.id === requestId);
    if (!req) return { ok: false as const, error: "Request not found" };
    req.assigned_to = managerId;
    req.assigned_to_name = store.staffUsers.find((u) => u.id === managerId)?.full_name ?? null;
    req.updated_at = new Date().toISOString();
    revalidateRequestsPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { error } = await supabase
    .from("requests")
    .update({ assigned_to: managerId || null })
    .eq("id", requestId);
  if (error) return { ok: false as const, error: error.message };

  await recordActivity(staff.userId, staff.fullName, "assign_request_manager", "request", requestId, { managerId });
  revalidateRequestsPaths();
  return { ok: true as const };
}

export async function addRequestNoteAction(requestId: string, note: string) {
  const staff = await requireStaff(["admin", "manager"]);
  const trimmed = note.trim();
  if (!trimmed) return { ok: false as const, error: "Note cannot be empty" };

  if (!isSupabaseConfigured()) {
    (await loadDemoStore()).requestNotes.unshift({
      id: `note-${Date.now()}`,
      request_id: requestId,
      author_id: staff.userId,
      author_name: staff.fullName,
      note: trimmed,
      created_at: new Date().toISOString(),
    });
    revalidateRequestsPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { error } = await supabase.from("request_notes").insert({
    request_id: requestId,
    author_id: staff.userId,
    note: trimmed,
  });
  if (error) return { ok: false as const, error: error.message };

  revalidateRequestsPaths();
  return { ok: true as const };
}

export async function updateCustomerNotesAction(customerId: string, notes: string) {
  await requireStaff(["admin", "manager"]);

  if (!isSupabaseConfigured()) {
    const cust = (await loadDemoStore()).customers.find((c) => c.id === customerId);
    if (!cust) return { ok: false as const, error: "Customer not found" };
    cust.manager_notes = notes;
    cust.updated_at = new Date().toISOString();
    revalidateRequestsPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { error } = await supabase
    .from("customers")
    .update({ manager_notes: notes })
    .eq("id", customerId);
  if (error) return { ok: false as const, error: error.message };

  revalidateRequestsPaths();
  return { ok: true as const };
}

// =============================================================================
// REVIEWS, CONTENT CMS & STAFF RBAC
// =============================================================================
export async function updateReviewStatusAction(reviewId: string, status: ReviewStatus) {
  const staff = await requireStaff(["admin", "content_manager"]);

  if (!isSupabaseConfigured()) {
    const rev = (await loadDemoStore()).reviews.find((r) => r.id === reviewId);
    if (!rev) return { ok: false as const, error: "Not found" };
    rev.status = status;
    await recordActivity(staff.userId, staff.fullName, "moderate_review", "review", reviewId, { status });
    revalidateReviewsPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { error } = await supabase.from("reviews").update({ status }).eq("id", reviewId);
  if (error) return { ok: false as const, error: error.message };

  await recordActivity(staff.userId, staff.fullName, "moderate_review", "review", reviewId, { status });
  revalidateReviewsPaths();
  return { ok: true as const };
}

export async function createReviewAction(input: {
  author_name: string;
  author_location: string;
  rating: number;
  content_ru: string;
  content_uz: string;
  content_en: string;
  trip_label_ru: string;
  status: ReviewStatus;
}) {
  await requireStaff(["admin", "content_manager"]);

  if (!isSupabaseConfigured()) {
    (await loadDemoStore()).reviews.unshift({
      id: `rev-${Date.now()}`,
      tour_id: null,
      author_name: input.author_name,
      author_location: input.author_location,
      rating: input.rating,
      avatar_url: null,
      status: input.status,
      is_featured: true,
      created_at: new Date().toISOString(),
      reviews_translations: [
        { locale: "ru", content: input.content_ru, trip_label: input.trip_label_ru },
        { locale: "uz", content: input.content_uz || input.content_ru, trip_label: input.trip_label_ru },
        { locale: "en", content: input.content_en || input.content_ru, trip_label: input.trip_label_ru },
      ],
    });
    revalidateReviewsPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { data, error } = await supabase
    .from("reviews")
    .insert({
      author_name: input.author_name,
      author_location: input.author_location,
      rating: input.rating,
      status: input.status,
      is_featured: true,
    })
    .select("id")
    .single();
  if (error || !data) return { ok: false as const, error: error?.message ?? "Failed" };

  await supabase.from("reviews_translations").insert([
    { review_id: data.id, locale: "ru", content: input.content_ru, trip_label: input.trip_label_ru },
    { review_id: data.id, locale: "uz", content: input.content_uz || input.content_ru, trip_label: input.trip_label_ru },
    { review_id: data.id, locale: "en", content: input.content_en || input.content_ru, trip_label: input.trip_label_ru },
  ]);

  revalidateReviewsPaths();
  return { ok: true as const };
}

export async function updateContentCmsAction(input: {
  banner: {
    image_url: string;
    title_ru: string;
    title_uz: string;
    title_en: string;
    subtitle_ru: string;
    subtitle_uz: string;
    subtitle_en: string;
    cta_ru: string;
    cta_uz: string;
    cta_en: string;
  };
  contacts: {
    phone: string;
    phone_secondary: string;
    email: string;
    address_ru: string;
    address_uz: string;
    address_en: string;
    telegram: string;
    whatsapp: string;
    instagram: string;
    work_hours_ru: string;
    work_hours_uz: string;
    work_hours_en: string;
  };
}) {
  const staff = await requireStaff(["admin", "content_manager"]);

  if (!isSupabaseConfigured()) {
    const store = (await loadDemoStore());
    store.banner = { ...store.banner, ...input.banner };
    store.settings.contacts = { ...store.settings.contacts, ...input.contacts };
    await recordActivity(staff.userId, staff.fullName, "update_cms_content", "site_settings", "hero_main");
    revalidateCmsPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  await Promise.all([
    supabase.from("banners").upsert({ key: "hero_main", ...input.banner }, { onConflict: "key" }),
    supabase.from("site_settings").upsert({ key: "contacts", value: input.contacts }, { onConflict: "key" }),
  ]);

  await recordActivity(staff.userId, staff.fullName, "update_cms_content", "site_settings", "hero_main");
  revalidateCmsPaths();
  return { ok: true as const };
}

export async function createStaffUserAction(input: {
  full_name: string;
  email: string;
  password: string;
  role: AppRole;
  crm_enabled?: boolean;
  crm_role?: CrmRole;
  branch_code?: BranchCode;
  can_export_crm?: boolean;
}) {
  const staff = await requireStaff(["admin"]);
  const parsed = staffCreateSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false as const,
      error: parsed.error.issues[0]?.message ?? "Проверьте поля нового сотрудника",
    };
  }

  const data = parsed.data;
  const crmEnabled =
    typeof input.crm_enabled === "boolean"
      ? input.crm_enabled
      : data.role !== "content_manager";
  const crmRole: CrmRole =
    input.crm_role ??
    (data.role === "admin"
      ? "director"
      : data.role === "manager" && crmEnabled
        ? "manager"
        : "none");
  const branchCode: BranchCode = input.branch_code ?? (data.role === "admin" ? "all" : "fergana");
  const canExportCrm =
    typeof input.can_export_crm === "boolean" ? input.can_export_crm : data.role === "admin";

  if (!isSupabaseConfigured()) {
    const store = (await loadDemoStore());
    if (store.staffUsers.some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      return { ok: false as const, error: "Сотрудник с таким email уже существует." };
    }
    const id = `staff-${Date.now()}`;
    store.staffUsers.unshift({
      id,
      email: data.email,
      full_name: data.full_name,
      phone: null,
      role: data.role,
      crm_enabled: crmEnabled,
      crm_role: crmRole,
      branch_code: branchCode,
      can_export_crm: canExportCrm,
      is_active: true,
      created_at: new Date().toISOString(),
    });
    await recordActivity(staff.userId, staff.fullName, "create_staff_user", "user", id, {
      email: data.email,
      role: data.role,
      crmEnabled,
      crmRole,
      branchCode,
    });
    revalidatePath("/admin/users");
    return { ok: true as const };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return {
      ok: false as const,
      error:
        "Для создания сотрудников в live Supabase требуется SUPABASE_SERVICE_ROLE_KEY в .env.local (Supabase Dashboard → Project Settings → API).",
    };
  }

  let userId: string | null = null;
  const { data: createdAuth, error: authErr } = await adminClient.auth.admin.createUser({
    email: data.email,
    password: data.password,
    email_confirm: true,
    user_metadata: { full_name: data.full_name },
  });

  if (createdAuth?.user) {
    userId = createdAuth.user.id;
  } else if (authErr?.message?.toLowerCase().includes("already been registered")) {
    // Recover partial Auth-only accounts left over before DB grants were applied
    const { data: listData } = await adminClient.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });
    const existing = listData?.users.find(
      (u) => u.email?.toLowerCase() === data.email.toLowerCase()
    );
    if (existing) {
      userId = existing.id;
      await adminClient.auth.admin.updateUserById(userId, {
        password: data.password,
        email_confirm: true,
        user_metadata: { full_name: data.full_name },
      });
    }
  }

  if (!userId) {
    return { ok: false as const, error: authErr?.message ?? "Failed to create Auth user" };
  }

  const profilePayload = {
    id: userId,
    email: data.email,
    full_name: data.full_name,
    is_active: true,
    crm_enabled: crmEnabled,
    crm_role: crmRole,
    branch_code: branchCode,
    can_export_crm: canExportCrm,
  };
  const rolePayload = {
    user_id: userId,
    role: data.role,
    assigned_by: staff.userId,
  };

  let { error: profileErr } = await adminClient.from("users").upsert(profilePayload);
  let { error: roleErr } = await adminClient
    .from("user_roles")
    .upsert(rolePayload, { onConflict: "user_id" });

  // Fallback to authenticated admin session if service_role lacks table GRANT in SQL
  if (
    profileErr?.message?.toLowerCase().includes("permission denied") ||
    roleErr?.message?.toLowerCase().includes("permission denied")
  ) {
    const authedSupabase = await createServerSupabaseClient();
    if (authedSupabase) {
      const [pRes, rRes] = await Promise.all([
        authedSupabase.from("users").upsert(profilePayload),
        authedSupabase.from("user_roles").upsert(rolePayload, { onConflict: "user_id" }),
      ]);
      profileErr = pRes.error;
      roleErr = rRes.error;
    }
  }

  // Fallback before CRM migration runs
  if (profileErr) {
    const db = (await createServerSupabaseClient()) ?? adminClient;
    const legacyProfile = await db.from("users").upsert({
      id: userId,
      email: data.email,
      full_name: data.full_name,
      is_active: true,
    });
    profileErr = legacyProfile.error;
  }

  if (profileErr || roleErr) {
    return { ok: false as const, error: profileErr?.message ?? roleErr?.message ?? "RBAC setup failed" };
  }

  await recordActivity(staff.userId, staff.fullName, "create_staff_user", "user", userId, {
    email: data.email,
    role: data.role,
    crmEnabled,
    branchCode,
  });
  revalidatePath("/admin/users");
  return { ok: true as const };
}

export async function updateStaffUserAction(
  userId: string,
  role: AppRole,
  isActive: boolean,
  crmOptions?: {
    crm_enabled: boolean;
    crm_role: CrmRole;
    branch_code: BranchCode;
    can_export_crm: boolean;
  }
) {
  const staff = await requireStaff(["admin"]);

  if (!isSupabaseConfigured()) {
    const user = (await loadDemoStore()).staffUsers.find((u) => u.id === userId);
    if (!user) return { ok: false as const, error: "User not found" };
    user.role = role;
    user.is_active = isActive;
    if (crmOptions) {
      user.crm_enabled = crmOptions.crm_enabled;
      user.crm_role = crmOptions.crm_role;
      user.branch_code = crmOptions.branch_code;
      user.can_export_crm = crmOptions.can_export_crm;
    }
    await recordActivity(staff.userId, staff.fullName, "update_staff_role", "user", userId, {
      role,
      isActive,
      crmOptions,
    });
    revalidatePath("/admin/users");
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const userPatch: Record<string, unknown> = { is_active: isActive };
  if (crmOptions) {
    userPatch.crm_enabled = crmOptions.crm_enabled;
    userPatch.crm_role = crmOptions.crm_role;
    userPatch.branch_code = crmOptions.branch_code;
    userPatch.can_export_crm = crmOptions.can_export_crm;
  }

  const [userRes, roleRes] = await Promise.all([
    supabase.from("users").update(userPatch).eq("id", userId),
    supabase.from("user_roles").upsert({ user_id: userId, role, assigned_by: staff.userId }, { onConflict: "user_id" }),
  ]);

  if (userRes.error && crmOptions) {
    // Fallback if CRM columns are not yet migrated
    await supabase.from("users").update({ is_active: isActive }).eq("id", userId);
  }
  if (roleRes.error) {
    return { ok: false as const, error: roleRes.error.message };
  }

  await recordActivity(staff.userId, staff.fullName, "update_staff_role", "user", userId, {
    role,
    isActive,
    ...(crmOptions ?? {}),
  });
  revalidatePath("/admin/users");
  return { ok: true as const };
}
