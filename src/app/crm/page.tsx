import { getCrmLocale } from "@/lib/auth/session";
import { getCrmWorkspaceData } from "@/lib/data/crm-queries";
import { CrmPipelineClient } from "@/components/crm/CrmPipelineClient";

export const dynamic = "force-dynamic";

export default async function CrmPipelinePage() {
  const [{ staff, deals, notesByRequest, travelersByRequest, managers, migrationPending }, locale] =
    await Promise.all([getCrmWorkspaceData(), getCrmLocale()]);

  return (
    <CrmPipelineClient
      locale={locale}
      staff={staff}
      deals={deals}
      notesByRequest={notesByRequest}
      travelersByRequest={travelersByRequest}
      managers={managers}
      migrationPending={migrationPending}
    />
  );
}
