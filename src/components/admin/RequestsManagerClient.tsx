"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Download, MessageSquarePlus, Search } from "lucide-react";
import { toast } from "sonner";
import {
  addRequestNoteAction,
  assignRequestManagerAction,
  updateRequestStatusAction,
} from "@/lib/actions/admin";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { Badge, Button, Input, Select, Textarea } from "@/components/ui/primitives";
import type {
  RequestNoteRecord,
  RequestRecord,
  RequestStatus,
  StaffUserRecord,
} from "@/types/database";

const ALL_STATUSES: RequestStatus[] = [
  "new",
  "contacted",
  "in_progress",
  "offer_sent",
  "confirmed",
  "rejected",
  "completed",
];

export function RequestsManagerClient({
  requests,
  notesByRequest,
  managers,
}: {
  requests: RequestRecord[];
  notesByRequest: Record<string, RequestNoteRecord[]>;
  managers: StaffUserRecord[];
}) {
  const router = useRouter();
  const dict = getDictionary("ru");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState("");
  const [selectedId, setSelectedId] = useState<string>(requests[0]?.id ?? "");
  const [noteDraft, setNoteDraft] = useState("");

  const filtered = requests.filter((r) => {
    if (statusFilter !== "all" && r.status !== statusFilter) return false;
    if (dateFilter && !r.created_at.startsWith(dateFilter)) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const hit = [r.full_name, r.phone, r.reference_code, r.company_name ?? ""]
        .join(" ")
        .toLowerCase();
      if (!hit.includes(q)) return false;
    }
    return true;
  });

  const selected = filtered.find((r) => r.id === selectedId) ?? filtered[0] ?? null;

  async function handleStatusChange(id: string, status: RequestStatus) {
    const res = await updateRequestStatusAction(id, status);
    if (!res.ok) return toast.error(res.error);
    toast.success("Статус заявки обновлён");
    router.refresh();
  }

  async function handleAssign(id: string, managerId: string) {
    const res = await assignRequestManagerAction(id, managerId || null);
    if (!res.ok) return toast.error(res.error);
    toast.success("Ответственный назначен");
    router.refresh();
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selected || !noteDraft.trim()) return;
    const res = await addRequestNoteAction(selected.id, noteDraft);
    if (!res.ok) return toast.error(res.error);
    setNoteDraft("");
    toast.success("Заметка добавлена");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
            Управление заявками
          </h1>
          <p className="mt-1 text-sm text-[#222831]/70">
            B2C и B2B обращения, статусы обработки, назначение менеджеров и экспорт в CSV.
          </p>
        </div>
        <Button
          type="button"
          variant="primary"
          size="sm"
          onClick={async () => {
            const res = await fetch("/api/admin/requests/export");
            if (!res.ok) {
              toast.error("Ошибка экспорта CSV");
              return;
            }
            const blob = await res.blob();
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = `requests-export-${new Date().toISOString().slice(0, 10)}.csv`;
            a.click();
            URL.revokeObjectURL(url);
          }}
        >
          <Download className="h-4 w-4 text-[#C6A66B]" />
          Экспорт CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#222831]/40" />
          <Input
            className="pl-10"
            placeholder="Имя, телефон или номер заявки..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
          <option value="all">Все статусы</option>
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {dict.statuses[s]}
            </option>
          ))}
        </Select>
        <Input
          type="date"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        {/* List */}
        <div className="lg:col-span-6 space-y-3">
          {filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#101D2C]/20 bg-white p-10 text-center text-sm text-[#222831]/65">
              Заявки не найдены.
            </div>
          ) : (
            filtered.map((req) => (
              <button
                key={req.id}
                type="button"
                onClick={() => setSelectedId(req.id)}
                className={`w-full text-left rounded-2xl border p-5 transition-all cursor-pointer ${
                  selected?.id === req.id
                    ? "border-[#C6A66B] bg-white shadow-md ring-2 ring-[#C6A66B]/20"
                    : "border-[#101D2C]/10 bg-white hover:border-[#101D2C]/30"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#9c7d44]">{req.reference_code}</span>
                  <Badge variant={req.status === "new" ? "warning" : "navy"}>
                    {dict.statuses[req.status]}
                  </Badge>
                </div>
                <p className="mt-2 font-semibold text-[#101D2C]">
                  {req.full_name} {req.company_name ? `• ${req.company_name}` : ""}
                </p>
                <p className="mt-0.5 text-xs text-[#222831]/65">
                  {req.phone} • {req.tourists_count} чел. • {req.request_type}
                </p>
                {req.tour_title && (
                  <p className="mt-2 text-xs font-medium text-[#101D2C]/80 truncate">
                    Тур: {req.tour_title}
                  </p>
                )}
              </button>
            ))
          )}
        </div>

        {/* Detail Card */}
        <div className="lg:col-span-6">
          {selected && (
            <div className="rounded-2xl border border-[#101D2C]/15 bg-white p-6 shadow-sm space-y-5">
              <div className="flex items-start justify-between gap-3 border-b border-[#101D2C]/10 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase text-[#9c7d44]">
                    {selected.reference_code} • {selected.request_type}
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-semibold text-[#101D2C]">
                    {selected.full_name}
                  </h2>
                  <p className="text-sm text-[#222831]/75">
                    {selected.phone} {selected.email ? `• ${selected.email}` : ""}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-[#222831]/55">Туристов / участников</p>
                  <p className="font-semibold text-[#101D2C]">{selected.tourists_count}</p>
                </div>
                <div>
                  <p className="text-xs text-[#222831]/55">Предпочтительная дата</p>
                  <p className="font-semibold text-[#101D2C]">
                    {selected.preferred_date ?? selected.desired_dates_text ?? "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#222831]/55">Направление / Тур</p>
                  <p className="font-semibold text-[#101D2C]">
                    {selected.tour_title ?? selected.target_destination ?? "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#222831]/55">Способ связи / Язык</p>
                  <p className="font-semibold text-[#101D2C]">
                    {selected.preferred_contact ?? "phone"} • {selected.locale.toUpperCase()}
                  </p>
                </div>
              </div>

              {selected.comment && (
                <div className="rounded-xl bg-[#F8F7F3] p-4 text-sm text-[#222831]/85">
                  <p className="text-xs font-semibold uppercase text-[#222831]/50 mb-1">
                    Комментарий клиента
                  </p>
                  {selected.comment}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 pt-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Статус заявки</label>
                  <Select
                    value={selected.status}
                    onChange={(e) =>
                      handleStatusChange(selected.id, e.target.value as RequestStatus)
                    }
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {dict.statuses[s]}
                      </option>
                    ))}
                  </Select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Ответственный менеджер</label>
                  <Select
                    value={selected.assigned_to ?? ""}
                    onChange={(e) => handleAssign(selected.id, e.target.value)}
                  >
                    <option value="">Не назначен</option>
                    {managers.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.full_name} ({m.role})
                      </option>
                    ))}
                  </Select>
                </div>
              </div>

              {/* Internal Notes */}
              <div className="border-t border-[#101D2C]/10 pt-5 space-y-4">
                <h3 className="text-sm font-semibold text-[#101D2C]">Внутренние заметки</h3>
                <form onSubmit={handleAddNote} className="space-y-2">
                  <Textarea
                    rows={2}
                    placeholder="Добавить внутренний комментарий для команды..."
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                  />
                  <Button type="submit" size="sm" variant="primary">
                    <MessageSquarePlus className="h-3.5 w-3.5" />
                    Сохранить заметку
                  </Button>
                </form>

                <div className="space-y-2.5 max-h-56 overflow-y-auto">
                  {(notesByRequest[selected.id] ?? []).map((n) => (
                    <div
                      key={n.id}
                      className="rounded-xl border border-[#101D2C]/8 bg-[#F8F7F3] p-3 text-xs"
                    >
                      <div className="flex items-center justify-between text-[#222831]/60 mb-1">
                        <span className="font-semibold text-[#101D2C]">
                          {n.author_name ?? "Менеджер"}
                        </span>
                        <span>{n.created_at.slice(0, 16).replace("T", " ")}</span>
                      </div>
                      <p className="text-[#222831]/85">{n.note}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
