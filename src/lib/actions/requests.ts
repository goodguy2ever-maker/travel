"use server";

import { headers } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getDemoStore } from "@/lib/data/demo-store";
import { checkRateLimit } from "@/lib/security/rate-limit";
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

export async function submitB2CRequestAction(rawInput: unknown): Promise<SubmitRequestResult> {
  const parsed = b2cRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const data = parsed.data;
  const fingerprint = await getClientFingerprint(data.phone);
  const rate = checkRateLimit(fingerprint, 6, 60_000);
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Too many requests. Please wait ${rate.retryAfterSeconds}s before trying again.`,
    };
  }

  // Fallback local store mode when Supabase env vars are not yet configured
  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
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
  const supabase = createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!supabase) {
    return { ok: false, error: "Database client is unavailable." };
  }

  if (data.tour_id) {
    const { data: tourRow } = await supabase
      .from("tours")
      .select("id, status")
      .eq("id", data.tour_id)
      .maybeSingle();

    if (!tourRow || tourRow.status !== "published") {
      return { ok: false, error: "Selected tour is unavailable for booking." };
    }
  }

  const { data: inserted, error } = await supabase
    .from("requests")
    .insert({
      request_type: data.tour_id ? "b2c_tour" : "b2c_custom",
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
    })
    .select("reference_code")
    .single();

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, referenceCode: inserted.reference_code };
}

export async function submitB2BRequestAction(rawInput: unknown): Promise<SubmitRequestResult> {
  const parsed = b2bRequestSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const data = parsed.data;
  const fingerprint = await getClientFingerprint(data.phone);
  const rate = checkRateLimit(fingerprint, 6, 60_000);
  if (!rate.allowed) {
    return {
      ok: false,
      error: `Too many requests. Please wait ${rate.retryAfterSeconds}s before trying again.`,
    };
  }

  if (!isSupabaseConfigured()) {
    const store = getDemoStore();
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

  const supabase = createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!supabase) {
    return { ok: false, error: "Database client is unavailable." };
  }

  const { data: inserted, error } = await supabase
    .from("requests")
    .insert({
      request_type: "b2b_corporate",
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
    })
    .select("reference_code")
    .single();

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, referenceCode: inserted.reference_code };
}
