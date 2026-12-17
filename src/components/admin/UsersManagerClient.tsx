"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Shield, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { createStaffUserAction, updateStaffUserAction } from "@/lib/actions/admin";
import { Badge, Button, Input, Select } from "@/components/ui/primitives";
import type { ActivityLogRecord, AppRole, StaffUserRecord } from "@/types/database";

export function UsersManagerClient({
  users,
  logs,
}: {
  users: StaffUserRecord[];
  logs: ActivityLogRecord[];
}) {
  const router = useRouter();
  const [creating, setCreating] = useState(false);
  const [newStaff, setNewStaff] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "manager" as AppRole,
  });

  async function handleRoleChange(userId: string, role: AppRole, isActive: boolean) {
    const res = await updateStaffUserAction(userId, role, isActive);
    if (!res.ok) return toast.error(res.error);
    toast.success("Права сотрудника обновлены");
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
      toast.success("Сотрудник создан и добавлен в RBAC");
      setNewStaff({ full_name: "", email: "", password: "", role: "manager" });
      router.refresh();
    } finally {
      setCreating(false);
    }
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

      {/* Add / Invite Staff Form */}
      <form
        onSubmit={handleCreateStaff}
        className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4 shadow-sm"
      >
        <div className="flex items-center gap-2">
          <UserPlus className="h-5 w-5 text-[#D94436]" />
          <h2 className="font-display text-lg font-semibold text-[#101D2C]">
            Добавить сотрудника (Admin / Manager / Content Manager)
          </h2>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5 items-end">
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
              Роль
            </label>
            <Select
              value={newStaff.role}
              onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value as AppRole })}
            >
              <option value="manager">Manager (Заявки и клиенты)</option>
              <option value="content_manager">Content Manager (Туры и контент)</option>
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
