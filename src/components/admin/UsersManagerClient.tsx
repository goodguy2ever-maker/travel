"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2, Lock, Shield, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { createStaffUserAction, updateStaffUserAction } from "@/lib/actions/admin";
import { Badge, Button, Input, Select } from "@/components/ui/primitives";
import type {
  ActivityLogRecord,
  AppRole,
  StaffUserRecord,
} from "@/types/database";

export function UsersManagerClient({
  users,
  logs,
  crmMigrationPending = false,
}: {
  users: StaffUserRecord[];
  logs: ActivityLogRecord[];
  crmMigrationPending?: boolean;
}) {
  const [creating, setCreating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [unlockInputs, setUnlockInputs] = useState(false);
  const [pendingIds, setPendingIds] = useState<Record<string, boolean>>({});
  const [optimisticOverrides, setOptimisticOverrides] = useState<
    Record<string, Partial<Pick<StaffUserRecord, "role" | "is_active" | "can_export_crm">>>
  >({});
  const [newStaff, setNewStaff] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "manager" as AppRole,
    can_export_crm: false,
  });

  async function handleStaffUpdate(
    u: StaffUserRecord,
    patch: Partial<{
      role: AppRole;
      is_active: boolean;
      can_export_crm: boolean;
    }>
  ) {
    const merged = { ...u, ...optimisticOverrides[u.id] };
    const nextRole = patch.role ?? merged.role ?? "manager";
    const nextActive = patch.is_active ?? merged.is_active;
    const nextCrmEnabled = nextRole !== "content_manager";
    const nextCrmRole =
      nextRole === "admin" ? "director" : nextRole === "manager" ? "manager" : "none";
    const nextBranch = nextRole === "admin" ? "all" : "fergana";
    const nextExport =
      patch.can_export_crm ??
      (patch.role ? nextRole === "admin" : (merged.can_export_crm ?? nextRole === "admin"));

    setOptimisticOverrides((prev) => ({
      ...prev,
      [u.id]: {
        role: nextRole,
        is_active: nextActive,
        can_export_crm: nextExport,
      },
    }));
    setPendingIds((prev) => ({ ...prev, [u.id]: true }));

    try {
      const res = await updateStaffUserAction(u.id, nextRole, nextActive, {
        crm_enabled: nextCrmEnabled,
        crm_role: nextCrmRole,
        branch_code: nextBranch,
        can_export_crm: nextExport,
      });
      if (!res.ok) {
        setOptimisticOverrides((prev) => {
          const copy = { ...prev };
          delete copy[u.id];
          return copy;
        });
        return toast.error(res.error);
      }
      toast.success(
        patch.is_active !== undefined
          ? nextActive
            ? "Сотрудник активирован"
            : "Сотрудник отключён"
          : "Права сотрудника обновлены"
      );
    } finally {
      setPendingIds((prev) => ({ ...prev, [u.id]: false }));
    }
  }

  async function handleCreateStaff(e: React.FormEvent) {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await createStaffUserAction({
        ...newStaff,
        crm_enabled: newStaff.role !== "content_manager",
        crm_role:
          newStaff.role === "admin"
            ? "director"
            : newStaff.role === "manager"
              ? "manager"
              : "none",
        branch_code: newStaff.role === "admin" ? "all" : "fergana",
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Сотрудник создан и получил доступ");
      setNewStaff({
        full_name: "",
        email: "",
        password: "",
        role: "manager",
        can_export_crm: false,
      });
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
          Сотрудники и доступ в CRM
        </h1>
        <p className="mt-1 text-sm text-[#222831]/70">
          Назначение «Менеджер по продажам» автоматически открывает доступ в CRM (/crm).
        </p>
      </div>

      {crmMigrationPending && (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          Для сохранения расширенных прав CRM в БД выполните миграцию{" "}
          <code className="font-mono font-semibold">
            supabase/migrations/202612210001_crm_and_visitor_analytics.sql
          </code>{" "}
          в Supabase SQL Editor.
        </div>
      )}

      {/* Add / Invite Staff Form */}
      <form
        onSubmit={handleCreateStaff}
        autoComplete="off"
        className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-[#D94436]" />
          <h2 className="font-display text-lg font-semibold text-[#101D2C]">
            Добавить сотрудника
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#222831]/75">
              Имя и фамилия *
            </label>
            <Input
              name="staff_new_fullname"
              autoComplete="off"
              readOnly={!unlockInputs}
              onFocus={() => setUnlockInputs(true)}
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
              name="staff_new_email"
              type="email"
              autoComplete="off"
              readOnly={!unlockInputs}
              onFocus={() => setUnlockInputs(true)}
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
            <div className="relative">
              <Input
                name="staff_new_password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                readOnly={!unlockInputs}
                onFocus={() => setUnlockInputs(true)}
                required
                minLength={8}
                placeholder="Минимум 8 символов"
                className="pr-10"
                value={newStaff.password}
                onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Скрыть пароль" : "Показать пароль"}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-[#222831]/55 hover:text-[#101D2C] cursor-pointer"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-[#222831]/75">
              Роль
            </label>
            <Select
              value={newStaff.role}
              onChange={(e) => {
                const role = e.target.value as AppRole;
                setNewStaff({
                  ...newStaff,
                  role,
                  can_export_crm: role === "admin",
                });
              }}
            >
              <option value="manager">Менеджер по продажам (CRM)</option>
              <option value="content_manager">Content Manager (Только туры CMS)</option>
              <option value="admin">Admin (Полный доступ)</option>
            </Select>
          </div>
          <Button type="submit" variant="primary" disabled={creating} className="w-full">
            {creating ? "Создание..." : "Создать аккаунт"}
          </Button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-[#101D2C]/10 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#101D2C]/10 bg-[#F8F7F3] text-xs uppercase text-[#222831]/60">
            <tr>
              <th className="px-5 py-3.5">Сотрудник</th>
              <th className="px-5 py-3.5">Роль</th>
              <th className="px-5 py-3.5">Доступ в CRM</th>
              <th className="px-5 py-3.5">Экспорт CSV</th>
              <th className="px-5 py-3.5">Статус</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#101D2C]/8">
            {users.map((rawUser) => {
              const u = { ...rawUser, ...optimisticOverrides[rawUser.id] };
              const busy = Boolean(pendingIds[u.id]);
              const hasCrm = u.role === "admin" || u.role === "manager";
              return (
                <tr key={u.id}>
                  <td className="px-5 py-4">
                    <div className="font-semibold text-[#101D2C] flex items-center gap-2">
                      <Shield className="h-4 w-4 shrink-0 text-[#C6A66B]" />
                      <span>{u.full_name}</span>
                    </div>
                    <p className="mt-0.5 pl-6 text-xs text-[#222831]/65">{u.email}</p>
                  </td>
                  <td className="px-5 py-4 w-64">
                    <Select
                      value={u.role ?? "manager"}
                      disabled={busy}
                      onChange={(e) =>
                        handleStaffUpdate(u, { role: e.target.value as AppRole })
                      }
                    >
                      <option value="manager">Менеджер по продажам (CRM)</option>
                      <option value="content_manager">Content Manager (CMS)</option>
                      <option value="admin">Admin</option>
                    </Select>
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={hasCrm ? "success" : "default"}>
                      {u.role === "admin"
                        ? "CRM (Директор)"
                        : hasCrm
                          ? "CRM (Менеджер)"
                          : "Без CRM"}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        handleStaffUpdate(u, { can_export_crm: !(u.can_export_crm ?? false) })
                      }
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium transition ${
                        u.can_export_crm
                          ? "border-[#090F43]/25 bg-[#090F43]/8 text-[#090F43] hover:bg-[#090F43]/15"
                          : "border-[#101D2C]/15 bg-[#F8F7F3] text-[#222831]/70 hover:bg-[#E9EAEC]"
                      } cursor-pointer disabled:opacity-60`}
                      title="Нажмите, чтобы разрешить или запретить экспорт CSV"
                    >
                      <Lock className="h-3 w-3" />
                      <span>{u.can_export_crm ? "Разрешён" : "Запрещён"}</span>
                    </button>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => handleStaffUpdate(u, { is_active: !u.is_active })}
                      aria-pressed={u.is_active}
                      title="Нажмите, чтобы активировать или отключить сотрудника"
                      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition cursor-pointer disabled:opacity-60 ${
                        u.is_active
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                          : "border-red-300 bg-red-50 text-red-700 hover:bg-red-100"
                      }`}
                    >
                      {busy ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <span
                          className={`h-2 w-2 rounded-full ${
                            u.is_active ? "bg-emerald-600" : "bg-red-500"
                          }`}
                        />
                      )}
                      <span>{u.is_active ? "Активен" : "Отключён"}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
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
