import type { BannerRecord, SiteSettingsMap } from "@/types/database";

export const DEFAULT_HERO_BANNER: BannerRecord = {
  id: "66666666-6666-4666-8666-666666666601",
  key: "hero_main",
  image_url:
    "https://dilrabotravel.com/thumb/2/XCvEMVgUtRWLQQzOYAZiaQ/2000r2000/d/stp25_55498150_2.jpg",
  link_url: "/tours",
  sort_order: 1,
  is_active: true,
  title_ru: "Путешествия по Узбекистану и Ферганской долине",
  title_uz: "O'zbekiston va Farg'ona vodiysi bo'ylab sayohatlar",
  title_en: "Journeys Across Uzbekistan & Fergana Valley",
  subtitle_ru:
    "Официальный туроператор СП «DILRABO TRAVEL» (с 2018 года): туры на поезде «Афросиаб», Зиярат, Золотой Треугольник и авторские маршруты по Фергане в группах до 12 человек.",
  subtitle_uz:
    "«DILRABO TRAVEL» turoperatori (2018-yildan beri): «Afrosiyob» poyezdi turlari, Ziyorat, Oltin Uchburchak va Farg'ona vodiysi bo'ylab 12 kishigacha kichik guruh turlari.",
  subtitle_en:
    "Official tour operator DILRABO TRAVEL (est. 2018): Afrosiyob rail journeys, Ziyarat tours, Golden Triangle, and bespoke Fergana Valley crafts in small groups up to 12 guests.",
  cta_ru: "Найти тур",
  cta_uz: "Turni tanlash",
  cta_en: "Find Your Tour",
};

export const DEFAULT_SITE_SETTINGS: SiteSettingsMap = {
  brand: {
    name: "Dilrabo Travel",
    tagline_ru: "Туроператор по Узбекистану и Центральной Азии • С 2018 года",
    tagline_uz: "O'zbekiston va Markaziy Osiyo bo'ylab turoperator • 2018-yildan beri",
    tagline_en: "Uzbekistan & Central Asia Tour Operator • Est. 2018",
    default_locale: "ru",
  },
  contacts: {
    phone: "+998 55 807 00 87",
    phone_secondary: "+998 99 233 00 87",
    email: "info@dilrabotravel.uz",
    address_ru: "г. Фергана, ул. Фаробий, 23В (филиалы: Ташкент, Андижан, Наманган, Коканд, Джизак)",
    address_uz: "Farg'ona sh., Farobiy ko'chasi, 23V (filiallar: Toshkent, Andijon, Namangan, Qo'qon, Jizzax)",
    address_en: "23V Farobiy St., Fergana (branches: Tashkent, Andijan, Namangan, Kokand, Jizzakh)",
    telegram: "https://t.me/+998558070087",
    whatsapp: "https://wa.me/998992330087",
    instagram: "https://dilrabotravel.com",
    work_hours_ru: "Пн–Вс: 08:00 – 23:00",
    work_hours_uz: "Du–Ya: 08:00 – 23:00",
    work_hours_en: "Mon–Sun: 08:00 – 23:00",
  },
};

export const PAYMENT_GATEWAY_URL =
  process.env.NEXT_PUBLIC_PAYMENT_URL?.trim() ||
  "https://ecom.ipakyulibank.uz/payment/uz?type=qr&cashbox=681bd13a-ed08-472e-94a5-bd32d42b2e40";
