"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FolderTree, Save } from "lucide-react";
import { toast } from "sonner";
import { upsertCategoryAction } from "@/lib/actions/admin";
import { pickTranslation } from "@/lib/i18n/config";
import { Badge, Button, Input } from "@/components/ui/primitives";
import type { CategoryRecord } from "@/types/database";

export function CategoriesManagerClient({
  categories,
}: {
  categories: CategoryRecord[];
}) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [form, setForm] = useState({
    slug: "",
    icon: "compass",
    sort_order: String(categories.length + 1),
    is_active: true,
    name_ru: "",
    name_uz: "",
    name_en: "",
  });

  function startEdit(cat: CategoryRecord) {
    setEditingId(cat.id);
    setForm({
      slug: cat.slug,
      icon: cat.icon,
      sort_order: String(cat.sort_order),
      is_active: cat.is_active,
      name_ru: pickTranslation(cat.category_translations, "ru")?.name ?? "",
      name_uz: cat.category_translations.find((t) => t.locale === "uz")?.name ?? "",
      name_en: cat.category_translations.find((t) => t.locale === "en")?.name ?? "",
    });
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    const res = await upsertCategoryAction({
      id: editingId,
      ...form,
      sort_order: Number(form.sort_order) || 0,
    });
    if (!res.ok) return toast.error(res.error);
    toast.success("Категория сохранена");
    setEditingId(undefined);
    setForm({
      slug: "",
      icon: "compass",
      sort_order: String(categories.length + 1),
      is_active: true,
      name_ru: "",
      name_uz: "",
      name_en: "",
    });
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
          Управление категориями
        </h1>
        <p className="mt-1 text-sm text-[#222831]/70">
          Категории отдыха на трёх языках, иконки и порядок сортировки.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4 shadow-sm"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Input
            required
            placeholder="Slug (beach-holidays)"
            value={form.slug}
            onChange={(e) => setForm({ ...form, slug: e.target.value })}
          />
          <Input
            placeholder="Icon (umbrella-beach)"
            value={form.icon}
            onChange={(e) => setForm({ ...form, icon: e.target.value })}
          />
          <Input
            type="number"
            placeholder="Сортировка"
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

        <div className="flex items-center justify-between">
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={form.is_active}
              onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
            />
            Активна
          </label>
          <Button type="submit" variant="gold">
            <Save className="h-4 w-4" />
            Сохранить категорию
          </Button>
        </div>
      </form>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div
            key={cat.id}
            className="rounded-2xl border border-[#101D2C]/10 bg-white p-5 flex items-center justify-between shadow-sm"
          >
            <div>
              <div className="flex items-center gap-2">
                <FolderTree className="h-4 w-4 text-[#C6A66B]" />
                <p className="font-semibold text-[#101D2C]">
                  {pickTranslation(cat.category_translations, "ru")?.name ?? cat.slug}
                </p>
              </div>
              <p className="mt-1 text-xs text-[#222831]/60">
                #{cat.sort_order} • {cat.slug}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={cat.is_active ? "success" : "default"}>
                {cat.is_active ? "Active" : "Hidden"}
              </Badge>
              <Button size="sm" variant="outline" onClick={() => startEdit(cat)}>
                Изм.
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
