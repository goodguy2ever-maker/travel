"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Archive, CheckCircle2, Copy, Edit, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  deleteTourAction,
  duplicateTourAction,
  updateTourStatusAction,
} from "@/lib/actions/admin";
import { pickTranslation } from "@/lib/i18n/config";
import { formatMoney } from "@/lib/utils";
import { Badge, Button, Input, Select } from "@/components/ui/primitives";
import type { AppRole, TourRecord, TourStatus } from "@/types/database";

export function ToursManagerClient({
  tours,
  role,
}: {
  tours: TourRecord[];
  role: AppRole;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const filtered = tours.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      const title = pickTranslation(t.tour_translations, "ru")?.title ?? "";
      return (
        title.toLowerCase().includes(q) ||
        t.slug.toLowerCase().includes(q)
      );
    }
    return true;
  });

  async function handleStatus(id: string, status: TourStatus) {
    const res = await updateTourStatusAction(id, status);
    if (!res.ok) return toast.error(res.error);
    toast.success(`Статус обновлён: ${status}`);
    router.refresh();
  }

  async function handleDuplicate(id: string) {
    const res = await duplicateTourAction(id);
    if (!res.ok) return toast.error(res.error);
    toast.success("Тур дублирован в черновики");
    router.refresh();
  }

  async function handleDelete(id: string) {
    if (!confirm("Удалить тур? История заявок сохранится.")) return;
    const res = await deleteTourAction(id);
    if (!res.ok) return toast.error(res.error);
    toast.success("Тур удалён");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
            Управление турпакетами
          </h1>
          <p className="mt-1 text-sm text-[#222831]/70">
            Создание, перевод (RU/UZ/EN), публикация и архивирование туров.
          </p>
        </div>
        <Link href="/admin/tours/new">
          <Button variant="gold">
            <Plus className="h-4 w-4" />
            Создать тур
          </Button>
        </Link>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-[#222831]/40" />
          <Input
            className="pl-10"
            placeholder="Поиск по названию или slug..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select
          className="sm:w-52"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">Все статусы</option>
          <option value="published">Опубликованные</option>
          <option value="draft">Черновики</option>
          <option value="archived">Архив</option>
        </Select>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#101D2C]/10 bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#101D2C]/10 bg-[#F8F7F3] text-xs uppercase text-[#222831]/60">
            <tr>
              <th className="px-5 py-3.5">Название / Slug</th>
              <th className="px-5 py-3.5">Направление</th>
              <th className="px-5 py-3.5">Цена</th>
              <th className="px-5 py-3.5">Дни</th>
              <th className="px-5 py-3.5">Статус</th>
              <th className="px-5 py-3.5 text-right">Действия</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#101D2C]/8">
            {filtered.map((tour) => {
              const tr = pickTranslation(tour.tour_translations, "ru");
              const destTr = pickTranslation(tour.destination?.destination_translations, "ru");
              return (
                <tr key={tour.id} className="hover:bg-[#F8F7F3]/60">
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#101D2C]">{tr?.title ?? tour.slug}</p>
                    <p className="text-xs text-[#222831]/55">/{tour.slug}</p>
                  </td>
                  <td className="px-5 py-4 text-[#222831]/80">{destTr?.name ?? "—"}</td>
                  <td className="px-5 py-4 font-semibold text-[#101D2C]">
                    {formatMoney(tour.base_price, tour.currency, "ru")}
                  </td>
                  <td className="px-5 py-4 text-[#222831]/75">{tour.days} дн.</td>
                  <td className="px-5 py-4">
                    <Badge
                      variant={
                        tour.status === "published"
                          ? "success"
                          : tour.status === "draft"
                            ? "warning"
                            : "default"
                      }
                    >
                      {tour.status}
                    </Badge>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1.5">
                      <Link
                        href={`/admin/tours/${tour.id}`}
                        className="rounded-lg border border-[#101D2C]/15 p-2 text-[#101D2C] hover:bg-[#E9EAEC]"
                        title="Редактировать"
                      >
                        <Edit className="h-4 w-4" />
                      </Link>
                      {tour.status !== "published" && (
                        <button
                          type="button"
                          onClick={() => handleStatus(tour.id, "published")}
                          className="rounded-lg border border-emerald-200 p-2 text-emerald-700 hover:bg-emerald-50 cursor-pointer"
                          title="Опубликовать"
                        >
                          <CheckCircle2 className="h-4 w-4" />
                        </button>
                      )}
                      {tour.status !== "archived" && (
                        <button
                          type="button"
                          onClick={() => handleStatus(tour.id, "archived")}
                          className="rounded-lg border border-amber-200 p-2 text-amber-700 hover:bg-amber-50 cursor-pointer"
                          title="В архив"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDuplicate(tour.id)}
                        className="rounded-lg border border-[#101D2C]/15 p-2 text-[#101D2C] hover:bg-[#E9EAEC] cursor-pointer"
                        title="Дублировать"
                      >
                        <Copy className="h-4 w-4" />
                      </button>
                      {role === "admin" && (
                        <button
                          type="button"
                          onClick={() => handleDelete(tour.id)}
                          className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 cursor-pointer"
                          title="Удалить"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
