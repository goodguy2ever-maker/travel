import { canExportCrmData, getCrmLocale } from "@/lib/auth/session";
import { getCrmCustomersData } from "@/lib/data/crm-queries";
import { CrmCustomersClient } from "@/components/crm/CrmCustomersClient";

export const dynamic = "force-dynamic";

export default async function CrmCustomersPage() {
  const [{ staff, customers, requestCounts }, locale] = await Promise.all([
    getCrmCustomersData(),
    getCrmLocale(),
  ]);
  return (
    <CrmCustomersClient
      locale={locale}
      customers={customers}
      requestCounts={requestCounts}
      canExport={canExportCrmData(staff)}
    />
  );
}
