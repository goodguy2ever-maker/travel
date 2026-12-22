import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { canAccessCrm, getCurrentStaff } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PortalLoginClient } from "@/components/auth/PortalLoginClient";

export const metadata: Metadata = {
  title: { absolute: "Dilrabo CRM — Sales Workspace" },
  robots: { index: false, follow: false },
};

export default async function CrmLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [{ next }, staff] = await Promise.all([searchParams, getCurrentStaff()]);
  const safeNext =
    next && next.startsWith("/crm") && !next.startsWith("//") && next !== "/crm/login"
      ? next
      : undefined;

  if (staff) {
    if (canAccessCrm(staff)) {
      redirect(safeNext ?? "/crm");
    }
    redirect("/admin");
  }

  return (
    <PortalLoginClient
      portal="crm"
      supabaseConfigured={isSupabaseConfigured()}
      nextPath={safeNext}
    />
  );
}
