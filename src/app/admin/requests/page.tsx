import { requireStaff } from "@/lib/auth/session";
import { getAdminRequests } from "@/lib/data/admin-queries";
import { RequestsManagerClient } from "@/components/admin/RequestsManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminRequestsPage() {
  await requireStaff(["admin", "manager"]);
  const { requests, notesByRequest, managers } = await getAdminRequests();

  return (
    <RequestsManagerClient
      requests={requests}
      notesByRequest={notesByRequest}
      managers={managers}
    />
  );
}
