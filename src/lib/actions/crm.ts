"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { DEMO_ADMIN_COOKIE } from "@/lib/auth/rbac";
import { requireCrmStaff } from "@/lib/auth/session";
import { canStaffViewDeal } from "@/lib/data/crm-queries";
import {
  readTourvisorIntegrationConfig,
  registerTourvisorWebhook,
  saveTourvisorIntegrationConfig,
  syncTourvisorIfDue,
  syncTourvisorOrders,
} from "@/lib/crm/tourvisor";
import { getSiteUrl, normalizePhone } from "@/lib/utils";
import { loadDemoStore } from "@/lib/data/demo-loader";
import { recordActivity } from "@/lib/data/activity";
import type {
  BranchCode,
  LeadSource,
  PaymentMethod,
  RequestRecord,
  RequestStatus,
} from "@/types/database";

function revalidateCrmPaths() {
  revalidatePath("/crm");
  revalidatePath("/crm/customers");
  revalidatePath("/crm/departures");
  revalidatePath("/crm/integrations");
  revalidatePath("/admin");
  revalidatePath("/admin/requests");
  revalidatePath("/admin/customers");
}

export async function setCrmLocaleAction(locale: "ru" | "uz") {
  const cookieStore = await cookies();
  cookieStore.set("sh_crm_locale", locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  revalidatePath("/crm");
  revalidatePath("/crm/customers");
  revalidatePath("/crm/departures");
  revalidatePath("/crm/integrations");
}

export async function logoutCrmAction() {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    cookieStore.delete(DEMO_ADMIN_COOKIE);
    redirect("/crm/login");
  }
  const supabase = await createServerSupabaseClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/crm/login");
}

export async function createCrmDealAction(input: {
  full_name: string;
  phone: string;
  email?: string;
  tourists_count: number;
  target_destination: string;
  departure_date?: string;
  lead_source: LeadSource;
  branch_code: BranchCode;
  sale_price: number;
  cost_price: number;
  paid_amount: number;
  currency: string;
  payment_method?: PaymentMethod | "";
  comment?: string;
}) {
  const staff = await requireCrmStaff();
  const fullName = input.full_name.trim();
  const phone = input.phone.trim();
  if (fullName.length < 2 || phone.length < 6) {
    return { ok: false as const, error: "Укажите имя клиента и корректный номер телефона." };
  }

  const branchCode =
    staff.role === "admin" || staff.crmRole === "director"
      ? input.branch_code
      : staff.branchCode === "all"
        ? input.branch_code
        : staff.branchCode;

  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
    const now = new Date().toISOString();
    const normPhone = normalizePhone(phone);
    let cust = store.customers.find((c) => c.phone_normalized === normPhone);
    if (!cust) {
      cust = {
        id: `cust-${Date.now()}`,
        full_name: fullName,
        phone,
        phone_normalized: normPhone,
        email: input.email?.trim() || null,
        first_contact_at: now,
        manager_notes: null,
        created_at: now,
        updated_at: now,
      };
      store.customers.unshift(cust);
    }
    const id = `req-${Date.now()}`;
    store.requests.unshift({
      id,
      reference_code: `CRM-${Date.now().toString().slice(-5)}`,
      request_type: "b2c_custom",
      tour_id: null,
      customer_id: cust.id,
      full_name: fullName,
      phone,
      email: input.email?.trim() || null,
      tourists_count: Math.max(1, Number(input.tourists_count) || 1),
      preferred_date: input.departure_date || null,
      departure_date: input.departure_date || null,
      preferred_contact: "phone",
      comment: input.comment?.trim() || null,
      company_name: null,
      target_destination: input.target_destination.trim() || null,
      desired_dates_text: null,
      status: "new",
      assigned_to: staff.userId,
      assigned_to_name: staff.fullName,
      locale: "ru",
      source_url: "/crm",
      lead_source: input.lead_source,
      branch_code: branchCode,
      sale_price: Math.max(0, Number(input.sale_price) || 0),
      cost_price: Math.max(0, Number(input.cost_price) || 0),
      paid_amount: Math.max(0, Number(input.paid_amount) || 0),
      currency: input.currency || "USD",
      payment_method: input.payment_method || null,
      created_at: now,
      updated_at: now,
    });
    revalidateCrmPaths();
    return { ok: true as const, id };
  }

  const supabase = createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { data, error } = await supabase
    .from("requests")
    .insert({
      request_type: "b2c_custom",
      full_name: fullName,
      phone,
      email: input.email?.trim() || null,
      tourists_count: Math.max(1, Number(input.tourists_count) || 1),
      preferred_date: input.departure_date || null,
      departure_date: input.departure_date || null,
      target_destination: input.target_destination.trim() || null,
      comment: input.comment?.trim() || null,
      status: "new",
      assigned_to: staff.userId,
      locale: "ru",
      source_url: "/crm",
      lead_source: input.lead_source,
      branch_code: branchCode,
      sale_price: Math.max(0, Number(input.sale_price) || 0),
      cost_price: Math.max(0, Number(input.cost_price) || 0),
      paid_amount: Math.max(0, Number(input.paid_amount) || 0),
      currency: input.currency || "USD",
      payment_method: input.payment_method || null,
    })
    .select("id")
    .single();

  if (error) return { ok: false as const, error: error.message };

  await recordActivity(staff.userId, staff.fullName, "crm_create_deal", "request", data?.id ?? null, {
    lead_source: input.lead_source,
    branch_code: branchCode,
  });
  revalidateCrmPaths();
  return { ok: true as const, id: data?.id };
}

