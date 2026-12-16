"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe2, Plus, Save } from "lucide-react";
import { toast } from "sonner";
import { upsertDestinationAction } from "@/lib/actions/admin";
import { pickTranslation } from "@/lib/i18n/config";
import { Badge, Button, Input } from "@/components/ui/primitives";
import type { DestinationRecord } from "@/types/database";

export function DestinationsManagerClient({
  destinations,
}: {
  destinations: DestinationRecord[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [form, setForm] = useState({
    slug: "",
    country_code: "",
    image_url: "",
    is_popular: true,
    is_published: true,
    sort_order: "1",
    name_ru: "",
    name_uz: "",
    name_en: "",
    short_ru: "",
    short_uz: "",
    short_en: "",
    cities_ru: "",
    seo_title_ru: "",
    seo_desc_ru: "",
  });

  function startEdit(dest: DestinationRecord) {
    const ru = pickTranslation(dest.destination_translations, "ru");
    const uz = dest.destination_translations.find((t) => t.locale === "uz");
    const en = dest.destination_translations.find((t) => t.locale === "en");
    setEditingId(dest.id);
    setForm({
      slug: dest.slug,
      country_code: dest.country_code ?? "",
      image_url: dest.image_url ?? "",
      is_popular: dest.is_popular,
      is_published: dest.is_published,
      sort_order: String(dest.sort_order),
      name_ru: ru?.name ?? "",
      name_uz: uz?.name ?? "",
      name_en: en?.name ?? "",
      short_ru: ru?.short_description ?? "",
      short_uz: uz?.short_description ?? "",
      short_en: en?.short_description ?? "",
      cities_ru: (ru?.popular_cities ?? []).join(", "),
      seo_title_ru: ru?.seo_title ?? "",
      seo_desc_ru: ru?.seo_description ?? "",
    });
  }

  function resetForm() {
    setEditingId(undefined);
    setForm({
      slug: "",
      country_code: "",
      image_url: "",
      is_popular: true,
      is_published: true,
      sort_order: String(destinations.length + 1),
      name_ru: "",
      name_uz: "",
      name_en: "",
      short_ru: "",
      short_uz: "",
      short_en: "",
      cities_ru: "",
      seo_title_ru: "",
      seo_desc_ru: "",
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const res = await upsertDestinationAction({
      id: editingId,
      ...form,
      sort_order: Number(form.sort_order) || 0,
    });
    if (!res.ok) return toast.error(res.error);
    toast.success("Направление сохранено");
    resetForm();
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
            Управление направлениями
          </h1>
          <p className="mt-1 text-sm text-[#222831]/70">
            Страны, популярные города, переводы на 3 языка и SEO.
          </p>
        </div>
        {editingId && (
          <Button variant="outline" onClick={resetForm}>
            <Plus className="h-4 w-4" />
            Новое направление
          </Button>
        )}
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4 shadow-sm"
      >
        <h2 className="font-display text-lg font-semibold text-[#101D2C]">
          {editingId ? "Редактировать направление" : "Добавить направление"}
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <Input
            required
            placeholder="Slug (turkey)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
          <Input
            placeholder="Код (TR)"
            value={form.country_code}
            onChange={(e) => setForm({ ...form, country_code: e.target.value })}
          />
          <Input
            placeholder="URL изображения"
            value={form.image_url}
            onChange={(e) => setForm({ ...form, image_url: e.target.value })}
          />
          <Input
            type="number"
            placeholder="Порядок"
            value={form.sort_order}
            onChange={(e) => setForm({ ...form, sort_order: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            required
            placeholder="Название (RU) *"
            value={form.name_ru}
            onChange={(e) => setForm({ ...form, name_ru: e.target.value })}
          />
          <Input
            placeholder="Nomi (UZ)"
            value={form.name_uz}
            onChange={(e) => setForm({ ...form, name_uz: e.target.value })}
          />
          <Input
            placeholder="Name (EN)"
            value={form.name_en}
            onChange={(e) => setForm({ ...form, name_en: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            placeholder="Краткое описание (RU)"
            value={form.short_ru}
            onChange={(e) => setForm({ ...form, short_ru: e.target.value })}
          />
          <Input
            placeholder="Qisqa tavsif (UZ)"
            value={form.short_uz}
            onChange={(e) => setForm({ ...form, short_uz: e.target.value })}
          />
          <Input
            placeholder="Short description (EN)"
            value={form.short_en}
            onChange={(e) => setForm({ ...form, short_en: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            placeholder="Города через запятую (Анталья, Стамбул)"
            value={form.cities_ru}
            onChange={(e) => setForm({ ...form, cities_ru: e.target.value })}
          />
          <Input
            placeholder="SEO Title (RU)"
            value={form.seo_title_ru}
            onChange={(e) => setForm({ ...form, seo_title_ru: e.target.value })}
          />
          <Input
            placeholder="SEO Description (RU)"
            value={form.seo_desc_ru}
            onChange={(e) => setForm({ ...form, seo_desc_ru: e.target.value })}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex gap-6 text-sm">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_popular}
                onChange={(e) => setForm({ ...form, is_popular: e.target.checked })}
              />
              Популярное направление
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.is_published}
                onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
              />
              Опубликовано
            </label>
          </div>
          <Button type="submit" variant="gold">
            <Save className="h-4 w-4" />
            Сохранить
          </Button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {destinations.map((dest) => {
          const ru = pickTranslation(dest.destination_translations, "ru");
          return (
            <div
              key={dest.id}
              className="rounded-2xl border border-[#101D2C]/10 bg-white p-5 space-y-3 shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Globe2 className="h-4 w-4 text-[#C6A66B]" />
                  <h3 className="font-display text-lg font-semibold text-[#101D2C]">
                    {ru?.name ?? dest.slug}
                  </h3>
                </div>
                {dest.is_popular && <Badge variant="gold">Popular</Badge>}
              </div>
              <p className="text-xs text-[#222831]/70 line-clamp-2">
                {ru?.short_description ?? "—"}
              </p>
              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-[#222831]/55">/{dest.slug}</span>
                <Button size="sm" variant="outline" onClick={() => startEdit(dest)}>
                  Редактировать
                </Button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
