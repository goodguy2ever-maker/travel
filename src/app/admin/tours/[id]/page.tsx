import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/auth/session";
import {
  getAdminCategories,
  getAdminDestinations,
  getAdminTourById,
} from "@/lib/data/admin-queries";
import { TourEditorForm } from "@/components/admin/TourEditorForm";

export const dynamic = "force-dynamic";

export default async function AdminEditTourPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireStaff(["admin", "content_manager"]);
  const { id } = await params;

  const [tour, destinations, categories] = await Promise.all([
    getAdminTourById(id),
    getAdminDestinations(),
    getAdminCategories(),
  ]);

  if (!tour) notFound();

  return (
    <TourEditorForm
      initialTour={tour}
      destinations={destinations}
      categories={categories}
    />
  );
}
