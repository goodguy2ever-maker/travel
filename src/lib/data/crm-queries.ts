import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { requireCrmStaff, type StaffSession } from "@/lib/auth/session";
import type {
  BranchCode,
  CustomerRecord,
  DealTravelerRecord,
  RequestNoteRecord,
  RequestRecord,
  StaffUserRecord,
} from "@/types/database";

async function loadDemoStore() {
  const { getDemoStore } = await import("@/lib/data/demo-store");
  return getDemoStore();
}

export function canStaffViewDeal(staff: StaffSession, deal: RequestRecord): boolean {
  if (staff.role === "admin" || staff.crmRole === "director") return true;
  if (staff.crmRole === "branch_head") {
    if (staff.branchCode === "all") return true;
    return !deal.branch_code || deal.branch_code === staff.branchCode || deal.assigned_to === staff.userId;
  }
  // Regular manager: assigned deals OR unclaimed new leads
  return (
    deal.assigned_to === staff.userId ||
    (!deal.assigned_to && deal.status === "new" && (!deal.branch_code || staff.branchCode === "all" || deal.branch_code === staff.branchCode))
  );
}

export function isPassportExpiringSoon(
  passportExpiresAt?: string | null,
  departureDate?: string | null
): boolean {
  if (!passportExpiresAt) return false;
  const exp = new Date(passportExpiresAt);
  if (Number.isNaN(exp.getTime())) return false;
  const base = departureDate ? new Date(departureDate) : new Date();
  if (Number.isNaN(base.getTime())) return false;
  const diffDays = (exp.getTime() - base.getTime()) / (1000 * 60 * 60 * 24);
  return diffDays < 180;
}

export async function getCrmWorkspaceData(): Promise<{
  staff: StaffSession;
  deals: RequestRecord[];
  notesByRequest: Record<string, RequestNoteRecord[]>;
  travelersByRequest: Record<string, DealTravelerRecord[]>;
  managers: StaffUserRecord[];
  migrationPending: boolean;
}> {
  const staff = await requireCrmStaff();

  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
    const notesByRequest: Record<string, RequestNoteRecord[]> = {};
    for (const note of store.requestNotes) {
      notesByRequest[note.request_id] = notesByRequest[note.request_id] ?? [];
      notesByRequest[note.request_id].push(note);
    }
    const deals = store.requests.filter((d) => canStaffViewDeal(staff, d));
    return {
      staff,
      deals,
      notesByRequest,
      travelersByRequest: {},
      managers: store.staffUsers.filter((u) => u.is_active && u.role !== "content_manager"),
      migrationPending: false,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      staff,
      deals: [],
      notesByRequest: {},
      travelersByRequest: {},
      managers: [],
      migrationPending: false,
    };
  }

  const [reqRes, notesRes, travelersRes, usersRes, rolesRes] = await Promise.all([
    supabase
      .from("requests")
      .select(
        "id, reference_code, request_type, tour_id, customer_id, full_name, phone, email, tourists_count, preferred_date, preferred_contact, comment, company_name, target_destination, desired_dates_text, status, assigned_to, locale, source_url, created_at, updated_at, lead_source, branch_code, tourvisor_order_id, tourvisor_payload, sale_price, cost_price, paid_amount, currency, payment_method, departure_date, next_follow_up_at, contract_number, tour:tours(slug, tour_translations(locale, title))"
      )
      .order("created_at", { ascending: false })
      .limit(500),
    supabase
      .from("request_notes")
      .select("*, author:users(full_name)")
      .order("created_at", { ascending: false })
      .limit(1500),
    supabase
      .from("deal_travelers")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(1500),
    supabase
      .from("users")
      .select("id, email, full_name, phone, is_active, crm_enabled, crm_role, branch_code, can_export_crm, created_at")
      .eq("is_active", true),
    supabase.from("user_roles").select("user_id, role"),
  ]);

  let migrationPending = false;
  let rawRequests = reqRes.data as unknown[] | null;

  if (reqRes.error) {
    migrationPending = true;
    const legacyReq = await supabase
      .from("requests")
      .select("*, tour:tours(slug, tour_translations(locale, title))")
      .order("created_at", { ascending: false })
      .limit(500);
    rawRequests = legacyReq.data as unknown[] | null;
  }

  let rawUsers = usersRes.data as unknown[] | null;
  if (usersRes.error) {
    migrationPending = true;
    const legacyUsers = await supabase
      .from("users")
      .select("id, email, full_name, phone, is_active, created_at")
      .eq("is_active", true);
    rawUsers = legacyUsers.data as unknown[] | null;
  }

  if (travelersRes.error) {
    migrationPending = true;
  }

  const roleByUserId = new Map<string, StaffUserRecord["role"]>();
  for (const r of (rolesRes.data as { user_id: string; role: StaffUserRecord["role"] }[] | null) ?? []) {
    roleByUserId.set(r.user_id, r.role);
  }

  const managers: StaffUserRecord[] = (rawUsers ?? [])
    .map((u: unknown) => {
      const row = u as Record<string, unknown>;
      const id = String(row.id);
      const role = roleByUserId.get(id) ?? null;
      return {
        id,
        email: String(row.email),
        full_name: String(row.full_name),
        phone: (row.phone as string | null) ?? null,
        is_active: Boolean(row.is_active),
        role,
        crm_enabled: typeof row.crm_enabled === "boolean" ? row.crm_enabled : role !== "content_manager",
        branch_code: (row.branch_code as BranchCode | undefined) ?? "tashkent",
        created_at: String(row.created_at),
      };
    })
    .filter((m) => m.role !== "content_manager" && m.crm_enabled !== false);

  const managerNameMap = new Map(managers.map((m) => [m.id, m.full_name]));

  const normalizedDeals: RequestRecord[] = (rawRequests ?? [])
    .map((r: unknown) => {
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
        assigned_to_name: row.assigned_to ? (managerNameMap.get(row.assigned_to) ?? null) : null,
        sale_price: Number(row.sale_price ?? 0),
        cost_price: Number(row.cost_price ?? 0),
        paid_amount: Number(row.paid_amount ?? 0),
        currency: row.currency ?? "USD",
      };
    })
    .filter((deal) => canStaffViewDeal(staff, deal));

  const visibleIds = new Set(normalizedDeals.map((d) => d.id));

  const notesByRequest: Record<string, RequestNoteRecord[]> = {};
  for (const n of (notesRes.data as (RequestNoteRecord & { author?: { full_name?: string } })[] | null) ?? []) {
    if (!visibleIds.has(n.request_id)) continue;
    notesByRequest[n.request_id] = notesByRequest[n.request_id] ?? [];
    notesByRequest[n.request_id].push({
      ...n,
      author_name: n.author?.full_name ?? null,
    });
  }

  const travelersByRequest: Record<string, DealTravelerRecord[]> = {};
  for (const t of (travelersRes.data as DealTravelerRecord[] | null) ?? []) {
    if (!visibleIds.has(t.request_id)) continue;
    travelersByRequest[t.request_id] = travelersByRequest[t.request_id] ?? [];
    travelersByRequest[t.request_id].push(t);
  }

  return {
    staff,
    deals: normalizedDeals,
    notesByRequest,
    travelersByRequest,
    managers,
    migrationPending,
  };
}

