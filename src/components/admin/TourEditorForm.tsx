"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Loader2, Plus, Save, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import {
  parseTourDocxAction,
  uploadTourImageAction,
  upsertTourAction,
} from "@/lib/actions/admin";
import { pickTranslation } from "@/lib/i18n/config";
import { slugify } from "@/lib/utils";
import { Button, Input, Select, Textarea } from "@/components/ui/primitives";
import type {
  CategoryRecord,
  DestinationRecord,
  ItineraryDay,
  Locale,
  TourRecord,
  TourStatus,
  TourTranslation,
} from "@/types/database";

interface TourEditorFormProps {
  initialTour?: TourRecord | null;
  destinations: DestinationRecord[];
  categories: CategoryRecord[];
}

function emptyTranslation(locale: Locale): TourTranslation {
  return {
    locale,
    title: "",
    city: "",
    short_description: "",
    full_description: "",
    included_items: [],
    excluded_items: [],
    itinerary: [],
    additional_conditions: "",
    seo_title: "",
    seo_description: "",
  };
}

export function TourEditorForm({
  initialTour,
  destinations,
  categories,
}: TourEditorFormProps) {
  const router = useRouter();
  const [activeLocale, setActiveLocale] = useState<Locale>("ru");
  const [saving, setSaving] = useState(false);
  const [importingDocx, setImportingDocx] = useState(false);

  const [slug, setSlug] = useState(initialTour?.slug ?? "");
  const [destinationId, setDestinationId] = useState(initialTour?.destination_id ?? "");
  const [categoryId, setCategoryId] = useState(initialTour?.category_id ?? "");
  const [tourType, setTourType] = useState<"international" | "domestic" | "corporate">(
    (initialTour?.tour_type as "international" | "domestic" | "corporate") ?? "international"
  );
  const [travelType, setTravelType] = useState<"group" | "individual" | "family" | "vip">(
    (initialTour?.travel_type as "group" | "individual" | "family" | "vip") ?? "family"
  );
  const [basePrice, setBasePrice] = useState(
    initialTour ? String(initialTour.base_price) : "0"
  );
  const [priceOnRequest, setPriceOnRequest] = useState(
    initialTour ? initialTour.base_price <= 0 : false
  );
  const [oldPrice, setOldPrice] = useState(
    initialTour?.old_price != null ? String(initialTour.old_price) : ""
  );
  const [currency, setCurrency] = useState(initialTour?.currency ?? "USD");
  const [priceType, setPriceType] = useState<"per_person" | "per_package">(
    initialTour?.price_type ?? "per_person"
  );
  const [days, setDays] = useState(String(initialTour?.days ?? 7));
  const [nights, setNights] = useState(String(initialTour?.nights ?? 6));
  const [startDate, setStartDate] = useState(initialTour?.start_date ?? "");
  const [endDate, setEndDate] = useState(initialTour?.end_date ?? "");
  const [availableSeats, setAvailableSeats] = useState(
    initialTour?.available_seats != null ? String(initialTour.available_seats) : "10"
  );
  const [minGroupSize, setMinGroupSize] = useState(
    initialTour?.min_group_size != null ? String(initialTour.min_group_size) : "2"
  );
  const [maxGroupSize, setMaxGroupSize] = useState(
    initialTour?.max_group_size != null ? String(initialTour.max_group_size) : "12"
  );
  const [singleSupplement, setSingleSupplement] = useState(
    initialTour?.single_supplement != null ? String(initialTour.single_supplement) : ""
  );
  const [hotelName, setHotelName] = useState(initialTour?.hotel_name ?? "");
  const [hotelCategory, setHotelCategory] = useState(initialTour?.hotel_category ?? "5*");
  const [roomType, setRoomType] = useState(initialTour?.room_type ?? "");
  const [mealPlan, setMealPlan] = useState(initialTour?.meal_plan ?? "BB");
  const [status, setStatus] = useState<TourStatus>(initialTour?.status ?? "draft");
  const [isFeatured, setIsFeatured] = useState(initialTour?.is_featured ?? false);
  const [isSpecialOffer, setIsSpecialOffer] = useState(
    initialTour?.is_special_offer ?? false
  );
  const [sortOrder, setSortOrder] = useState(String(initialTour?.sort_order ?? 0));

  const initTrans = (loc: Locale): TourTranslation =>
    initialTour?.tour_translations.find((t) => t.locale === loc) ?? emptyTranslation(loc);

  const [translations, setTranslations] = useState<Record<Locale, TourTranslation>>({
    ru: initTrans("ru"),
    uz: initTrans("uz"),
    en: initTrans("en"),
  });

  const [images, setImages] = useState(
    (initialTour?.tour_images ?? []).map((img) => ({
      id: img.id,
      storage_path: img.storage_path,
      url: img.url,
      is_main: img.is_main,
      sort_order: img.sort_order,
      alt_ru: img.alt_ru ?? "",
      alt_uz: img.alt_uz ?? "",
      alt_en: img.alt_en ?? "",
    }))
  );
  const [newImgUrl, setNewImgUrl] = useState("");

  const curTr = translations[activeLocale];

  function updateTr(patch: Partial<TourTranslation>) {
    setTranslations((prev) => ({
      ...prev,
      [activeLocale]: {
        ...prev[activeLocale],
        ...patch,
      },
    }));
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("file", file);
    const res = await uploadTourImageAction(fd);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setImages((prev) => [
      ...prev,
      {
        id: `img-${Date.now()}`,
        storage_path: res.storagePath,
        url: res.url,
        is_main: prev.length === 0,
        sort_order: prev.length + 1,
        alt_ru: "",
        alt_uz: "",
        alt_en: "",
      },
    ]);
    toast.success("Изображение загружено");
  }

  async function handleDocxImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setImportingDocx(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await parseTourDocxAction(fd);
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      const d = res.data;
      if (!slug && d.slugSuggestion) setSlug(d.slugSuggestion);
      if (d.days != null) setDays(String(d.days));
      if (d.nights != null) setNights(String(d.nights));
      if (d.basePrice != null && d.basePrice > 0) {
        setPriceOnRequest(false);
        setBasePrice(String(d.basePrice));
      }
      if (d.currency) setCurrency(d.currency);
      if (d.hotelName) setHotelName(d.hotelName);
      if (d.hotelCategory) setHotelCategory(d.hotelCategory);
      if (d.mealPlan) setMealPlan(d.mealPlan);

      updateTr({
        ...(d.title ? { title: d.title } : {}),
        ...(d.city ? { city: d.city } : {}),
        ...(d.shortDescription ? { short_description: d.shortDescription } : {}),
        ...(d.fullDescription ? { full_description: d.fullDescription } : {}),
        ...(d.includedItems.length > 0 ? { included_items: d.includedItems } : {}),
        ...(d.excludedItems.length > 0 ? { excluded_items: d.excludedItems } : {}),
        ...(d.itinerary.length > 0 ? { itinerary: d.itinerary } : {}),
        ...(d.additionalConditions ? { additional_conditions: d.additionalConditions } : {}),
      });

      toast.success(
        `Извлечено из Word (${activeLocale.toUpperCase()}): ${d.itinerary.length} дн., ${d.includedItems.length} включено`
      );
    } finally {
      setImportingDocx(false);
    }
  }

  function addImageByUrl() {
    if (!newImgUrl.trim()) return;
    setImages((prev) => [
      ...prev,
      {
        id: `img-${Date.now()}`,
        storage_path: null,
        url: newImgUrl.trim(),
        is_main: prev.length === 0,
        sort_order: prev.length + 1,
        alt_ru: "",
        alt_uz: "",
        alt_en: "",
      },
    ]);
    setNewImgUrl("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await upsertTourAction({
        id: initialTour?.id,
        slug: slug || slugify(translations.en.title || translations.ru.title || "tour"),
        destination_id: destinationId || null,
        category_id: categoryId || null,
        tour_type: tourType,
        travel_type: travelType,
        old_price: oldPrice ? Number(oldPrice) : null,
        currency,
        price_type: priceType,
        days: Number(days) || 1,
        nights: Number(nights) || 0,
        start_date: startDate || null,
        end_date: endDate || null,
        available_seats: availableSeats ? Number(availableSeats) : null,
        min_group_size: minGroupSize ? Number(minGroupSize) : 2,
        max_group_size: maxGroupSize ? Number(maxGroupSize) : 12,
        single_supplement: singleSupplement ? Number(singleSupplement) : null,
        base_price: priceOnRequest ? 0 : Number(basePrice) || 0,
        hotel_name: hotelName || null,
        hotel_category: hotelCategory || null,
        room_type: roomType || null,
        meal_plan: mealPlan || null,
        status,
        is_featured: isFeatured,
        is_special_offer: isSpecialOffer,
        sort_order: Number(sortOrder) || 0,
        translations,
        images,
      });

      if (!res.ok) {
        toast.error(res.error);
        return;
      }

      toast.success("Тур сохранён");
      router.push("/admin/tours");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
            {initialTour ? "Редактировать турпакет" : "Новый турпакет"}
          </h1>
          <p className="mt-1 text-sm text-[#222831]/70">
            Заполните переводы на RU / UZ / EN и параметры публикации.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label
            className={`inline-flex items-center gap-2 rounded-xl border border-[#101D2C]/20 bg-white px-4 py-2.5 text-sm font-medium text-[#101D2C] shadow-sm transition hover:bg-[#F8F7F3] ${
              importingDocx ? "pointer-events-none opacity-60" : "cursor-pointer"
            }`}
          >
            {importingDocx ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileText className="h-4 w-4 text-[#090F43]" />
            )}
            <span>
              {importingDocx ? "Разбор Word (.docx)..." : "Загрузить из Word (.docx)"}
            </span>
            <input
              type="file"
              accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              className="hidden"
              onChange={handleDocxImport}
            />
          </label>
          <Button type="submit" variant="gold" size="lg" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Сохранение..." : "Сохранить тур"}
          </Button>
        </div>
      </div>

      {/* Core Settings */}
      <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-5 shadow-sm">
        <h2 className="font-display text-xl font-semibold text-[#101D2C]">
          Основные параметры, цены и публикация
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium">URL Slug *</label>
            <Input
              required
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="samarkand-bukhara-2-days"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Страна</label>
            <Select value={destinationId} onChange={(e) => setDestinationId(e.target.value)}>
              <option value="">Выберите страну</option>
              {destinations.map((d) => (
                <option key={d.id} value={d.id}>
                  {pickTranslation(d.destination_translations, "ru")?.name ?? d.slug}
                </option>
              ))}
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Категория отдыха</label>
            <Select value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              <option value="">Выберите категорию</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {pickTranslation(c.category_translations, "ru")?.name ?? c.slug}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 items-end">
          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="block text-xs font-medium">Базовая цена *</label>
              <label className="inline-flex items-center gap-1 text-[11px] font-medium text-[#D94436] cursor-pointer">
                <input
                  type="checkbox"
                  checked={priceOnRequest}
                  onChange={(e) => {
                    setPriceOnRequest(e.target.checked);
                    if (e.target.checked) setBasePrice("0");
                  }}
                />
                По запросу
              </label>
            </div>
            <Input
              type="number"
              required={!priceOnRequest}
              disabled={priceOnRequest}
              value={priceOnRequest ? "0" : basePrice}
              onChange={(e) => setBasePrice(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Старая цена (акция)</label>
            <Input type="number" value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Валюта</label>
            <Select value={currency} onChange={(e) => setCurrency(e.target.value)}>
              <option value="USD">USD</option>
              <option value="EUR">EUR</option>
              <option value="UZS">UZS</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Тип цены</label>
            <Select
              value={priceType}
              onChange={(e) => setPriceType(e.target.value as "per_person" | "per_package")}
            >
              <option value="per_person">За человека</option>
              <option value="per_package">За пакет</option>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium">Мин. группа (чел.)</label>
            <Input
              type="number"
              min={1}
              value={minGroupSize}
              onChange={(e) => setMinGroupSize(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Макс. группа (чел.)</label>
            <Input
              type="number"
              min={1}
              value={maxGroupSize}
              onChange={(e) => setMaxGroupSize(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Доплата за 1-местн. (SGL)</label>
            <Input
              type="number"
              min={0}
              placeholder="Опционально"
              value={singleSupplement}
              onChange={(e) => setSingleSupplement(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-5">
          <div>
            <label className="mb-1 block text-xs font-medium">Дней *</label>
            <Input type="number" required value={days} onChange={(e) => setDays(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Ночей *</label>
            <Input type="number" required value={nights} onChange={(e) => setNights(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Дата начала</label>
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Дата окончания</label>
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Мест</label>
            <Input type="number" value={availableSeats} onChange={(e) => setAvailableSeats(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Отель</label>
            <Input value={hotelName} onChange={(e) => setHotelName(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Категория отеля</label>
            <Input value={hotelCategory} onChange={(e) => setHotelCategory(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Тип номера</label>
            <Input value={roomType} onChange={(e) => setRoomType(e.target.value)} />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Питание</label>
            <Input value={mealPlan} onChange={(e) => setMealPlan(e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4 items-center pt-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Статус публикации</label>
            <Select value={status} onChange={(e) => setStatus(e.target.value as TourStatus)}>
              <option value="draft">Черновик (Draft)</option>
              <option value="published">Опубликован (Published)</option>
              <option value="archived">Архив (Archived)</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Тип тура</label>
            <Select
              value={tourType}
              onChange={(e) =>
                setTourType(e.target.value as "international" | "domestic" | "corporate")
              }
            >
              <option value="international">Международный</option>
              <option value="domestic">Внутренний</option>
              <option value="corporate">Корпоративный</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Формат</label>
            <Select
              value={travelType}
              onChange={(e) =>
                setTravelType(e.target.value as "group" | "individual" | "family" | "vip")
              }
            >
              <option value="family">Семейный</option>
              <option value="individual">Индивидуальный</option>
              <option value="group">Групповой</option>
              <option value="vip">VIP</option>
            </Select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Порядок сортировки</label>
            <Input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-1 text-sm">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured(e.target.checked)}
              className="h-4 w-4 accent-[#101D2C]"
            />
            <span>Рекомендуемый тур (Featured)</span>
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={isSpecialOffer}
              onChange={(e) => setIsSpecialOffer(e.target.checked)}
              className="h-4 w-4 accent-[#101D2C]"
            />
            <span>Специальное предложение (Special Offer)</span>
          </label>
        </div>
      </section>

      {/* Multilingual Translations */}
      <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-[#101D2C]">
            Локализованное содержимое (RU / UZ / EN)
          </h2>
          <div className="flex rounded-xl border border-[#101D2C]/15 bg-[#F8F7F3] p-1">
            {(["ru", "uz", "en"] as Locale[]).map((loc) => (
              <button
                key={loc}
                type="button"
                onClick={() => setActiveLocale(loc)}
                className={`rounded-lg px-4 py-1.5 text-xs font-semibold uppercase cursor-pointer ${
                  activeLocale === loc
                    ? "bg-[#101D2C] text-[#F8F7F3]"
                    : "text-[#222831]/70 hover:text-[#101D2C]"
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">
              Название тура ({activeLocale.toUpperCase()}) *
            </label>
            <Input
              required={activeLocale === "ru"}
              value={curTr.title}
              onChange={(e) => updateTr({ title: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">
              Город ({activeLocale.toUpperCase()})
            </label>
            <Input
              value={curTr.city ?? ""}
              onChange={(e) => updateTr({ city: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">
            Краткое описание ({activeLocale.toUpperCase()})
          </label>
          <Textarea
            rows={2}
            value={curTr.short_description ?? ""}
            onChange={(e) => updateTr({ short_description: e.target.value })}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">
            Полное описание ({activeLocale.toUpperCase()})
          </label>
          <Textarea
            rows={4}
            value={curTr.full_description ?? ""}
            onChange={(e) => updateTr({ full_description: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">
              Что включено (по строке на пункт)
            </label>
            <Textarea
              rows={4}
              value={(curTr.included_items ?? []).join("\n")}
              onChange={(e) =>
                updateTr({
                  included_items: e.target.value
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">
              Что не включено (по строке на пункт)
            </label>
            <Textarea
              rows={4}
              value={(curTr.excluded_items ?? []).join("\n")}
              onChange={(e) =>
                updateTr({
                  excluded_items: e.target.value
                    .split("\n")
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </div>
        </div>

        {/* Itinerary Days */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#222831]/70">
              Программа по дням ({activeLocale.toUpperCase()})
            </label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const nextDay: ItineraryDay = {
                  day: (curTr.itinerary?.length ?? 0) + 1,
                  title: "",
                  description: "",
                };
                updateTr({ itinerary: [...(curTr.itinerary ?? []), nextDay] });
              }}
            >
              <Plus className="h-3.5 w-3.5" />
              Добавить день
            </Button>
          </div>

          {(curTr.itinerary ?? []).map((step, idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-3 rounded-xl border border-[#101D2C]/10 bg-[#F8F7F3] p-4 sm:grid-cols-12"
            >
              <div className="sm:col-span-2">
                <Input
                  type="number"
                  value={step.day}
                  onChange={(e) => {
                    const copy = [...curTr.itinerary];
                    copy[idx] = { ...step, day: Number(e.target.value) || idx + 1 };
                    updateTr({ itinerary: copy });
                  }}
                />
              </div>
              <div className="sm:col-span-4">
                <Input
                  placeholder="Заголовок дня"
                  value={step.title}
                  onChange={(e) => {
                    const copy = [...curTr.itinerary];
                    copy[idx] = { ...step, title: e.target.value };
                    updateTr({ itinerary: copy });
                  }}
                />
              </div>
              <div className="sm:col-span-5">
                <Input
                  placeholder="Описание программы"
                  value={step.description}
                  onChange={(e) => {
                    const copy = [...curTr.itinerary];
                    copy[idx] = { ...step, description: e.target.value };
                    updateTr({ itinerary: copy });
                  }}
                />
              </div>
              <div className="sm:col-span-1 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => {
                    const copy = curTr.itinerary.filter((_, i) => i !== idx);
                    updateTr({ itinerary: copy });
                  }}
                  className="text-red-600 p-2 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div>
          <label className="mb-1 block text-xs font-medium">
            Дополнительные условия ({activeLocale.toUpperCase()})
          </label>
          <Textarea
            rows={2}
            placeholder="Паспортные требования, виза, отмена или особые условия"
            value={curTr.additional_conditions ?? ""}
            onChange={(e) => updateTr({ additional_conditions: e.target.value })}
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">SEO Title ({activeLocale.toUpperCase()})</label>
            <Input
              value={curTr.seo_title ?? ""}
              onChange={(e) => updateTr({ seo_title: e.target.value })}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">
              SEO Description ({activeLocale.toUpperCase()})
            </label>
            <Input
              value={curTr.seo_description ?? ""}
              onChange={(e) => updateTr({ seo_description: e.target.value })}
            />
          </div>
        </div>
      </section>

      {/* Images Manager */}
      <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4 shadow-sm">
        <h2 className="font-display text-xl font-semibold text-[#101D2C]">
          Галерея и изображения
        </h2>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Input
            placeholder="Вставьте URL изображения (https://...)"
            value={newImgUrl}
            onChange={(e) => setNewImgUrl(e.target.value)}
          />
          <Button type="button" variant="outline" onClick={addImageByUrl}>
            Добавить URL
          </Button>
          <label className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#101D2C] px-4 text-xs font-semibold text-[#F8F7F3] cursor-pointer">
            <Upload className="h-4 w-4 text-[#C6A66B]" />
            <span>Загрузить в Storage</span>
            <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
          </label>
        </div>

        <div className="space-y-3">
          {images.map((img, idx) => (
            <div
              key={img.id}
              className="grid grid-cols-1 gap-3 rounded-xl border border-[#101D2C]/10 bg-[#F8F7F3] p-3 sm:grid-cols-12 items-center"
            >
              <div className="sm:col-span-4 truncate text-xs font-medium text-[#101D2C]">
                {img.url}
              </div>
              <div className="sm:col-span-2">
                <Input
                  placeholder="Alt RU"
                  value={img.alt_ru}
                  onChange={(e) => {
                    const next = [...images];
                    next[idx] = { ...img, alt_ru: e.target.value };
                    setImages(next);
                  }}
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  placeholder="Alt UZ"
                  value={img.alt_uz}
                  onChange={(e) => {
                    const next = [...images];
                    next[idx] = { ...img, alt_uz: e.target.value };
                    setImages(next);
                  }}
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  placeholder="Alt EN"
                  value={img.alt_en}
                  onChange={(e) => {
                    const next = [...images];
                    next[idx] = { ...img, alt_en: e.target.value };
                    setImages(next);
                  }}
                />
              </div>
              <div className="sm:col-span-2 flex items-center justify-end gap-2">
                <label className="inline-flex items-center gap-1 text-xs cursor-pointer">
                  <input
                    type="radio"
                    name="main_img"
                    checked={img.is_main}
                    onChange={() =>
                      setImages(images.map((m, i) => ({ ...m, is_main: i === idx })))
                    }
                  />
                  Главное
                </label>
                <button
                  type="button"
                  onClick={() => setImages(images.filter((_, i) => i !== idx))}
                  className="text-red-600 p-1 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </form>
  );
}
