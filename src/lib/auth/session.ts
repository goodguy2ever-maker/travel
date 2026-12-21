import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { DEMO_ADMIN_COOKIE, type StaffSession } from "./rbac";
import type { AppRole } from "@/types/database";

async function loadDemoStore() {
  const { getDemoStore } = await import("@/lib/data/demo-store");
  return getDemoStore();
}

export { DEMO_ADMIN_COOKIE, canAccessSection, type StaffSession } from "./rbac";

/**
 * Resolves the currently authenticated staff member and verifies active RBAC role.
 * When Supabase is configured, strictly uses Supabase Auth + DB user_roles.
 * When Supabase env vars are absent (local preview), supports demo session cookie.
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
    return {
      userId: staff?.id ?? "staff-admin-1",
      email: staff?.email ?? `${demoRole}@dilrabo.com`,
      fullName: staff?.full_name ?? "Demo Staff",
      role: demoRole,
      isDemoMode: true,
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const [{ data: profile }, { data: roleRow }] = await Promise.all([
    supabase
      .from("users")
      .select("id, email, full_name, is_active")
      .eq("id", user.id)
      .maybeSingle(),
    supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", user.id)
      .maybeSingle(),
  ]);

  if (!profile || !profile.is_active || !roleRow?.role) return null;

  return {
    userId: profile.id,
    email: profile.email,
    fullName: profile.full_name,
    role: roleRow.role as AppRole,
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