export async function updateCrmDealAction(
  requestId: string,
  patch: {
    status?: RequestStatus;
    assigned_to?: string | null;
    branch_code?: BranchCode;
    sale_price?: number;
    cost_price?: number;
    paid_amount?: number;
    currency?: string;
    payment_method?: PaymentMethod | null;
    departure_date?: string | null;
    next_follow_up_at?: string | null;
    contract_number?: string | null;
  }
) {
  const staff = await requireCrmStaff();

  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
    const deal = store.requests.find((r) => r.id === requestId);
    if (!deal || !canStaffViewDeal(staff, deal)) {
      return { ok: false as const, error: "Сделка не найдена или недоступна." };
    }
    Object.assign(deal, patch, { updated_at: new Date().toISOString() });
    revalidateCrmPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { data: existing } = await supabase
    .from("requests")
    .select("id, status, assigned_to, branch_code")
    .eq("id", requestId)
    .maybeSingle();

  if (!existing || !canStaffViewDeal(staff, existing as RequestRecord)) {
    return { ok: false as const, error: "Нет доступа к данной сделке." };
  }

  // Only director or branch_head can assign deals to other managers
  const updatePayload: Record<string, unknown> = { ...patch };
  if (
    typeof patch.assigned_to !== "undefined" &&
    staff.role !== "admin" &&
    staff.crmRole === "manager" &&
    patch.assigned_to !== staff.userId
  ) {
    delete updatePayload.assigned_to;
  }

  const { error } = await supabase
    .from("requests")
    .update(updatePayload)
    .eq("id", requestId);

  if (error) return { ok: false as const, error: error.message };

  await recordActivity(staff.userId, staff.fullName, "crm_update_deal", "request", requestId, {
    status: patch.status,
    sale_price: patch.sale_price,
    paid_amount: patch.paid_amount,
  });
  revalidateCrmPaths();
  return { ok: true as const };
}

