import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentStaff } from "@/lib/auth/session";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { AdminLoginClient } from "@/components/admin/AdminLoginClient";

export const metadata: Metadata = {
  title: "Admin Login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const staff = await getCurrentStaff();
  if (staff) {
    redirect("/admin");
  }

  return <AdminLoginClient supabaseConfigured={isSupabaseConfigured()} />;
}
