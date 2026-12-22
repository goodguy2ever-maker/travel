import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  canAccessCrm,
  DEMO_ADMIN_COOKIE,
  type StaffSession,
} from "./rbac";
import { loadDemoStore } from "@/lib/data/demo-loader";
import type { AppRole, BranchCode, CrmRole } from "@/types/database";

export {
  BRANCH_LABELS,
  DEMO_ADMIN_COOKIE,
  canAccessCrm,
  canAccessSection,
  canExportCrmData,
  type StaffSession,
} from "./rbac";

function deriveFallbackCrm(role: AppRole): {
  crmEnabled: boolean;
  crmRole: CrmRole;
  branchCode: BranchCode;
  canExportCrm: boolean;
} {
  if (role === "admin") {
    return { crmEnabled: true, crmRole: "director", branchCode: "all", canExportCrm: true };
  }
  if (role === "manager") {
    return { crmEnabled: true, crmRole: "manager", branchCode: "tashkent", canExportCrm: false };
  }
  return { crmEnabled: false, crmRole: "none", branchCode: "all", canExportCrm: false };
}

/**
 * Resolves the currently authenticated staff member and verifies active RBAC + CRM permissions.
 */
export const getCurrentStaff = cache(async (): Promise<StaffSession | null> => {
  if (!isSupabaseConfigured()) {
    const cookieStore = await cookies();
    const demoRole = cookieStore.get(DEMO_ADMIN_COOKIE)?.value as AppRole | undefined;
    if (!demoRole || !["admin", "manager", "content_manager"].includes(demoRole)) {
      return null;
    }
    const store = await loadDemoStore();
    const staff = store.staffUsers.find((u) => u.role === demoRole && u.is_active);
    const fb = deriveFallbackCrm(demoRole);
    return {
      userId: staff?.id ?? "staff-admin-1",
      email: staff?.email ?? `${demoRole}@dilrabo.com`,
      fullName: staff?.full_name ?? "Demo Staff",
      role: demoRole,
      crmEnabled: staff?.crm_enabled ?? fb.crmEnabled,
      crmRole: staff?.crm_role ?? fb.crmRole,
      branchCode: staff?.branch_code ?? fb.branchCode,
      canExportCrm: staff?.can_export_crm ?? fb.canExportCrm,
      isDemoMode: true,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const { data: claimsData, error: claimsError } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub;

  if (claimsError || !userId) return null;

  const [profileRes, roleRes] = await Promise.all([
    supabase
      .from("users")
      .select("id, email, full_name, is_active, crm_enabled, crm_role, branch_code, can_export_crm")
      .eq("id", userId)
      .maybeSingle(),
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId)
      .maybeSingle(),
  ]);

  let profile: {
    id: string;
    email: string;
    full_name: string;
    is_active: boolean;
    crm_enabled?: boolean;
    crm_role?: CrmRole;
    branch_code?: BranchCode;
    can_export_crm?: boolean;
  } | null = profileRes.data;

  // Backward-compatible fallback before CRM migration runs
  if (!profile && profileRes.error) {
    const legacy = await supabase
      .from("users")
      .select("id, email, full_name, is_active")
      .eq("id", userId)
      .maybeSingle();
    profile = legacy.data;
  }

  const roleRow = roleRes.data;
  if (!profile || !profile.is_active || !roleRow?.role) return null;

  const role = roleRow.role as AppRole;
  const fb = deriveFallbackCrm(role);

  return {
    userId: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    role,
    crmEnabled: typeof profile.crm_enabled === "boolean" ? profile.crm_enabled : fb.crmEnabled,
    crmRole: profile.crm_role ?? fb.crmRole,
    branchCode: profile.branch_code ?? fb.branchCode,
    canExportCrm:
      typeof profile.can_export_crm === "boolean" ? profile.can_export_crm : fb.canExportCrm,
    isDemoMode: false,
  };
});

export async function requireStaff(allowedRoles?: AppRole[]): Promise<StaffSession> {
  const session = await getCurrentStaff();
  if (!session) {
    redirect("/admin/login");
  }
  if (allowedRoles && !allowedRoles.includes(session.role)) {
    redirect("/admin?forbidden=1");
  }
  return session;
}

export async function getCrmLocale(): Promise<"ru" | "uz"> {
  const cookieStore = await cookies();
  return cookieStore.get("sh_crm_locale")?.value === "uz" ? "uz" : "ru";
}

export async function requireCrmStaff(allowedCrmRoles?: CrmRole[]): Promise<StaffSession> {
  const session = await getCurrentStaff();
  if (!session) {
    redirect("/crm/login?next=/crm");
  }
  if (!canAccessCrm(session)) {
    redirect("/admin?crm_denied=1");
  }
  if (
    allowedCrmRoles &&
    session.role !== "admin" &&
    !allowedCrmRoles.includes(session.crmRole)
  ) {
    redirect("/crm?forbidden=1");
  }
  return session;
}
