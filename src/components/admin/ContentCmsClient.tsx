"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { updateContentCmsAction, uploadTourImageAction } from "@/lib/actions/admin";
import { Button, Input, Textarea } from "@/components/ui/primitives";
import type { BannerRecord, Locale, SiteSettingsMap } from "@/types/database";

export function ContentCmsClient({
  initialBanner,
  initialSettings,
}: {
  initialBanner: BannerRecord;
  initialSettings: SiteSettingsMap;
}) {
  const router = useRouter();
  const [locale, setLocale] = useState<Locale>("ru");
  const [saving, setSaving] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [banner, setBanner] = useState({
    image_url: initialBanner.image_url,
    title_ru: initialBanner.title_ru ?? "",
    title_uz: initialBanner.title_uz ?? "",
    title_en: initialBanner.title_en ?? "",
    subtitle_ru: initialBanner.subtitle_ru ?? "",
    subtitle_uz: initialBanner.subtitle_uz ?? "",
    subtitle_en: initialBanner.subtitle_en ?? "",
    cta_ru: initialBanner.cta_ru ?? "",
    cta_uz: initialBanner.cta_uz ?? "",
    cta_en: initialBanner.cta_en ?? "",
  });
  const [contacts, setContacts] = useState(initialSettings.contacts);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateContentCmsAction({ banner, contacts });
      if (!res.ok) return toast.error(res.error);
      toast.success("Контент сайта обновлён");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleBannerUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploadingBanner(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await uploadTourImageAction(fd);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setBanner((prev) => ({ ...prev, image_url: res.url }));
      toast.success("Изображение баннера загружено. Нажмите «Сохранить изменения».");
    } finally {
      setUploadingBanner(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
            Управление контентом сайта (CMS)
          </h1>
          <p className="mt-1 text-sm text-[#222831]/70">
            Главный баннер, тексты главной страницы, контакты и социальные сети.
          </p>
        </div>
        <Button type="submit" variant="gold" size="lg" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Сохранение..." : "Сохранить изменения"}
        </Button>
      </div>

      {/* Hero Banner */}
      <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#101D2C]">
            Главный баннер (Hero Section)
          </h2>
          <div className="flex rounded-xl border border-[#101D2C]/15 bg-[#F8F7F3] p-1">
            {(["ru", "uz", "en"] as Locale[]).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setLocale(loc)}
                className={`rounded-lg px-3.5 py-1 text-xs font-semibold uppercase cursor-pointer ${
                  locale === loc ? "bg-[#101D2C] text-[#F8F7F3]" : "text-[#222831]/70"
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <label className="block text-xs font-medium">Изображение главного баннера</label>
          <div className="flex flex-wrap items-center gap-4">
            {banner.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={banner.image_url}
                alt="Hero banner preview"
                className="h-24 w-44 rounded-xl border border-[#101D2C]/15 object-cover bg-[#F8F7F3]"
              />
            ) : (
              <div className="flex h-24 w-44 items-center justify-center rounded-xl border border-dashed border-[#101D2C]/20 bg-[#F8F7F3] text-xs text-[#222831]/55">
                Нет изображения
              </div>
            )}
            <div className="flex-1 min-w-[220px] space-y-2">
              <label
                className={`inline-flex items-center gap-2 rounded-xl border border-[#101D2C]/20 bg-[#F8F7F3] px-4 py-2.5 text-sm font-medium text-[#101D2C] transition hover:bg-[#E9EAEC] ${
                  uploadingBanner ? "pointer-events-none opacity-60" : "cursor-pointer"
                }`}
              >
                {uploadingBanner ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                <span>
                  {uploadingBanner
                    ? "Загрузка..."
                    : banner.image_url
                      ? "Загрузить другое фото"
                      : "Загрузить фото баннера"}
                </span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="hidden"
                  onChange={handleBannerUpload}
                />
              </label>
              <p className="text-[11px] text-[#222831]/60">
                JPG, PNG, WebP или AVIF до 5 МБ (загружается в облако автоматически).
              </p>
              <Input
                value={banner.image_url}
                onChange={(e) => setBanner({ ...banner, image_url: e.target.value })}
                placeholder="Или вставьте ссылку на изображение"
                className="h-9 text-xs"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">
            Заголовок ({locale.toUpperCase()})
          </label>
          <Input
            value={banner[`title_${locale}`]}
            onChange={(e) =>
              setBanner({ ...banner, [`title_${locale}`]: e.target.value })
            }
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">
            Подзаголовок ({locale.toUpperCase()})
          </label>
          <Textarea
            rows={2}
            value={banner[`subtitle_${locale}`]}
            onChange={(e) =>
              setBanner({ ...banner, [`subtitle_${locale}`]: e.target.value })
            }
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">
            Текст кнопки CTA ({locale.toUpperCase()})
          </label>
          <Input
            value={banner[`cta_${locale}`]}
            onChange={(e) =>
              setBanner({ ...banner, [`cta_${locale}`]: e.target.value })
            }
          />
        </div>
      </section>

      {/* Contacts & Socials */}
      <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4 shadow-sm">
        <h2 className="font-display text-xl font-semibold text-[#101D2C]">
          Контактные данные и соцсети
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Основной телефон</label>
            <Input
              value={contacts.phone}
              onChange={(e) => setContacts({ ...contacts, phone: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Дополнительный телефон</label>
            <Input
              value={contacts.phone_secondary}
              onChange={(e) => setContacts({ ...contacts, phone_secondary: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Email</label>
            <Input
              value={contacts.email}
              onChange={(e) => setContacts({ ...contacts, email: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Telegram URL</label>
            <Input
              value={contacts.telegram}
              onChange={(e) => setContacts({ ...contacts, telegram: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">WhatsApp URL</label>
            <Input
              value={contacts.whatsapp}
              onChange={(e) => setContacts({ ...contacts, whatsapp: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Instagram URL</label>
            <Input
              value={contacts.instagram}
              onChange={(e) => setContacts({ ...contacts, instagram: e.target.value })}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Адрес (RU)</label>
            <Input
              value={contacts.address_ru}
              onChange={(e) => setContacts({ ...contacts, address_ru: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Manzil (UZ)</label>
            <Input
              value={contacts.address_uz}
              onChange={(e) => setContacts({ ...contacts, address_uz: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Address (EN)</label>
            <Input
              value={contacts.address_en}
              onChange={(e) => setContacts({ ...contacts, address_en: e.target.value })}
            />
          </div>
        </div>
      </section>
    </form>
  );
}
