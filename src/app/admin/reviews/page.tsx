import { requireStaff } from "@/lib/auth/session";
import { getAdminReviews } from "@/lib/data/admin-queries";
import { ReviewsManagerClient } from "@/components/admin/ReviewsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  await requireStaff(["admin", "content_manager"]);
  const reviews = await getAdminReviews();
  return <ReviewsManagerClient reviews={reviews} />;
}