export async function getCrmCustomersData(): Promise<{
  staff: StaffSession;
  customers: CustomerRecord[];
  requestCounts: Record<string, number>;
}> {
  const { staff, deals } = await getCrmWorkspaceData();

  if (!isSupabaseConfigured()) {
    const store = await loadDemoStore();
    const counts: Record<string, number> = {};
    for (const d of deals) {
      if (d.customer_id) counts[d.customer_id] = (counts[d.customer_id] ?? 0) + 1;
    }
    const allowedCustomerIds = new Set(Object.keys(counts));
    const customers =
      staff.role === "admin" || staff.crmRole === "director"
        ? store.customers
        : store.customers.filter((c) => allowedCustomerIds.has(c.id));
    return { staff, customers, requestCounts: counts };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return { staff, customers: [], requestCounts: {} };

  const requestCounts: Record<string, number> = {};
  for (const d of deals) {
    if (d.customer_id) {
      requestCounts[d.customer_id] = (requestCounts[d.customer_id] ?? 0) + 1;
    }
  }

  if (staff.role === "admin" || staff.crmRole === "director") {
    const { data: allCust } = await supabase
      .from("customers")
      .select("*")
      .order("updated_at", { ascending: false })
      .limit(500);
    return {
      staff,
      customers: (allCust as CustomerRecord[] | null) ?? [],
      requestCounts,
    };
  }

  const customerIds = Object.keys(requestCounts);
  if (customerIds.length === 0) {
    return { staff, customers: [], requestCounts: {} };
  }

  const { data: scopedCust } = await supabase
    .from("customers")
    .select("*")
    .in("id", customerIds.slice(0, 300))
    .order("updated_at", { ascending: false });

  return {
    staff,
    customers: (scopedCust as CustomerRecord[] | null) ?? [],
    requestCounts,
  };
}
