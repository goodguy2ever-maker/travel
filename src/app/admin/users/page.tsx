import { requireStaff } from "@/lib/auth/session";
import { getAdminUsersAndLogs } from "@/lib/data/admin-queries";
import { UsersManagerClient } from "@/components/admin/UsersManagerClient";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  await requireStaff(["admin"]);
  const { users, logs, crmMigrationPending } = await getAdminUsersAndLogs();
  return (
    <UsersManagerClient
      users={users}
      logs={logs}
      crmMigrationPending={crmMigrationPending}
    />
  );
}
