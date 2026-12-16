import { requireStaff } from "@/lib/auth/session";
import { getAdminCategories } from "@/lib/data/admin-queries";
import { CategoriesManagerClient } from "@/components/admin/CategoriesManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  await requireStaff(["admin", "content_manager"]);
  const categories = await getAdminCategories();
  return <CategoriesManagerClient categories={categories} />;
}
