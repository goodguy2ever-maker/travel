"use server";

import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createPublicSupabaseClient } from "@/lib/supabase/public";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { loadDemoStore } from "@/lib/data/demo-loader";
import { b2bRequestSchema, b2cRequestSchema } from "@/lib/validation/schemas";
import { normalizePhone } from "@/lib/utils";
import type { RequestRecord } from "@/types/database";

export interface SubmitRequestResult {
  ok: boolean;
  referenceCode?: string;
  error?: string;
}

async function getClientFingerprint(phone: string): Promise<string> {
  const hdrs = await headers();
  const ip =
    hdrs.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    hdrs.get("x-real-ip") ??
    "local";
  return `${ip}:${normalizePhone(phone)}`;
}

async function enforceRateLimit(key: string): Promise<{ allowed: boolean; retryAfterSeconds: number }> {
  // Fast local check first
  const mem = checkRateLimit(key, 6, 60_000);
  if (!mem.allowed) return mem;

  if (!isSupabaseConfigured()) {
    return mem;
  }

  try {
    const supabase = createAdminSupabaseClient() ?? (await createServerSupabaseClient());
    if (!supabase) return mem;

    const { data, error } = await supabase.rpc("consume_request_rate_limit", {
      p_key: key,
      p_limit: 6,
      p_window_seconds: 60,
    });

    if (error || !Array.isArray(data) || data.length === 0) {
      return mem;
    }

    const row = data[0] as { allowed: boolean; retry_after_seconds: number };
    return {
      allowed: Boolean(row.allowed),
      retryAfterSeconds: Number(row.retry_after_seconds) || 60,
    };
  } catch {
    return mem;
  }
}

async function insertPublicRequest(
  payload: Record<string, unknown>,
  checkTourId?: string | null
): Promise<SubmitRequestResult> {
  const pubClient = createPublicSupabaseClient();
  const adminClient = createAdminSupabaseClient();

  if (checkTourId) {
    const reader = pubClient ?? adminClient;
    if (!reader) return { ok: false, error: "Database client is unavailable." };
    const { data: tourRow } = await reader
      .from("tours")
      .select("id, status")
      .eq("id", checkTourId)
      .maybeSingle();

    if (!tourRow || tourRow.status !== "published") {
      return { ok: false, error: "Selected tour is unavailable for booking." };
    }
  }

  if (adminClient) {
    const { data: inserted, error } = await adminClient
      .from("requests")
      .insert(payload)
      .select("reference_code")
      .single();

    if (!error && inserted?.reference_code) {
      revalidatePath("/admin");
      revalidatePath("/admin/requests");
      revalidatePath("/admin/customers");
      revalidatePath("/crm");
      return { ok: true, referenceCode: inserted.reference_code };
    }
  }

  // Fallback to anon public insert when service_role is absent/stale (anon RLS allows INSERT without SELECT)
  if (!pubClient) return { ok: false, error: "Database client is unavailable." };
  const fallbackRef = `REQ-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
  const { error: pubErr } = await pubClient
    .from("requests")
    .insert({ ...payload, reference_code: fallbackRef });

  if (pubErr) return { ok: false, error: pubErr.message };

  revalidatePath("/admin");
  revalidatePath("/admin/requests");
  revalidatePath("/admin/customers");
  revalidatePath("/crm");
  return { ok: true, referenceCode: fallbackRef };
}

export async function submitB2CRequestAction(rawInput: unknown): Promise<SubmitRequestResult> {
  const parsed = b2cRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const data = parsed.data;
  if (data.website_hp && data.website_hp.trim().length > 0) {
    return { ok: false, error: "Request rejected by anti-spam check." };
  }

  const fingerprint = await getClientFingerprint(data.phone);
  const rate = await enforceRateLimit(fingerprint);
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Too many requests. Please wait ${rate.retryAfterSeconds}s before trying again.`,
    };
  }

  // Fallback local store mode when Supabase env vars are not yet configured
  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
    let tourTitle: string | null = null;
    let tourSlug: string | null = null;

    if (data.tour_id) {
      const tour = store.tours.find((t) => t.id === data.tour_id);
      if (!tour || tour.status !== "published") {
        return { ok: false, error: "Selected tour is unavailable for booking." };
      }
      tourTitle = tour.tour_translations[0]?.title ?? tour.slug;
      tourSlug = tour.slug;
    }

    const normPhone = normalizePhone(data.phone);
    let customer = store.customers.find((c) => c.phone_normalized === normPhone);
    const now = new Date().toISOString();

    if (!customer) {
      customer = {
        id: `cust-${Date.now()}`,
        full_name: data.full_name,
        phone: data.phone,
        phone_normalized: normPhone,
        email: data.email || null,
        first_contact_at: now,
        manager_notes: null,
        created_at: now,
        updated_at: now,
      };
      store.customers.unshift(customer);
    } else {
      customer.full_name = data.full_name || customer.full_name;
      customer.email = data.email || customer.email;
      customer.updated_at = now;
    }

    const referenceCode = `REQ-2026-${1000 + store.requests.length + 1}`;
    const created: RequestRecord = {
      id: `req-${Date.now()}`,
      reference_code: referenceCode,
      request_type: data.tour_id ? "b2c_tour" : "b2c_custom",
      tour_id: data.tour_id ?? null,
      tour_title: tourTitle,
      tour_slug: tourSlug,
      customer_id: customer.id,
      full_name: data.full_name,
      phone: data.phone,
      email: data.email || null,
      tourists_count: data.tourists_count,
      preferred_date: data.preferred_date || null,
      preferred_contact: data.preferred_contact,
      comment: data.comment || null,
      company_name: null,
      target_destination: data.target_destination || null,
      desired_dates_text: null,
      status: "new",
      assigned_to: null,
      locale: data.locale,
      source_url: data.source_url || null,
      created_at: now,
      updated_at: now,
    };

    store.requests.unshift(created);
    return { ok: true, referenceCode };
  }

  // Live Supabase mode
  return insertPublicRequest(
    {
      request_type: data.tour_id ? "b2c_tour" : "b2c_custom",
      lead_source: "website_b2c",
      tour_id: data.tour_id ?? null,
      full_name: data.full_name,
      phone: data.phone,
      email: data.email || null,
      tourists_count: data.tourists_count,
      preferred_date: data.preferred_date || null,
      preferred_contact: data.preferred_contact,
      comment: data.comment || null,
      target_destination: data.target_destination || null,
      status: "new",
      locale: data.locale,
      source_url: data.source_url || null,
    },
    data.tour_id
  );
}

