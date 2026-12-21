"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, Shield, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { createStaffUserAction, updateStaffUserAction } from "@/lib/actions/admin";
import { BRANCH_LABELS } from "@/lib/auth/rbac";
import { Badge, Button, Input, Select } from "@/components/ui/primitives";
import type {
  ActivityLogRecord,
  AppRole,
  BranchCode,
  CrmRole,
  StaffUserRecord,
} from "@/types/database";

const CRM_ROLE_LABELS: Record<CrmRole, string> = {
  director: "Директор (все филиалы)",
  branch_head: "Руководитель филиала",
  manager: "Менеджер (свои + новые)",
  none: "Нет доступа в CRM",
};

export function UsersManagerClient({
  users,
  logs,
  crmMigrationPending = false,
}: {
  users: StaffUserRecord[];
  logs: ActivityLogRecord[];
  crmMigrationPending?: boolean;
}) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [newStaff, setNewStaff] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "manager" as AppRole,
    crm_enabled: true,
    crm_role: "manager" as CrmRole,
    branch_code: "tashkent" as BranchCode,
    can_export_crm: false,
  });

  async function handleStaffUpdate(
    u: StaffUserRecord,
    patch: Partial<{
      role: AppRole;
      is_active: boolean;
      crm_enabled: boolean;
      crm_role: CrmRole;
      branch_code: BranchCode;
      can_export_crm: boolean;
    }>
  ) {
    const nextRole = patch.role ?? u.role ?? "manager";
    const nextActive = patch.is_active ?? u.is_active;
    const nextCrmEnabled =
      patch.crm_enabled ??
      (nextRole === "content_manager" ? false : (u.crm_enabled ?? true));
    const nextCrmRole =
      patch.crm_role ??
      (nextRole === "admin"
        ? "director"
        : !nextCrmEnabled
          ? "none"
          : (u.crm_role && u.crm_role !== "none" ? u.crm_role : "manager"));
    const nextBranch = patch.branch_code ?? u.branch_code ?? "tashkent";
    const nextExport = patch.can_export_crm ?? u.can_export_crm ?? nextRole === "admin";

    const res = await updateStaffUserAction(u.id, nextRole, nextActive, {
      crm_enabled: nextCrmEnabled,
      crm_role: nextCrmRole,
      branch_code: nextBranch,
      can_export_crm: nextExport,
    });
    if (!res.ok) return toast.error(res.error);
    toast.success("Права сотрудника и доступ в CRM обновлены");
    router.refresh();
  }

  async function handleCreateStaff(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await createStaffUserAction(newStaff);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Сотрудник создан и добавлен в RBAC/CRM");
      setNewStaff({
        full_name: "",
        email: "",
        password: "",
        role: "manager",
        crm_enabled: true,
        crm_role: "manager",
        branch_code: "tashkent",
        can_export_crm: false,
      });
      router.refresh();
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
          Сотрудники, роли и доступ в CRM
        </h1>
        <p className="mt-1 text-sm text-[#222831]/70">
          Выдача доступа в CRM (/crm), ограничение по филиалам, защита базы от экспорта и аудит действий.
        </p>
      </div>

      {crmMigrationPending && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          Для сохранения расширенных прав CRM и филиалов в БД выполните миграцию{" "}
          <code className="font-mono font-semibold">
            supabase/migrations/202612210001_crm_and_visitor_analytics.sql
          </code>{" "}
          в Supabase SQL Editor.
        </div>
      )}

      {/* Add / Invite Staff Form */}
      <form
        onSubmit={handleCreateStaff}
        className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-[#D94436]" />
          <h2 className="font-display text-lg font-semibold text-[#101D2C]">
            Добавить сотрудника и настроить доступ в CRM
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#222831]/75">
              Имя и фамилия *
            </label>
            <Input
              required
              placeholder="Дилрабо Каримова"
              value={newStaff.full_name}
              onChange={(e) => setNewStaff({ ...newStaff, full_name: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#222831]/75">
              Email для входа *
            </label>
            <Input
              type="email"
              required
              placeholder="manager@dilrabo.com"
              value={newStaff.email}
              onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#222831]/75">
              Временный пароль *
            </label>
            <Input
              type="password"
              required
              minLength={8}
              placeholder="Минимум 8 символов"
              value={newStaff.password}
              onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#222831]/75">
              Системная роль (CMS)
            </label>
            <Select
              value={newStaff.role}
              onChange={(e) => {
                const role = e.target.value as AppRole;
                setNewStaff({
                  ...newStaff,
                  role,
                  crm_enabled: role !== "content_manager",
                  crm_role:
                    role === "admin"
                      ? "director"
                      : role === "manager"
                        ? "manager"
                        : "none",
                  branch_code: role === "admin" ? "all" : newStaff.branch_code,
                  can_export_crm: role === "admin",
                });
              }}
            >
              <option value="manager">Manager (Продажи / CRM)</option>
              <option value="content_manager">Content Manager (Только туры CMS)</option>
              <option value="admin">Admin (Полный доступ)</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 items-end border-t border-[#101D2C]/8 pt-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#222831]/75">
              Роль в CRM (/crm)
            </label>
            <Select
              value={newStaff.crm_role}
              onChange={(e) => {
                const crm_role = e.target.value as CrmRole;
                setNewStaff({
                  ...newStaff,
                  crm_role,
                  crm_enabled: crm_role !== "none",
                });
              }}
            >
              <option value="manager">Менеджер (свои + новые)</option>
              <option value="branch_head">Руководитель филиала</option>
              <option value="director">Директор (все филиалы)</option>
              <option value="none">Без доступа в CRM</option>
            </Select>
          </div>

          <div>
            <label className="mb-1 block text-xs font-medium text-[#222831]/75">
              Филиал
            </label>
            <Select
              value={newStaff.branch_code}
              onChange={(e) =>
                setNewStaff({ ...newStaff, branch_code: e.target.value as BranchCode })
              }
            >
              {Object.entries(BRANCH_LABELS).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </Select>
          </div>

          <label className="flex items-center gap-2 rounded-xl border border-[#101D2C]/10 bg-[#F8F7F3] px-3 py-2.5 text-xs font-medium text-[#101D2C] cursor-pointer">
            <input
              type="checkbox"
              checked={newStaff.can_export_crm}
              onChange={(e) =>
                setNewStaff({ ...newStaff, can_export_crm: e.target.checked })
              }
              className="h-4 w-4 accent-[#D94436]"
            />
            <span>Разрешить экспорт базы (CSV)</span>
          </label>

          <Button type="submit" variant="primary" disabled={creating} className="w-full">
            {creating ? "Создание..." : "Создать сотрудника"}
          </Button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[#101D2C]/10 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#101D2C]/10 bg-[#F8F7F3] text-xs uppercase text-[#222831]/60">
            <tr>
              <th className="px-4 py-3.5">Сотрудник</th>
              <th className="px-4 py-3.5">Системная роль</th>
              <th className="px-4 py-3.5">Доступ в CRM</th>
              <th className="px-4 py-3.5">Филиал</th>
              <th className="px-4 py-3.5">Экспорт CSV</th>
              <th className="px-4 py-3.5">Статус</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#101D2C]/8">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-4">
                  <div className="font-semibold text-[#101D2C] flex items-center gap-2">
                    <Shield className="h-4 w-4 shrink-0 text-[#C6A66B]" />
                    <span>{u.full_name}</span>
                  </div>
                  <p className="mt-0.5 pl-6 text-xs text-[#222831]/65">{u.email}</p>
                </td>
                <td className="px-4 py-4 w-44">
                  <Select
                    value={u.role ?? "manager"}
                    onChange={(e) =>
                      handleStaffUpdate(u, { role: e.target.value as AppRole })
                    }
                  >
                    <option value="admin">Admin</option>
                    <option value="manager">Manager</option>
                    <option value="content_manager">Content Manager</option>
                  </Select>
                </td>
                <td className="px-4 py-4 w-56">
                  <div className="flex flex-col gap-1.5">
                    <Select
                      value={u.crm_enabled === false ? "none" : (u.crm_role ?? "manager")}
                      onChange={(e) => {
                        const crmRole = e.target.value as CrmRole;
                        handleStaffUpdate(u, {
                          crm_role: crmRole,
                          crm_enabled: crmRole !== "none",
                        });
                      }}
                    >
                      {Object.entries(CRM_ROLE_LABELS).map(([k, lbl]) => (
                        <option key={k} value={k}>
                          {lbl}
                        </option>
                      ))}
                    </Select>
                  </div>
                </td>
                <td className="px-4 py-4 w-44">
                  <Select
                    value={u.branch_code ?? "tashkent"}
                    onChange={(e) =>
                      handleStaffUpdate(u, { branch_code: e.target.value as BranchCode })
                    }
                  >
                    {Object.entries(BRANCH_LABELS).map(([code, lbl]) => (
                      <option key={code} value={code}>
                        {lbl}
                      </option>
                    ))}
                  </Select>
                </td>
                <td className="px-4 py-4">
                  <button
                    type="button"
                    onClick={() =>
                      handleStaffUpdate(u, { can_export_crm: !(u.can_export_crm ?? false) })
                    }
                    className="cursor-pointer inline-flex items-center gap-1"
                    title="Защита клиентской базы от выгрузки"
                  >
                    <Badge variant={u.can_export_crm ? "success" : "default"}>
                      <Lock className="mr-1 h-3 w-3" />
                      {u.can_export_crm ? "Разрешён" : "Запрещён"}
                    </Badge>
                  </button>
                </td>
                <td className="px-4 py-4">
                  <button
                    type="button"
                    onClick={() => handleStaffUpdate(u, { is_active: !u.is_active })}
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
