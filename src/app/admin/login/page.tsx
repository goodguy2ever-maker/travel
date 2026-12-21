import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { canAccessCrm, getCurrentStaff } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

export const metadata: Metadata = {
  title: { absolute: "Staff Login | Dilrabo Portal" },
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [{ next }, staff] = await Promise.all([searchParams, getCurrentStaff()]);
  const safeNext =
    next && next.startsWith("/") && !next.startsWith("//")
      ? next
      : undefined;

  if (staff) {
    if (safeNext?.startsWith("/crm") && canAccessCrm(staff)) {
      redirect(safeNext);
    }
    if (staff.role === "manager" && canAccessCrm(staff)) {
      redirect("/crm");
    }
    redirect("/admin");
  }

  return (
    <AdminLoginClient
      supabaseConfigured={isSupabaseConfigured()}
      nextPath={safeNext}
    />
  );
}
