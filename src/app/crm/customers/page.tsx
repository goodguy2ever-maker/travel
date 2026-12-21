import { canExportCrmData } from "@/lib/auth/session";
import { getCrmCustomersData } from "@/lib/data/crm-queries";
import { CrmCustomersClient } from "@/components/crm/CrmCustomersClient";

export const dynamic = "force-dynamic";

export default async function CrmCustomersPage() {
  const { staff, customers, requestCounts } = await getCrmCustomersData();
  return (
    <CrmCustomersClient
      customers={customers}
      requestCounts={requestCounts}
      canExport={canExportCrmData(staff)}
    />
  );
}
