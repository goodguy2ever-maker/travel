import { requireStaff } from "@/lib/auth/session";
import { getAdminCategories, getAdminDestinations } from "@/lib/data/admin-queries";
import { TourEditorForm } from "@/components/admin/TourEditorForm";

export const dynamic = "force-dynamic";

export default async function AdminNewTourPage() {
  await requireStaff(["admin", "content_manager"]);
  const [destinations, categories] = await Promise.all([
    getAdminDestinations(),
    getAdminCategories(),
  ]);

  return <TourEditorForm destinations={destinations} categories={categories} />;
}
