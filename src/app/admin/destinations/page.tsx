import { requireStaff } from "@/lib/auth/session";
import { getAdminDestinations } from "@/lib/data/admin-queries";
import { DestinationsManagerClient } from "@/components/admin/DestinationsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminDestinationsPage() {
  await requireStaff(["admin", "content_manager"]);
  const destinations = await getAdminDestinations();
  return <DestinationsManagerClient destinations={destinations} />;
}