export async function addDealTravelerAction(input: {
  request_id: string;
  full_name_latin: string;
  passport_number?: string;
  birth_date?: string;
  passport_expires_at?: string;
  nationality?: string;
}) {
  const staff = await requireCrmStaff();
  const fullName = input.full_name_latin.trim();
  if (!fullName) return { ok: false as const, error: "Укажите ФИО туриста (латиницей)." };

  if (!isSupabaseConfigured()) {
    revalidateCrmPaths();
    return { ok: true as const };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { error } = await supabase.from("deal_travelers").insert({
    request_id: input.request_id,
    full_name_latin: fullName.toUpperCase(),
    passport_number: input.passport_number?.trim().toUpperCase() || null,
    birth_date: input.birth_date || null,
    passport_expires_at: input.passport_expires_at || null,
    nationality: (input.nationality || "UZ").trim().toUpperCase(),
  });

  if (error) return { ok: false as const, error: error.message };

  await recordActivity(staff.userId, staff.fullName, "crm_add_traveler", "request", input.request_id, {
    traveler: fullName,
  });
  revalidateCrmPaths();
  return { ok: true as const };
}

export async function deleteDealTravelerAction(travelerId: string) {
  await requireCrmStaff();
  if (!isSupabaseConfigured()) return { ok: true as const };

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { ok: false as const, error: "Supabase unavailable" };

  const { error } = await supabase.from("deal_travelers").delete().eq("id", travelerId);
  if (error) return { ok: false as const, error: error.message };

  revalidateCrmPaths();
  return { ok: true as const };
}

export async function addCrmNoteAction(requestId: string, note: string) {
  const staff = await requireCrmStaff();
  const trimmed = note.trim();
  if (!trimmed) return { ok: false as const, error: "Заметка не может быть пустой." };

  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
    store.requestNotes.unshift({
      id: `note-${Date.now()}`,
      request_id: requestId,
      author_id: staff.userId,
      author_name: staff.fullName,
      note: trimmed,
      created_at: new Date().toISOString(),
    });
    revalidateCrmPaths();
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

  revalidateCrmPaths();
  return { ok: true as const };
}

export async function saveTourvisorSettingsAction(input: {
  tourvisor_crm_api_key?: string;
  webhook_secret?: string;
  default_branch_code: BranchCode;
}) {
  const staff = await requireCrmStaff(["director"]);

  const patch: Record<string, unknown> = {
    default_branch_code: input.default_branch_code,
  };
  if (input.tourvisor_crm_api_key && input.tourvisor_crm_api_key.trim()) {
    patch.tourvisor_crm_api_key = input.tourvisor_crm_api_key.trim();
  }
  if (input.webhook_secret && input.webhook_secret.trim()) {
    patch.webhook_secret = input.webhook_secret.trim();
  }

  const res = await saveTourvisorIntegrationConfig(patch, staff.userId);
  if (!res.ok) return { ok: false as const, error: res.error ?? "Failed to save" };

  // Automatically register our webhook endpoint in Tourvisor if both API key and secret exist
  const { config: updated } = await readTourvisorIntegrationConfig();
  if (updated.tourvisor_crm_api_key && updated.webhook_secret) {
    const hookUrl = `${getSiteUrl()}/api/crm/tourvisor/webhook?token=${encodeURIComponent(
      updated.webhook_secret
    )}`;
    const reg = await registerTourvisorWebhook(updated.tourvisor_crm_api_key, hookUrl);
    if (reg.ok) {
      await saveTourvisorIntegrationConfig({ webhook_registered_url: hookUrl }, staff.userId);
    }
  }

  await recordActivity(staff.userId, staff.fullName, "crm_update_tourvisor_config", "crm_integrations", "tourvisor", {
    default_branch_code: input.default_branch_code,
  });
  revalidateCrmPaths();
  return { ok: true as const };
}

export async function triggerTourvisorSyncAction() {
  const staff = await requireCrmStaff(["director", "branch_head"]);
  const res = await syncTourvisorOrders({ actorId: staff.userId });
  if (!res.ok) return { ok: false as const, error: res.error ?? "Sync failed" };

  await recordActivity(staff.userId, staff.fullName, "crm_sync_tourvisor", "crm_integrations", "tourvisor", {
    imported: res.imported,
    skipped: res.skipped,
  });
  revalidateCrmPaths();
  return { ok: true as const, imported: res.imported, skipped: res.skipped };
}

export async function autoSyncTourvisorAction() {
  const staff = await requireCrmStaff();
  const res = await syncTourvisorIfDue({ actorId: staff.userId });
  if (res.imported > 0) {
    revalidateCrmPaths();
  }
  return res;
}
