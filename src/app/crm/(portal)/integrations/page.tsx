import { redirect } from "next/navigation";
import { requireCrmStaff } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function CrmIntegrationsRedirectPage() {
  const staff = await requireCrmStaff();
  redirect(staff.role === "admin" ? "/admin/integrations" : "/crm");
}
