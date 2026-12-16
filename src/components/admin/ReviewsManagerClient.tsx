"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Star } from "lucide-react";
import { toast } from "sonner";
import { createReviewAction, updateReviewStatusAction } from "@/lib/actions/admin";
import { pickTranslation } from "@/lib/i18n/config";
import { Badge, Button, Input, Select, Textarea } from "@/components/ui/primitives";
import type { ReviewRecord, ReviewStatus } from "@/types/database";

export function ReviewsManagerClient({ reviews }: { reviews: ReviewRecord[] }) {
  const router = useRouter();
  const [form, setForm] = useState({
    author_name: "",
    author_location: "",
    rating: "5",
    trip_label_ru: "",
    content_ru: "",
    content_uz: "",
    content_en: "",
    status: "published" as ReviewStatus,
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    const res = await createReviewAction({
      ...form,
      rating: Number(form.rating) || 5,
    });
    if (!res.ok) return toast.error(res.error);
    toast.success("Отзыв добавлен");
    setForm({
      author_name: "",
      author_location: "",
      rating: "5",
      trip_label_ru: "",
      content_ru: "",
      content_uz: "",
      content_en: "",
      status: "published",
    });
    router.refresh();
  }

  async function handleStatus(id: string, status: ReviewStatus) {
    const res = await updateReviewStatusAction(id, status);
    if (!res.ok) return toast.error(res.error);
    toast.success(`Статус отзыва: ${status}`);
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
          Управление отзывами
        </h1>
        <p className="mt-1 text-sm text-[#222831]/70">
          Добавление и модерация отзывов клиентов с поддержкой трёх языков.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4 shadow-sm"
      >
        <h2 className="font-display text-lg font-semibold text-[#101D2C]">Добавить отзыв</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Input
            required
            placeholder="Имя клиента *"
            value={form.author_name}
            onChange={(e) => setForm({ ...form, author_name: e.target.value })}
          />
          <Input
            placeholder="Город (Ташкент)"
            value={form.author_location}
            onChange={(e) => setForm({ ...form, author_location: e.target.value })}
          />
          <Input
            placeholder="Поездка (Анталья • 2026)"
            value={form.trip_label_ru}
            onChange={(e) => setForm({ ...form, trip_label_ru: e.target.value })}
          />
          <Select
            value={form.rating}
            onChange={(e) => setForm({ ...form, rating: e.target.value })}
          >
            <option value="5">5 звёзд</option>
            <option value="4">4 звезды</option>
            <option value="3">3 звезды</option>
          </Select>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Textarea
            required
            rows={2}
            placeholder="Текст отзыва (RU) *"
            value={form.content_ru}
            onChange={(e) => setForm({ ...form, content_ru: e.target.value })}
          />
          <Textarea
            rows={2}
            placeholder="Sharh matni (UZ)"
            value={form.content_uz}
            onChange={(e) => setForm({ ...form, content_uz: e.target.value })}
          />
          <Textarea
            rows={2}
            placeholder="Review text (EN)"
            value={form.content_en}
            onChange={(e) => setForm({ ...form, content_en: e.target.value })}
          />
        </div>

        <Button type="submit" variant="gold">
          <Plus className="h-4 w-4" />
          Добавить отзыв
        </Button>
      </form>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {reviews.map((rev) => {
          const tr = pickTranslation(rev.reviews_translations, "ru");
          return (
            <div
              key={rev.id}
              className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-semibold text-[#101D2C]">{rev.author_name}</p>
                  <p className="text-xs text-[#222831]/60">{rev.author_location}</p>
                </div>
                <Badge
                  variant={
                    rev.status === "published"
                      ? "success"
                      : rev.status === "pending"
                        ? "warning"
                        : "default"
                  }
                >
                  {rev.status}
                </Badge>
              </div>
              <div className="flex gap-1 text-[#C6A66B]">
                {Array.from({ length: rev.rating }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="text-sm text-[#222831]/80">{tr?.content ?? ""}</p>
              <div className="flex gap-2">
                {rev.status !== "published" && (
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => handleStatus(rev.id, "published")}
                  >
                    Опубликовать
                  </Button>
                )}
                {rev.status !== "hidden" && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleStatus(rev.id, "hidden")}
                  >
                    Скрыть
                  </Button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
