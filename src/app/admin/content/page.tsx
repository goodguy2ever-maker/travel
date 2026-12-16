import { requireStaff } from "@/lib/auth/session";
import { getAdminContentData } from "@/lib/data/admin-queries";
import { ContentCmsClient } from "@/components/admin/ContentCmsClient";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  await requireStaff(["admin", "content_manager"]);
  const { banner, settings } = await getAdminContentData();
  return <ContentCmsClient initialBanner={banner} initialSettings={settings} />;
}
