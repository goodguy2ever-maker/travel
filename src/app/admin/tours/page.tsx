import { requireStaff } from "@/lib/auth/session";
import { getAdminTours } from "@/lib/data/admin-queries";
import { ToursManagerClient } from "@/components/admin/ToursManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminToursPage() {
  const staff = await requireStaff(["admin", "content_manager"]);
  const tours = await getAdminTours();

  return <ToursManagerClient tours={tours} role={staff.role} />;
}
