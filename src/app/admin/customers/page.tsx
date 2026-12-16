import { requireStaff } from "@/lib/auth/session";
import { getAdminCustomers } from "@/lib/data/admin-queries";
import { CustomersManagerClient } from "@/components/admin/CustomersManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  await requireStaff(["admin", "manager"]);
  const { customers, requestCounts } = await getAdminCustomers();
  return <CustomersManagerClient customers={customers} requestCounts={requestCounts} />;
}
