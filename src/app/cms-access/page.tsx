import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { canAccessCrm, getCurrentStaff } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { PortalLoginClient } from "@/components/auth/PortalLoginClient";

export const metadata: Metadata = {
  title: { absolute: "Dilrabo CMS — System Access" },
  robots: { index: false, follow: false },
};

export default async function CmsAccessPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const [{ next }, staff] = await Promise.all([searchParams, getCurrentStaff()]);
  const safeNext =
    next && next.startsWith("/admin") && !next.startsWith("//")
      ? next
      : undefined;

  if (staff) {
    if (staff.role === "manager" && canAccessCrm(staff)) {
      redirect("/crm");
    }
    redirect(safeNext ?? "/admin");
  }

  return (
    <PortalLoginClient
      portal="cms"
      supabaseConfigured={isSupabaseConfigured()}
      nextPath={safeNext}
    />
  );
}
