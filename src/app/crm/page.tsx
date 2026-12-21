import { getCrmWorkspaceData } from "@/lib/data/crm-queries";
import { CrmPipelineClient } from "@/components/crm/CrmPipelineClient";

export const dynamic = "force-dynamic";

export default async function CrmPipelinePage() {
  const {
    staff,
    deals,
    notesByRequest,
    travelersByRequest,
    managers,
    migrationPending,
  } = await getCrmWorkspaceData();

  return (
    <CrmPipelineClient
      staff={staff}
      deals={deals}
      notesByRequest={notesByRequest}
      travelersByRequest={travelersByRequest}
      managers={managers}
      migrationPending={migrationPending}
    />
  );
}