export async function submitB2BRequestAction(rawInput: unknown): Promise<SubmitRequestResult> {
  const parsed = b2bRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const data = parsed.data;
  if (data.website_hp && data.website_hp.trim().length > 0) {
    return { ok: false, error: "Request rejected by anti-spam check." };
  }

  const fingerprint = await getClientFingerprint(data.phone);
  const rate = await enforceRateLimit(fingerprint);
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Too many requests. Please wait ${rate.retryAfterSeconds}s before trying again.`,
    };
  }

  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
    const normPhone = normalizePhone(data.phone);
    let customer = store.customers.find((c) => c.phone_normalized === normPhone);
    const now = new Date().toISOString();

    if (!customer) {
      customer = {
        id: `cust-${Date.now()}`,
        full_name: `${data.full_name} (${data.company_name})`,
        phone: data.phone,
        phone_normalized: normPhone,
        email: data.email || null,
        first_contact_at: now,
        manager_notes: null,
        created_at: now,
        updated_at: now,
      };
      store.customers.unshift(customer);
    }

    const referenceCode = `REQ-2026-${1000 + store.requests.length + 1}`;
    store.requests.unshift({
      id: `req-${Date.now()}`,
      reference_code: referenceCode,
      request_type: "b2b_corporate",
      tour_id: null,
      customer_id: customer.id,
      full_name: data.full_name,
      phone: data.phone,
      email: data.email || null,
      tourists_count: data.tourists_count,
      preferred_date: null,
      preferred_contact: "phone",
      comment: data.comment || null,
      company_name: data.company_name,
      target_destination: data.target_destination || null,
      desired_dates_text: data.desired_dates_text || null,
      status: "new",
      assigned_to: null,
      locale: data.locale,
      source_url: data.source_url || null,
      created_at: now,
      updated_at: now,
    });

    return { ok: true, referenceCode };
  }

  return insertPublicRequest({
    request_type: "b2b_corporate",
    lead_source: "website_b2b",
    company_name: data.company_name,
    full_name: data.full_name,
    phone: data.phone,
    email: data.email || null,
    tourists_count: data.tourists_count,
    target_destination: data.target_destination || null,
    desired_dates_text: data.desired_dates_text || null,
    comment: data.comment || null,
    status: "new",
    locale: data.locale,
    source_url: data.source_url || null,
  });
}
