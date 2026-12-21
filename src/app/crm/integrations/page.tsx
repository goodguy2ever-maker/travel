import { requireCrmStaff } from "@/lib/auth/session";
import { maskSecret, readTourvisorIntegrationConfig } from "@/lib/crm/tourvisor";
import { PAYMENT_GATEWAY_URL } from "@/lib/data/defaults";
import { getSiteUrl } from "@/lib/utils";
import { CrmIntegrationsClient } from "@/components/crm/CrmIntegrationsClient";

export const dynamic = "force-dynamic";

export default async function CrmIntegrationsPage() {
  const staff = await requireCrmStaff(["director", "branch_head"]);
  const { config, migrationPending } = await readTourvisorIntegrationConfig();

  return (
    <CrmIntegrationsClient
      staff={staff}
      maskedApiKey={maskSecret(config.tourvisor_crm_api_key)}
      maskedWebhookSecret={maskSecret(config.webhook_secret)}
      defaultBranchCode={config.default_branch_code ?? "tashkent"}
      lastSyncAt={config.last_sync_at}
      lastSyncCount={config.last_sync_count}
      lastSyncError={config.last_sync_error}
      siteUrl={getSiteUrl()}
      paymentUrl={PAYMENT_GATEWAY_URL}
      migrationPending={migrationPending}
    />
  );
}
