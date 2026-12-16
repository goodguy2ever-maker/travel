"use client";

import { useRouter } from "next/navigation";
import { Shield } from "lucide-react";
import { toast } from "sonner";
import { updateStaffUserAction } from "@/lib/actions/admin";
import { Badge, Select } from "@/components/ui/primitives";
import type { ActivityLogRecord, AppRole, StaffUserRecord } from "@/types/database";

export function UsersManagerClient({
  users,
  logs,
}: {
  users: StaffUserRecord[];
  logs: ActivityLogRecord[];
}) {
  const router = useRouter();

  async function handleRoleChange(userId: string, role: AppRole, isActive: boolean) {
    const res = await updateStaffUserAction(userId, role, isActive);
    if (!res.ok) return toast.error(res.error);
    toast.success("Права сотрудника обновлены");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
          Сотрудники и роли (RBAC)
        </h1>
        <p className="mt-1 text-sm text-[#222831]/70">
          Управление доступом: Admin, Manager, Content Manager и журнал действий.
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#101D2C]/10 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#101D2C]/10 bg-[#F8F7F3] text-xs uppercase text-[#222831]/60">
            <tr>
              <th className="px-5 py-3.5">Сотрудник</th>
              <th className="px-5 py-3.5">Email</th>
              <th className="px-5 py-3.5">Роль</th>
              <th className="px-5 py-3.5">Статус</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#101D2C]/8">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-5 py-4 font-semibold text-[#101D2C] flex items-center gap-2">
                  <Shield className="h-4 w-4 text-[#C6A66B]" />
                  {u.full_name}
                </td>
                <td className="px-5 py-4 text-[#222831]/75">{u.email}</td>
                <td className="px-5 py-4 w-56">
                  <Select
                    value={u.role ?? "manager"}
                    onChange={(e) =>
                      handleRoleChange(u.id, e.target.value as AppRole, u.is_active)
                    }
                  >
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="content_manager">Content Manager</option>
                  </Select>
                </td>
                <td className="px-5 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleRoleChange(u.id, u.role ?? "manager", !u.is_active)
                    }
                    className="cursor-pointer"
                  >
                    <Badge variant={u.is_active ? "success" : "danger"}>
                      {u.is_active ? "Активен" : "Отключён"}
                    </Badge>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4 shadow-sm">
        <h2 className="font-display text-xl font-semibold text-[#101D2C]">
          Журнал аудита (Activity Logs)
        </h2>
        <div className="divide-y divide-[#101D2C]/8 text-xs">
          {logs.map((log) => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
              <div>
                <span className="font-semibold text-[#101D2C]">
                  {log.actor_name ?? log.actor_id ?? "System"}
                </span>{" "}
                — <span className="font-mono text-[#9c7d44]">{log.action}</span> ({log.entity_type})
              </div>
              <span className="text-[#222831]/55">
                {log.created_at.slice(0, 19).replace("T", " ")}
              </span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
