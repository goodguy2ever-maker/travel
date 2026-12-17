import { DILRABO_REAL_REVIEWS, DILRABO_REAL_TOURS } from "./dilrabo-real-data";
import type {
  ActivityLogRecord,
  BannerRecord,
  CategoryRecord,
  CustomerRecord,
  DestinationRecord,
  PageRecord,
  RequestNoteRecord,
  RequestRecord,
  ReviewRecord,
  SiteSettingsMap,
  StaffUserRecord,
  TourRecord,
} from "@/types/database";

const nowIso = "2026-12-15T10:00:00.000Z";

export const DEMO_CATEGORIES: CategoryRecord[] = [
  {
    id: "11111111-1111-4111-8111-111111111101",
    slug: "beach-holidays",
    icon: "umbrella-beach",
    sort_order: 1,
    is_active: true,
    category_translations: [
      { locale: "ru", name: "Пляжный отдых", description: "Лучшие курорты у тёплого моря" },
      { locale: "uz", name: "Sohil dam olishi", description: "Iliq dengiz bo'yidagi kurortlar" },
      { locale: "en", name: "Beach Holidays", description: "Handpicked seaside resorts" },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111102",
    slug: "family-travel",
    icon: "users",
    sort_order: 2,
    is_active: true,
    category_translations: [
      { locale: "ru", name: "Семейные туры", description: "Комфортные программы для семей с детьми" },
      { locale: "uz", name: "Oilaviy sayohatlar", description: "Bolalar bilan qulay dam olish" },
      { locale: "en", name: "Family Travel", description: "Thoughtful itineraries for all ages" },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111103",
    slug: "adventure",
    icon: "mountain",
    sort_order: 3,
    is_active: true,
    category_translations: [
      { locale: "ru", name: "Приключения", description: "Горы, сафари и активные маршруты" },
      { locale: "uz", name: "Sarguzashtlar", description: "Tog'lar, safari va faol yo'nalishlar" },
      { locale: "en", name: "Adventure", description: "Mountains, safaris, and active expeditions" },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111104",
    slug: "cultural-tours",
    icon: "landmark",
    sort_order: 4,
    is_active: true,
    category_translations: [
      { locale: "ru", name: "Культурные туры", description: "Наследие, архитектура и гастрономия" },
      { locale: "uz", name: "Madaniy turlar", description: "Tarixiy meros va me'morchilik" },
      { locale: "en", name: "Cultural Tours", description: "Heritage cities and curated routes" },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111105",
    slug: "luxury-travel",
    icon: "crown",
    sort_order: 5,
    is_active: true,
    category_translations: [
      { locale: "ru", name: "Luxury-туры", description: "Премиальные виллы и консьерж" },
      { locale: "uz", name: "Luxury sayohatlar", description: "Premium villalar va konsyerj" },
      { locale: "en", name: "Luxury Travel", description: "Private villas and bespoke concierge" },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111106",
    slug: "business-travel",
    icon: "briefcase",
    sort_order: 6,
    is_active: true,
    category_translations: [
      { locale: "ru", name: "Деловой туризм", description: "Корпоративные выезды и MICE" },
      { locale: "uz", name: "Biznes sayohatlar", description: "Korporativ safarlar va MICE" },
      { locale: "en", name: "Business Travel", description: "Corporate retreats and MICE" },
    ],
  },
  {
    id: "11111111-1111-4111-8111-111111111107",
    slug: "weekend-tours",
    icon: "calendar-days",
    sort_order: 7,
    is_active: true,
    category_translations: [
      { locale: "ru", name: "Туры выходного дня", description: "Короткие поездки на 2–4 дня" },
      { locale: "uz", name: "Dam olish kunlari turlari", description: "2–4 kunlik qisqa sayohatlar" },
      { locale: "en", name: "Weekend Tours", description: "Effortless 2–4 day escapes" },
    ],
  },
];

export const DEMO_DESTINATIONS: DestinationRecord[] = [
  {
    id: "22222222-2222-4222-8222-222222222201",
    slug: "turkey",
    country_code: "TR",
    image_url:
      "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1541432901042-2d8bd64b4a9b?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: true,
    is_published: true,
    sort_order: 1,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Турция",
        short_description: "Средиземноморские курорты, Стамбул и Каппадокия",
        description:
          "От изысканных отелей Антальи и Бодрума до утренних полётов на воздушных шарах в Каппадокии и исторического Стамбула.",
        popular_cities: ["Анталья", "Стамбул", "Бодрум", "Каппадокия"],
        country_info: {
          visa: "Без визы до 90 дней",
          flight: "~4 ч 30 мин из Ташкента",
          season: "Апрель — Ноябрь",
        },
        seo_title: "Туры в Турцию из Ташкента",
        seo_description: "Подбор премиальных туров в Турцию: Стамбул, Анталья, Бодрум и Каппадокия.",
      },
      {
        locale: "uz",
        name: "Turkiya",
        short_description: "O'rta yer dengizi kurortlari, Istanbul va Kapadokya",
        description:
          "Antaliya va Bodrumning nufuzli mehmonxonalaridan tortib, Kapadokyada havo sharlari parvozi va tarixiy Istanbulgacha.",
        popular_cities: ["Antaliya", "Istanbul", "Bodrum", "Kapadokya"],
        country_info: {
          visa: "90 kungacha vizasiz",
          flight: "Toshkentdan ~4 soat 30 daqiqa",
          season: "Aprel — Noyabr",
        },
        seo_title: "Turkiyaga turlar — Dilrabo Travel",
        seo_description: "Istanbul, Antaliya, Bodrum va Kapadokyaga premium turlar.",
      },
      {
        locale: "en",
        name: "Turkey",
        short_description: "Mediterranean resorts, Istanbul & Cappadocia",
        description:
          "From Riviera retreats in Antalya and Bodrum to sunrise hot-air balloons over Cappadocia and timeless Istanbul.",
        popular_cities: ["Antalya", "Istanbul", "Bodrum", "Cappadocia"],
        country_info: {
          visa: "Visa-free up to 90 days",
          flight: "~4h 30m from Tashkent",
          season: "April — November",
        },
        seo_title: "Turkey Tours & Packages",
        seo_description: "Curated Turkey holidays covering Istanbul, Antalya, Bodrum, and Cappadocia.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222202",
    slug: "uae",
    country_code: "AE",
    image_url:
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=1400&q=80",
      "https://images.unsplash.com/photo-1518684079-3c830dcef090?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: true,
    is_published: true,
    sort_order: 2,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "ОАЭ",
        short_description: "Дубай, Абу-Даби и курорты Персидского залива",
        description:
          "Ультрасовременная архитектура, безупречный сервис, пустынные резорты и первоклассный шопинг круглый год.",
        popular_cities: ["Дубай", "Абу-Даби", "Рас-эль-Хайма"],
        country_info: {
          visa: "Без визы до 30 дней",
          flight: "~3 ч 30 мин из Ташкента",
          season: "Октябрь — Май",
        },
        seo_title: "Туры в ОАЭ и Дубай",
        seo_description: "Отдых и деловые поездки в Дубай и Абу-Даби.",
      },
      {
        locale: "uz",
        name: "BAA",
        short_description: "Dubay, Abu-Dabi va Fors ko'rfazi kurortlari",
        description:
          "Zamonaviy arxitektura, yuqori darajadagi xizmat, cho'l resortlari va yil bo'yi qulay dam olish.",
        popular_cities: ["Dubay", "Abu-Dabi", "Ras-al-Xayma"],
        country_info: {
          visa: "30 kungacha vizasiz",
          flight: "Toshkentdan ~3 soat 30 daqiqa",
          season: "Oktyabr — May",
        },
        seo_title: "BAA va Dubayga turlar",
        seo_description: "Dubay va Abu-Dabiga dam olish hamda biznes safarlari.",
      },
      {
        locale: "en",
        name: "UAE",
        short_description: "Dubai, Abu Dhabi & Arabian Gulf resorts",
        description:
          "Iconic skylines, desert sanctuaries, Michelin dining, and effortless winter sunshine.",
        popular_cities: ["Dubai", "Abu Dhabi", "Ras Al Khaimah"],
        country_info: {
          visa: "Visa-free up to 30 days",
          flight: "~3h 30m from Tashkent",
          season: "October — May",
        },
        seo_title: "UAE & Dubai Luxury Tours",
        seo_description: "Private and family journeys to Dubai and Abu Dhabi.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222203",
    slug: "uzbekistan",
    country_code: "UZ",
    image_url:
      "https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1596484552834-6a58f850e0a1?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: true,
    is_published: true,
    sort_order: 3,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Узбекистан",
        short_description: "Жемчужины Шёлкового пути и горные курорты",
        description:
          "Авторские культурные маршруты по Самарканду, Бухаре, Хиве и уикенды в горах Чимгана и Амирсоя.",
        popular_cities: ["Самарканд", "Бухара", "Хива", "Амирсой"],
        country_info: {
          visa: "Внутренний туризм",
          flight: "Скоростной поезд Afrosiyob",
          season: "Круглый год",
        },
        seo_title: "Туры по Узбекистану",
        seo_description: "Авторские туры в Самарканд, Бухару, Хиву и горные уикенды.",
      },
      {
        locale: "uz",
        name: "O'zbekiston",
        short_description: "Ipak yo'li durdonalari va tog' kurortlari",
        description:
          "Samarqand, Buxoro, Xiva bo'ylab mualliflik madaniy turlari hamda Amirsoy tog' dam olish dasturlari.",
        popular_cities: ["Samarqand", "Buxoro", "Xiva", "Amirsoy"],
        country_info: {
          visa: "Ichki turizm",
          flight: "Afrosiyob tezyurar poyezdi",
          season: "Yil bo'yi",
        },
        seo_title: "O'zbekiston bo'ylab turlar",
        seo_description: "Samarqand, Buxoro, Xiva va Amirsoyga eksklyuziv turlar.",
      },
      {
        locale: "en",
        name: "Uzbekistan",
        short_description: "Silk Road heritage & alpine escapes",
        description:
          "Bespoke heritage expeditions through Samarkand, Bukhara, and Khiva alongside Amirsoy mountain retreats.",
        popular_cities: ["Samarkand", "Bukhara", "Khiva", "Amirsoy"],
        country_info: {
          visa: "Domestic & inbound",
          flight: "High-speed Afrosiyob rail",
          season: "Year-round",
        },
        seo_title: "Uzbekistan Silk Road Tours",
        seo_description: "Curated cultural & luxury tours across Samarkand, Bukhara, and Khiva.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222204",
    slug: "maldives",
    country_code: "MV",
    image_url:
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1514282401047-d79a71a590e8?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: true,
    is_published: true,
    sort_order: 4,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Мальдивы",
        short_description: "Уединённые водные виллы в Индийском океане",
        description:
          "Белоснежные атоллы, кристальные лагуны, приватные ужины и безупречный сервис для романтического и семейного отдыха.",
        popular_cities: ["Мале", "Баа Атолл", "Ари Атолл"],
        country_info: {
          visa: "Виза по прилёте бесплатно",
          flight: "Стыковочный рейс ~8 ч",
          season: "Ноябрь — Апрель",
        },
        seo_title: "Туры на Мальдивы",
        seo_description: "Премиальные водные виллы и курорты на Мальдивах.",
      },
      {
        locale: "uz",
        name: "Maldiv orollari",
        short_description: "Hind okeanidagi sokin suv usti villalari",
        description:
          "Oppoq atollar, tiniq lagunalar, shaxsiy kechki ovqatlar va romantik hamda oilaviy hordiq.",
        popular_cities: ["Male", "Baa Atolli", "Ari Atolli"],
        country_info: {
          visa: "Kelishda bepul viza",
          flight: "Qulay reys ~8 soat",
          season: "Noyabr — Aprel",
        },
        seo_title: "Maldiv orollariga turlar",
        seo_description: "Maldiv orollaridagi eng sara suv usti villalari.",
      },
      {
        locale: "en",
        name: "Maldives",
        short_description: "Secluded overwater villas in the Indian Ocean",
        description: "Turquoise lagoons, private reefs, and effortless barefoot luxury.",
        popular_cities: ["Male", "Baa Atoll", "Ari Atoll"],
        country_info: {
          visa: "Free visa on arrival",
          flight: "~8h connecting flight",
          season: "November — April",
        },
        seo_title: "Maldives Luxury Escapes",
        seo_description: "Tailor-made overwater villa packages in the Maldives.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222205",
    slug: "thailand",
    country_code: "TH",
    image_url:
      "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1552465011-b4e21bf6e79a?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: true,
    is_published: true,
    sort_order: 5,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Таиланд",
        short_description: "Тропические острова Пхукет, Самуи и Бангкок",
        description:
          "Экзотическая природа, SPA-ритуалы, живописные бухты и гастрономические открытия.",
        popular_cities: ["Пхукет", "Самуи", "Бангкок", "Краби"],
        country_info: {
          visa: "Без визы до 60 дней",
          flight: "~6 ч 40 мин из Ташкента",
          season: "Ноябрь — Март",
        },
        seo_title: "Туры в Таиланд",
        seo_description: "Пляжный отдых на Пхукете и Самуи с комфортным перелётом.",
      },
      {
        locale: "uz",
        name: "Tailand",
        short_description: "Pxuket, Samui va Bangkokning tropik orollari",
        description: "Ekzotik tabiat, SPA marosimlari, go'zal ko'rfazlar va gastronomik kashfiyotlar.",
        popular_cities: ["Pxuket", "Samui", "Bangkok", "Krabi"],
        country_info: {
          visa: "60 kungacha vizasiz",
          flight: "Toshkentdan ~6 soat 40 daqiqa",
          season: "Noyabr — Mart",
        },
        seo_title: "Tailandga turlar",
        seo_description: "Pxuket va Samuida unutilmas tropik dam olish.",
      },
      {
        locale: "en",
        name: "Thailand",
        short_description: "Tropical islands of Phuket, Samui & Bangkok",
        description:
          "Emerald limestone bays, holistic wellness retreats, and vibrant street-to-fine dining.",
        popular_cities: ["Phuket", "Koh Samui", "Bangkok", "Krabi"],
        country_info: {
          visa: "Visa-free up to 60 days",
          flight: "~6h 40m from Tashkent",
          season: "November — March",
        },
        seo_title: "Thailand Island & City Tours",
        seo_description: "Curated Phuket, Samui, and Bangkok travel packages.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222206",
    slug: "egypt",
    country_code: "EG",
    image_url:
      "https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1539768942893-daf53e448371?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: true,
    is_published: true,
    sort_order: 6,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Египет",
        short_description: "Шарм-эль-Шейх, Хургада и древние пирамиды Гизы",
        description:
          "Красное море с коралловыми рифами, курорты All Inclusive и круизы по Нилу.",
        popular_cities: ["Шарм-эль-Шейх", "Хургада", "Каир", "Луксор"],
        country_info: {
          visa: "Синайский штамп / виза по прилёте",
          flight: "~5 ч 30 мин из Ташкента",
          season: "Круглый год",
        },
        seo_title: "Туры в Египет — Шарм-эль-Шейх и Хургада",
        seo_description: "Семейный и пляжный отдых в Египте с прямыми рейсами.",
      },
      {
        locale: "uz",
        name: "Misr",
        short_description: "Sharm-el-Sheyx, Xurgada va qadimiy Giza ehromlari",
        description:
          "Marjon riflariga boy Qizil dengiz, All Inclusive kurortlar va Nil daryosi bo'ylab sayohatlar.",
        popular_cities: ["Sharm-el-Sheyx", "Xurgada", "Qohira", "Luksor"],
        country_info: {
          visa: "Kelishda viza / Sinay muhri",
          flight: "Toshkentdan ~5 soat 30 daqiqa",
          season: "Yil bo'yi",
        },
        seo_title: "Misrga turlar — Sharm-el-Sheyx",
        seo_description: "Qizil dengiz sohillarida qulay oilaviy dam olish.",
      },
      {
        locale: "en",
        name: "Egypt",
        short_description: "Sharm El-Sheikh, Hurghada & ancient Giza pyramids",
        description:
          "Vibrant Red Sea coral reefs, All Inclusive resorts, and timeless Nile heritage.",
        popular_cities: ["Sharm El-Sheikh", "Hurghada", "Cairo", "Luxor"],
        country_info: {
          visa: "Visa on arrival / Sinai stamp",
          flight: "~5h 30m from Tashkent",
          season: "Year-round",
        },
        seo_title: "Egypt Red Sea & Cairo Tours",
        seo_description: "Red Sea resort packages and Nile cultural journeys.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222207",
    slug: "georgia",
    country_code: "GE",
    image_url:
      "https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1565008576549-57569a49371d?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: true,
    is_published: true,
    sort_order: 7,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Грузия",
        short_description: "Тбилиси, Кавказские горы, Кахетия и Батуми",
        description:
          "Атмосферный старый Тбилиси, гастрономические маршруты, горнолыжный Гудаури и побережье Батуми.",
        popular_cities: ["Тбилиси", "Батуми", "Гудаури", "Казбеги"],
        country_info: {
          visa: "Без визы до 365 дней",
          flight: "~3 ч 30 мин из Ташкента",
          season: "Круглый год",
        },
        seo_title: "Туры в Грузию из Ташкента",
        seo_description: "Авторские и гастрономические туры по Грузии.",
      },
      {
        locale: "uz",
        name: "Gruziya",
        short_description: "Tbilisi, Kavkaz tog'lari, Kaxetiya va Batumi",
        description:
          "Qadimiy Tbilisi ko'chalari, milliy taomlar, Gudauri tog'-chang'i kurorti va Batumi sohili.",
        popular_cities: ["Tbilisi", "Batumi", "Gudauri", "Kazbegi"],
        country_info: {
          visa: "365 kungacha vizasiz",
          flight: "Toshkentdan ~3 soat 30 daqiqa",
          season: "Yil bo'yi",
        },
        seo_title: "Gruziyaga turlar — Tbilisi va Batumi",
        seo_description: "Gruziya bo'ylab madaniy va tog' sayohatlari.",
      },
      {
        locale: "en",
        name: "Georgia",
        short_description: "Tbilisi, Caucasus peaks, Kakheti & Batumi",
        description:
          "Historic Tbilisi charm, culinary heritage, Gudauri ski slopes, and Black Sea resorts.",
        popular_cities: ["Tbilisi", "Batumi", "Gudauri", "Kazbegi"],
        country_info: {
          visa: "Visa-free up to 365 days",
          flight: "~3h 30m from Tashkent",
          season: "Year-round",
        },
        seo_title: "Georgia & Caucasus Tours",
        seo_description: "Curated Tbilisi, Kazbegi, and Batumi journeys.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222208",
    slug: "azerbaijan",
    country_code: "AZ",
    image_url:
      "https://images.unsplash.com/photo-1596306499398-8d88944a5ec4?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1596306499398-8d88944a5ec4?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 8,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Азербайджан",
        short_description: "Баку, Старый город Ичери-Шехер и горный курорт Шахдаг",
        description:
          "Огни современного Баку, каспийский бульвар, оздоровительный Нафталан и альпийский Шахдаг.",
        popular_cities: ["Баку", "Шахдаг", "Габала", "Нафталан"],
        country_info: {
          visa: "Без визы до 90 дней",
          flight: "~3 ч из Ташкента",
          season: "Круглый год",
        },
        seo_title: "Туры в Азербайджан и Баку",
        seo_description: "Уикенды в Баку и оздоровительные туры в Азербайджан.",
      },
      {
        locale: "uz",
        name: "Ozarbayjon",
        short_description: "Boku, Icheri-Sheher va Shaxdag tog' kurorti",
        description:
          "Zamonaviy Boku, Kaspiy bo'yi, Naftalan sanatoriylari va Shaxdag tog' dam olish maskani.",
        popular_cities: ["Boku", "Shaxdag", "Gabala", "Naftalan"],
        country_info: {
          visa: "90 kungacha vizasiz",
          flight: "Toshkentdan ~3 soat",
          season: "Yil bo'yi",
        },
        seo_title: "Ozarbayjon va Bokuga turlar",
        seo_description: "Boku shahriga dam olish va sog'lomlashtirish turlari.",
      },
      {
        locale: "en",
        name: "Azerbaijan",
        short_description: "Baku, Icherisheher Old City & Shahdag mountain resort",
        description:
          "Caspian seafront elegance, historic Baku, wellness retreats, and mountain escapes.",
        popular_cities: ["Baku", "Shahdag", "Gabala", "Naftalan"],
        country_info: {
          visa: "Visa-free up to 90 days",
          flight: "~3h from Tashkent",
          season: "Year-round",
        },
        seo_title: "Azerbaijan & Baku Tours",
        seo_description: "Baku city breaks and Shahdag mountain retreats.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222209",
    slug: "saudi-arabia",
    country_code: "SA",
    image_url:
      "https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1586724237569-f3d0c1dee8c6?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 9,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Саудовская Аравия",
        short_description: "Джидда, Эр-Рияд, оазис Аль-Ула и комфортные программы",
        description:
          "Древний оазис Аль-Ула, курорты Красного моря, деловой Эр-Рияд и паломнические поездки.",
        popular_cities: ["Джидда", "Эр-Рияд", "Аль-Ула", "Медина"],
        country_info: {
          visa: "Электронная виза (eVisa)",
          flight: "~5 ч из Ташкента",
          season: "Октябрь — Апрель",
        },
        seo_title: "Туры в Саудовскую Аравию",
        seo_description: "Культурные, деловые и паломнические поездки.",
      },
      {
        locale: "uz",
        name: "Saudiya Arabistoni",
        short_description: "Jidda, Ar-Riyod, Al-Ula va qulay safar dasturlari",
        description:
          "Qadimiy Al-Ula vohasi, Qizil dengiz kurortlari, biznes Ar-Riyod va ziyorat dasturlari.",
        popular_cities: ["Jidda", "Ar-Riyod", "Al-Ula", "Madina"],
        country_info: {
          visa: "Elektron viza (eVisa)",
          flight: "Toshkentdan ~5 soat",
          season: "Oktyabr — Aprel",
        },
        seo_title: "Saudiya Arabistoniga turlar",
        seo_description: "Al-Ula, Jidda va Ar-Riyod bo'ylab sayohatlar.",
      },
      {
        locale: "en",
        name: "Saudi Arabia",
        short_description: "Jeddah, Riyadh, AlUla heritage & Red Sea sanctuaries",
        description:
          "Monumental desert canyons of AlUla, cosmopolitan Riyadh, and pristine Red Sea resorts.",
        popular_cities: ["Jeddah", "Riyadh", "AlUla", "Madinah"],
        country_info: {
          visa: "eVisa available",
          flight: "~5h from Tashkent",
          season: "October — April",
        },
        seo_title: "Saudi Arabia & AlUla Tours",
        seo_description: "Luxury heritage and business journeys across Saudi Arabia.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222210",
    slug: "qatar",
    country_code: "QA",
    image_url:
      "https://images.unsplash.com/photo-1575986767340-5d17ae767ab0?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1575986767340-5d17ae767ab0?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 10,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Катар",
        short_description: "Доха, пляжные курорты и восточная футуристика",
        description:
          "Музей исламского искусства, остров Жемчужина Катара и курорты высшего уровня в Дохе.",
        popular_cities: ["Доха", "Лусаил"],
        country_info: {
          visa: "Без визы до 30 дней",
          flight: "~3 ч 45 мин из Ташкента",
          season: "Октябрь — Апрель",
        },
        seo_title: "Туры в Катар — Доха 5*",
        seo_description: "Премиальный отдых и стоповер-программы в Дохе.",
      },
      {
        locale: "uz",
        name: "Qatar",
        short_description: "Doha, sohil kurortlari va zamonaviy sharqona shahar",
        description:
          "Dohadagi hashamatli mehmonxonalar, Pearl-Qatar oroli va cho'l safarilari.",
        popular_cities: ["Doha", "Lusail"],
        country_info: {
          visa: "30 kungacha vizasiz",
          flight: "Toshkentdan ~3 soat 45 daqiqa",
          season: "Oktyabr — Aprel",
        },
        seo_title: "Qatarga turlar — Doha",
        seo_description: "Doha shahrida premium dam olish.",
      },
      {
        locale: "en",
        name: "Qatar",
        short_description: "Doha, waterfront resorts & Arabian hospitality",
        description:
          "World-class museums, The Pearl-Qatar, and serene beach resorts in Doha.",
        popular_cities: ["Doha", "Lusail"],
        country_info: {
          visa: "Visa-free up to 30 days",
          flight: "~3h 45m from Tashkent",
          season: "October — April",
        },
        seo_title: "Qatar & Doha Luxury Tours",
        seo_description: "Curated city and beach escapes in Doha.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222211",
    slug: "malaysia",
    country_code: "MY",
    image_url:
      "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 11,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Малайзия",
        short_description: "Куала-Лумпур, башни Петронас и остров Лангкави",
        description:
          "Гармония тропических островов Лангкави и динамичной столицы Куала-Лумпура.",
        popular_cities: ["Куала-Лумпур", "Лангкави", "Пенанг"],
        country_info: {
          visa: "Без визы до 30 дней",
          flight: "~7 ч 30 мин из Ташкента",
          season: "Круглый год",
        },
        seo_title: "Туры в Малайзию",
        seo_description: "Комбинированные туры Куала-Лумпур + Лангкави.",
      },
      {
        locale: "uz",
        name: "Malayziya",
        short_description: "Kuala-Lumpur, Petronas minoralari va Langkavi oroli",
        description:
          "Langkavining tropik sohillari va zamonaviy Kuala-Lumpur shahrining uyg'unligi.",
        popular_cities: ["Kuala-Lumpur", "Langkavi", "Penang"],
        country_info: {
          visa: "30 kungacha vizasiz",
          flight: "Toshkentdan ~7 soat 30 daqiqa",
          season: "Yil bo'yi",
        },
        seo_title: "Malayziyaga turlar",
        seo_description: "Kuala-Lumpur va Langkaviga sayohat paketlari.",
      },
      {
        locale: "en",
        name: "Malaysia",
        short_description: "Kuala Lumpur skyline & Langkawi island retreats",
        description:
          "Twin-center holidays pairing cosmopolitan Kuala Lumpur with Langkawi beaches.",
        popular_cities: ["Kuala Lumpur", "Langkawi", "Penang"],
        country_info: {
          visa: "Visa-free up to 30 days",
          flight: "~7h 30m from Tashkent",
          season: "Year-round",
        },
        seo_title: "Malaysia Tours & Island Escapes",
        seo_description: "Kuala Lumpur and Langkawi luxury travel packages.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222212",
    slug: "indonesia",
    country_code: "ID",
    image_url:
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 12,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Индонезия (Бали)",
        short_description: "Джунгли Убуда, виллы Нуса-Дуа и закаты Улувату",
        description:
          "Эксклюзивные виллы среди рисовых террас Убуда и океанские курорты Бали.",
        popular_cities: ["Бали (Убуд)", "Нуса-Дуа", "Семиньяк", "Улувату"],
        country_info: {
          visa: "Виза по прилёте",
          flight: "Стыковочный рейс ~10 ч",
          season: "Апрель — Октябрь",
        },
        seo_title: "Туры на Бали (Индонезия)",
        seo_description: "Виллы, ретриты и пляжный отдых на острове Бали.",
      },
      {
        locale: "uz",
        name: "Indoneziya (Bali)",
        short_description: "Ubud o'rmonlari, Nusa-Dua villalari va Uluwatu",
        description:
          "Ubudning yam-yashil terassalari va Nusa-Duadagi hashamatli okean kurortlari.",
        popular_cities: ["Bali (Ubud)", "Nusa-Dua", "Seminyak", "Uluwatu"],
        country_info: {
          visa: "Kelishda viza",
          flight: "Qulay reys ~10 soat",
          season: "Aprel — Oktyabr",
        },
        seo_title: "Baliga turlar — Indoneziya",
        seo_description: "Bali orolida villalar va premium hordiq.",
      },
      {
        locale: "en",
        name: "Indonesia (Bali)",
        short_description: "Ubud rainforest villas & Nusa Dua coastal resorts",
        description:
          "Holistic jungle sanctuaries in Ubud paired with cliffside ocean resorts.",
        popular_cities: ["Ubud", "Nusa Dua", "Seminyak", "Uluwatu"],
        country_info: {
          visa: "Visa on arrival",
          flight: "~10h connecting flight",
          season: "April — October",
        },
        seo_title: "Bali Luxury Villas & Retreats",
        seo_description: "Bespoke Ubud and Nusa Dua itineraries in Bali.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222213",
    slug: "vietnam",
    country_code: "VN",
    image_url:
      "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 13,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Вьетнам",
        short_description: "Остров Фукуок, Нячанг, Дананг и бухта Халонг",
        description:
          "Тёплое море на острове Фукуок, семейные курорты Нячанга и впечатляющие бухты.",
        popular_cities: ["Фукуок", "Нячанг", "Дананг", "Ханой"],
        country_info: {
          visa: "Электронная виза / без визы на Фукуок",
          flight: "~7 ч 20 мин из Ташкента",
          season: "Ноябрь — Апрель",
        },
        seo_title: "Туры во Вьетнам — Фукуок и Нячанг",
        seo_description: "Прямые туры на Фукуок и курорты Вьетнама.",
      },
      {
        locale: "uz",
        name: "Vyetnam",
        short_description: "Fukuok oroli, Nyachang, Danang va Xalong ko'rfazi",
        description:
          "Fukuok orolidagi iliq dengiz, Nyachang oilaviy kurortlari va betakror tabiat.",
        popular_cities: ["Fukuok", "Nyachang", "Danang", "Xanoy"],
        country_info: {
          visa: "eVisa / Fukuok oroliga vizasiz",
          flight: "Toshkentdan ~7 soat 20 daqiqa",
          season: "Noyabr — Aprel",
        },
        seo_title: "Vyetnamga turlar — Fukuok",
        seo_description: "Fukuok va Nyachang kurortlariga dam olish turlari.",
      },
      {
        locale: "en",
        name: "Vietnam",
        short_description: "Phu Quoc Island, Nha Trang, Danang & Ha Long Bay",
        description:
          "Tranquil island resorts on Phu Quoc, coastal Danang, and emerald Ha Long cruises.",
        popular_cities: ["Phu Quoc", "Nha Trang", "Danang", "Hanoi"],
        country_info: {
          visa: "eVisa / Phu Quoc visa exemption",
          flight: "~7h 20m from Tashkent",
          season: "November — April",
        },
        seo_title: "Vietnam & Phu Quoc Tours",
        seo_description: "Curated Phu Quoc and Vietnam coastal escapes.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222214",
    slug: "italy",
    country_code: "IT",
    image_url:
      "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1515542622106-78bda8ba0e5b?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 14,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Италия",
        short_description: "Рим, Милан, Венеция, Флоренция и озеро Комо",
        description:
          "Классическое искусство, шопинг в Милане, виллы на озере Комо и побережье Амальфи.",
        popular_cities: ["Рим", "Милан", "Венеция", "Комо"],
        country_info: {
          visa: "Шенгенская виза (полное сопровождение)",
          flight: "~7 ч из Ташкента",
          season: "Апрель — Октябрь",
        },
        seo_title: "Туры в Италию — Рим, Милан, Комо",
        seo_description: "Экскурсионные и luxury-туры по Италии.",
      },
      {
        locale: "uz",
        name: "Italiya",
        short_description: "Rim, Milan, Venetsiya, Florensiya va Komo ko'li",
        description:
          "Klassik san'at, Milanda xaridlar, Komo ko'li bo'yidagi villalar va Amalfi sohili.",
        popular_cities: ["Rim", "Milan", "Venetsiya", "Komo"],
        country_info: {
          visa: "Shengen vizasi (to'liq ko'mak)",
          flight: "Toshkentdan ~7 soat",
          season: "Aprel — Oktyabr",
        },
        seo_title: "Italiyaga turlar — Rim va Milan",
        seo_description: "Italiya bo'ylab madaniy va eksklyuziv sayohatlar.",
      },
      {
        locale: "en",
        name: "Italy",
        short_description: "Rome, Milan, Venice, Florence & Lake Como",
        description:
          "Timeless architecture, Milan fashion, Lake Como villas, and Amalfi Coast journeys.",
        popular_cities: ["Rome", "Milan", "Venice", "Lake Como"],
        country_info: {
          visa: "Schengen visa assistance",
          flight: "~7h from Tashkent",
          season: "April — October",
        },
        seo_title: "Italy Signature Tours",
        seo_description: "Private cultural and luxury escapes across Italy.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222215",
    slug: "france",
    country_code: "FR",
    image_url:
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 15,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Франция",
        short_description: "Париж, Лазурный берег и замки Луары",
        description:
          "Бутик-отели Парижа, семейный Диснейленд и утончённый отдых в Ницце и Каннах.",
        popular_cities: ["Париж", "Ницца", "Канны", "Куршевель"],
        country_info: {
          visa: "Шенгенская виза",
          flight: "~7 ч 30 мин из Ташкента",
          season: "Круглый год",
        },
        seo_title: "Туры во Францию — Париж и Лазурный берег",
        seo_description: "Романтические, семейные и VIP-туры во Францию.",
      },
      {
        locale: "uz",
        name: "Fransiya",
        short_description: "Parij, Moviy sohil va Luara qal'alari",
        description:
          "Parij butik-mehmonxonalari, oilaviy Disneylend hamda Nitssa va Kann kurortlari.",
        popular_cities: ["Parij", "Nitssa", "Kann", "Kurshevel"],
        country_info: {
          visa: "Shengen vizasi",
          flight: "Toshkentdan ~7 soat 30 daqiqa",
          season: "Yil bo'yi",
        },
        seo_title: "Fransiyaga turlar — Parij",
        seo_description: "Parij va Moviy sohil bo'ylab sayohat dasturlari.",
      },
      {
        locale: "en",
        name: "France",
        short_description: "Paris, French Riviera & Alpine resorts",
        description:
          "Haute hospitality in Paris, family Disneyland escapes, Nice, and Cannes.",
        popular_cities: ["Paris", "Nice", "Cannes", "Courchevel"],
        country_info: {
          visa: "Schengen visa",
          flight: "~7h 30m from Tashkent",
          season: "Year-round",
        },
        seo_title: "France & Paris Curated Tours",
        seo_description: "Bespoke Paris and French Riviera travel.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222216",
    slug: "switzerland",
    country_code: "CH",
    image_url:
      "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 16,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Швейцария",
        short_description: "Цюрих, Женева, Альпы и панорамные поезда",
        description:
          "Альпийские шале, оздоровительные клиники, Цюрих, Женева и панорамный Glacier Express.",
        popular_cities: ["Цюрих", "Женева", "Люцерн", "Церматт"],
        country_info: {
          visa: "Шенгенская виза",
          flight: "Стыковочный рейс ~8 ч",
          season: "Круглый год",
        },
        seo_title: "Туры в Швейцарию",
        seo_description: "Премиальный отдых в Альпах и городах Швейцарии.",
      },
      {
        locale: "uz",
        name: "Shveysariya",
        short_description: "Syurix, Jeneva, Alp tog'lari va panoramali poyezdlar",
        description:
          "Alp kurortlari, Syurix va Jenevada biznes va sog'lomlashtirish safarlari.",
        popular_cities: ["Syurix", "Jeneva", "Lyutsern", "Sermatt"],
        country_info: {
          visa: "Shengen vizasi",
          flight: "Qulay reys ~8 soat",
          season: "Yil bo'yi",
        },
        seo_title: "Shveysariyaga turlar",
        seo_description: "Alp tog'lari va Shveysariya shaharlariga sayohat.",
      },
      {
        locale: "en",
        name: "Switzerland",
        short_description: "Zurich, Geneva, Swiss Alps & scenic rail journeys",
        description:
          "Alpine sanctuaries, Swiss wellness clinics, and panoramic rail adventures.",
        popular_cities: ["Zurich", "Geneva", "Lucerne", "Zermatt"],
        country_info: {
          visa: "Schengen visa",
          flight: "~8h connecting flight",
          season: "Year-round",
        },
        seo_title: "Switzerland Alpine & City Tours",
        seo_description: "Luxury Swiss Alps and lakeside itineraries.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222217",
    slug: "spain",
    country_code: "ES",
    image_url:
      "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1583422409516-2895a77efded?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 17,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Испания",
        short_description: "Барселона, Мадрид, Марбелья и Тенерифе",
        description:
          "Шедевры Гауди в Барселоне, пляжи Коста-дель-Соль и вечная весна на Тенерифе.",
        popular_cities: ["Барселона", "Мадрид", "Марбелья", "Тенерифе"],
        country_info: {
          visa: "Шенгенская виза",
          flight: "Стыковочный рейс ~9 ч",
          season: "Май — Октябрь",
        },
        seo_title: "Туры в Испанию — Барселона и Тенерифе",
        seo_description: "Отдых в Барселоне, Марбелье и на Канарских островах.",
      },
      {
        locale: "uz",
        name: "Ispaniya",
        short_description: "Barselona, Madrid, Marbelya va Tenerife",
        description:
          "Barselonadagi Gaudi me'morchiligi, O'rta yer dengizi sohillari va Tenerife oroli.",
        popular_cities: ["Barselona", "Madrid", "Marbelya", "Tenerife"],
        country_info: {
          visa: "Shengen vizasi",
          flight: "Qulay reys ~9 soat",
          season: "May — Oktyabr",
        },
        seo_title: "Ispaniyaga turlar — Barselona",
        seo_description: "Barselona va Tenerife bo'ylab sayohat paketlari.",
      },
      {
        locale: "en",
        name: "Spain",
        short_description: "Barcelona, Madrid, Marbella & Tenerife",
        description:
          "Gaudi landmarks, Andalusian resorts, and year-round Atlantic sunshine in Tenerife.",
        popular_cities: ["Barcelona", "Madrid", "Marbella", "Tenerife"],
        country_info: {
          visa: "Schengen visa",
          flight: "~9h connecting flight",
          season: "May — October",
        },
        seo_title: "Spain & Barcelona Luxury Tours",
        seo_description: "Barcelona, Marbella, and Tenerife travel packages.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222218",
    slug: "japan",
    country_code: "JP",
    image_url:
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 18,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Япония",
        short_description: "Токио, Киото, Осака и цветение сакуры",
        description:
          "Футуристический Токио, древние храмы Киото, рёканы с онсэнами и скоростные поезда Синкансэн.",
        popular_cities: ["Токио", "Киото", "Осака", "Фудзи"],
        country_info: {
          visa: "Виза (сопровождение агентства)",
          flight: "~8 ч 30 мин из Ташкента",
          season: "Март — Май, Октябрь — Ноябрь",
        },
        seo_title: "Туры в Японию — Токио и Киото",
        seo_description: "Авторские путешествия в Японию на сезон сакуры и момидзи.",
      },
      {
        locale: "uz",
        name: "Yaponiya",
        short_description: "Tokio, Kioto, Osaka va sakura gullashi",
        description:
          "Zamonaviy Tokio, qadimiy Kioto ibodatxonalari va Shinkansen tezyurar poyezdlari.",
        popular_cities: ["Tokio", "Kioto", "Osaka", "Fudzi"],
        country_info: {
          visa: "Viza (agentlik ko'magi)",
          flight: "Toshkentdan ~8 soat 30 daqiqa",
          season: "Mart — May, Oktyabr — Noyabr",
        },
        seo_title: "Yaponiyaga turlar — Tokio va Kioto",
        seo_description: "Tokio va Kioto bo'ylab mualliflik turlari.",
      },
      {
        locale: "en",
        name: "Japan",
        short_description: "Tokyo, Kyoto, Osaka & cherry blossom trails",
        description:
          "Neon Tokyo, historic Kyoto ryokans, Mount Fuji vistas, and Shinkansen bullet rail.",
        popular_cities: ["Tokyo", "Kyoto", "Osaka", "Mount Fuji"],
        country_info: {
          visa: "Tourist visa with agency support",
          flight: "~8h 30m from Tashkent",
          season: "March — May, October — November",
        },
        seo_title: "Japan Tokyo & Kyoto Tours",
        seo_description: "Curated cultural journeys across Japan.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222219",
    slug: "south-korea",
    country_code: "KR",
    image_url:
      "https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1517154421773-0529f29ea451?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 19,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Южная Корея",
        short_description: "Сеул, Пусан, остров Чеджу и медицинский туризм",
        description:
          "Динамичный Сеул, дворцы династии Чосон, прибрежный Пусан и оздоровительные программы.",
        popular_cities: ["Сеул", "Пусан", "Чеджу"],
        country_info: {
          visa: "Виза / K-ETA",
          flight: "~6 ч 30 мин из Ташкента",
          season: "Весна и Осень",
        },
        seo_title: "Туры в Южную Корею — Сеул и Пусан",
        seo_description: "Экскурсионные, деловые и медицинские туры в Корею.",
      },
      {
        locale: "uz",
        name: "Janubiy Koreya",
        short_description: "Seul, Pusan, Jeju oroli va tibbiy turizm",
        description:
          "Zamonaviy Seul, qadimiy saroylar, Pusan sohili va sog'lomlashtirish dasturlari.",
        popular_cities: ["Seul", "Pusan", "Jeju"],
        country_info: {
          visa: "Viza / K-ETA",
          flight: "Toshkentdan ~6 soat 30 daqiqa",
          season: "Bahor va Kuz",
        },
        seo_title: "Janubiy Koreyaga turlar — Seul",
        seo_description: "Seul, Pusan va Jejuga sayohat dasturlari.",
      },
      {
        locale: "en",
        name: "South Korea",
        short_description: "Seoul, Busan, Jeju Island & wellness travel",
        description:
          "Royal palaces and cutting-edge design in Seoul alongside Busan and Jeju Island.",
        popular_cities: ["Seoul", "Busan", "Jeju"],
        country_info: {
          visa: "Visa / K-ETA",
          flight: "~6h 30m from Tashkent",
          season: "Spring & Autumn",
        },
        seo_title: "South Korea & Seoul Tours",
        seo_description: "Curated Seoul, Busan, and Jeju travel packages.",
      },
    ],
  },
  {
    id: "22222222-2222-4222-8222-222222222220",
    slug: "kazakhstan",
    country_code: "KZ",
    image_url:
      "https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1400&q=80",
    gallery_urls: [
      "https://images.unsplash.com/photo-1565967511849-76a60a516170?auto=format&fit=crop&w=1400&q=80",
    ],
    is_popular: false,
    is_published: true,
    sort_order: 20,
    created_at: nowIso,
    updated_at: nowIso,
    destination_translations: [
      {
        locale: "ru",
        name: "Казахстан",
        short_description: "Алматы, горный курорт Шымбулак, Чарын и Астана",
        description:
          "Уикенды в горах Заилийского Алатау, Большое Алматинское озеро и деловые поездки в Астану.",
        popular_cities: ["Алматы", "Астана", "Шымбулак"],
        country_info: {
          visa: "Без визы до 30 дней",
          flight: "~1 ч 30 мин из Ташкента",
          season: "Круглый год",
        },
        seo_title: "Туры в Казахстан — Алматы и Астана",
        seo_description: "Горные уикенды и корпоративные поездки в Казахстан.",
      },
      {
        locale: "uz",
        name: "Qozog'iston",
        short_description: "Olmaota, Shimbuloq tog' kurorti va Ostona",
        description:
          "Olmaota tog'lari, Charyn kanyoni va Ostona shahriga qulay hafta oxiri turlari.",
        popular_cities: ["Olmaota", "Ostona", "Shimbuloq"],
        country_info: {
          visa: "30 kungacha vizasiz",
          flight: "Toshkentdan ~1 soat 30 daqiqa",
          season: "Yil bo'yi",
        },
        seo_title: "Qozog'istonga turlar — Olmaota",
        seo_description: "Olmaota va Shimbuloqqa dam olish hamda biznes turlari.",
      },
      {
        locale: "en",
        name: "Kazakhstan",
        short_description: "Almaty, Shymbulak alpine resort & Astana",
        description:
          "Scenic Tian Shan peaks, Charyn Canyon weekends, and corporate summits in Astana.",
        popular_cities: ["Almaty", "Astana", "Shymbulak"],
        country_info: {
          visa: "Visa-free up to 30 days",
          flight: "~1h 30m from Tashkent",
          season: "Year-round",
        },
        seo_title: "Kazakhstan & Almaty Weekend Tours",
        seo_description: "Almaty mountain escapes and Astana business travel.",
      },
    ],
  },
];

export const DEMO_TOURS: TourRecord[] = DILRABO_REAL_TOURS;

export const DEMO_REVIEWS: ReviewRecord[] = DILRABO_REAL_REVIEWS;

export const DEMO_BANNER: BannerRecord = {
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

export const DEMO_SETTINGS: SiteSettingsMap = {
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

export const DEMO_PAGES: PageRecord[] = [
  {
    id: "55555555-5555-4555-8555-555555555501",
    slug: "about",
    is_published: true,
    updated_at: nowIso,
    page_translations: [
      {
        locale: "ru",
        title: "О компании Dilrabo Travel",
        subtitle: "С 2018 года организуем путешествия в малых группах по Узбекистану и миру",
        content: {
          history:
            "Dilrabo Travel основана в Фергане в 2018 году и объединяет 6 филиалов по Узбекистану: Фергана, Ташкент, Андижан, Наманган, Коканд и Джизак.",
          mission:
            "Открывать подлинную культуру Шёлкового пути, Ферганской долины и зарубежных курортов с заботой о каждом госте.",
          values: [
            "Малые группы от 2 до 12 человек",
            "Экспертные гиды и ремесленные мастер-классы",
            "Инклюзивные маршруты и 6 офисов поддержки",
          ],
        },
        seo_title: "О компании Dilrabo Travel",
        seo_description: "История, миссия, филиалы и команда туроператора Dilrabo Travel.",
      },
      {
        locale: "uz",
        title: "Dilrabo Travel kompaniyasi haqida",
        subtitle: "2018-yildan beri O'zbekiston va dunyo bo'ylab kichik guruhli sayohatlar",
        content: {
          history:
            "Dilrabo Travel 2018-yilda Farg'onada tashkil etilgan bo'lib, bugungi kunda Farg'ona, Toshkent, Andijon, Namangan, Qo'qon va Jizzaxda 6 ta filialga ega.",
          mission: "Ipak yo'li, Farg'ona vodiysi va xorijiy yo'nalishlarni samimiy mehmondo'stlik bilan kashf etish.",
          values: [
            "2 dan 12 kishigacha kichik guruhlar",
            "Tajribali gidlar va hunarmandchilik dasturlari",
            "Inkluziv marshrutlar va 6 ta ofis ko'magi",
          ],
        },
        seo_title: "Kompaniya haqida — Dilrabo Travel",
        seo_description: "Dilrabo Travel turoperatorining tarixi, missiyasi va filiallari.",
      },
      {
        locale: "en",
        title: "About Dilrabo Travel",
        subtitle: "Small-group journeys across Uzbekistan & the world since 2018",
        content: {
          history:
            "Founded in Fergana in 2018, Dilrabo Travel operates 6 offices across Uzbekistan: Fergana, Tashkent, Andijan, Namangan, Kokand, and Jizzakh.",
          mission: "Share authentic Silk Road heritage, Fergana crafts, and global travel with genuine personal care.",
          values: [
            "Small groups of 2–12 guests",
            "Scholar guides & artisan workshops",
            "Inclusive routes & 6-branch support",
          ],
        },
        seo_title: "About Dilrabo Travel",
        seo_description: "History, mission, branches, and team of Dilrabo Travel.",
      },
    ],
  },
];

// Mutable in-memory store for local preview when Supabase env vars are not configured
export interface DemoStoreState {
  tours: TourRecord[];
  destinations: DestinationRecord[];
  categories: CategoryRecord[];
  reviews: ReviewRecord[];
  requests: RequestRecord[];
  customers: CustomerRecord[];
  requestNotes: RequestNoteRecord[];
  banner: BannerRecord;
  settings: SiteSettingsMap;
  pages: PageRecord[];
  staffUsers: StaffUserRecord[];
  activityLogs: ActivityLogRecord[];
}

declare global {
  var __tourismDemoStore: DemoStoreState | undefined;
}

function createInitialDemoState(): DemoStoreState {
  const customers: CustomerRecord[] = [
    {
      id: "cust-1",
      full_name: "Дильшод Азимов",
      phone: "+998 90 321 44 10",
      phone_normalized: "+998903214410",
      email: "d.azimov@mail.uz",
      first_contact_at: "2026-12-10T09:15:00.000Z",
      manager_notes: "Предпочитает перелёты Uzbekistan Airways бизнес-классом.",
      created_at: "2026-12-10T09:15:00.000Z",
      updated_at: "2026-12-10T09:15:00.000Z",
    },
    {
      id: "cust-2",
      full_name: "Мадина Юсупова (FinTech Corp)",
      phone: "+998 93 555 01 99",
      phone_normalized: "+998935550199",
      email: "madina@fintech.uz",
      first_contact_at: "2026-12-12T14:20:00.000Z",
      manager_notes: "Корпоративный клиент, ежегодная конференция весной.",
      created_at: "2026-12-12T14:20:00.000Z",
      updated_at: "2026-12-12T14:20:00.000Z",
    },
  ];

  const requests: RequestRecord[] = [
    {
      id: "req-1",
      reference_code: "REQ-2026-1001",
      request_type: "b2c_tour",
      tour_id: "33333333-3333-4333-8333-333333330001",
      tour_title: "Интенсивный тур: Самарканд и Бухара (2 дня / 1 ночь)",
      tour_slug: "intensivnyj-tur-samarkand-i-buhara-2-dnya-1-noch",
      customer_id: "cust-1",
      full_name: "Дильшод Азимов",
      phone: "+998 90 321 44 10",
      email: "d.azimov@mail.uz",
      tourists_count: 4,
      preferred_date: "2027-05-10",
      preferred_contact: "telegram",
      comment: "Нужен семейный номер в Бухаре и билеты на Афросиаб.",
      company_name: null,
      target_destination: "Узбекистан",
      desired_dates_text: null,
      status: "in_progress",
      assigned_to: "staff-manager-1",
      assigned_to_name: "Камила Алимова",
      locale: "ru",
      source_url: "/ru/tours/intensivnyj-tur-samarkand-i-buhara-2-dnya-1-noch",
      created_at: "2026-12-14T11:30:00.000Z",
      updated_at: "2026-12-14T15:00:00.000Z",
    },
    {
      id: "req-2",
      reference_code: "REQ-2026-1002",
      request_type: "b2b_corporate",
      tour_id: null,
      tour_title: null,
      tour_slug: null,
      customer_id: "cust-2",
      full_name: "Мадина Юсупова",
      phone: "+998 93 555 01 99",
      email: "madina@fintech.uz",
      tourists_count: 25,
      preferred_date: null,
      preferred_contact: "email",
      comment: "Нужен конференц-зал на 30 человек и гала-ужин в Дубае.",
      company_name: "FinTech Corp Uzbekistan",
      target_destination: "ОАЭ (Дубай)",
      desired_dates_text: "Март 2027 (4 ночи)",
      status: "new",
      assigned_to: null,
      assigned_to_name: null,
      locale: "ru",
      source_url: "/ru/corporate",
      created_at: "2026-12-15T08:45:00.000Z",
      updated_at: "2026-12-15T08:45:00.000Z",
    },
  ];

  const requestNotes: RequestNoteRecord[] = [
    {
      id: "note-1",
      request_id: "req-1",
      author_id: "staff-manager-1",
      author_name: "Дилрабо Менеджер",
      note: "Проверены билеты на скоростной поезд Афросиаб и семейный номер в Бухаре.",
      created_at: "2026-12-14T15:05:00.000Z",
    },
  ];

  const staffUsers: StaffUserRecord[] = [
    {
      id: "staff-admin-1",
      email: "admin@dilrabo.com",
      full_name: "Администратор Dilrabo",
      phone: "+998 55 807 00 87",
      is_active: true,
      role: "admin",
      created_at: nowIso,
    },
    {
      id: "staff-manager-1",
      email: "manager@dilrabo.com",
      full_name: "Менеджер бронирования",
      phone: "+998 99 233 00 87",
      is_active: true,
      role: "manager",
      created_at: nowIso,
    },
    {
      id: "staff-content-1",
      email: "content@dilrabo.com",
      full_name: "Контент-менеджер",
      phone: "+998 55 807 00 87",
      is_active: true,
      role: "content_manager",
      created_at: nowIso,
    },
  ];

  return {
    tours: structuredClone(DEMO_TOURS),
    destinations: structuredClone(DEMO_DESTINATIONS),
    categories: structuredClone(DEMO_CATEGORIES),
    reviews: structuredClone(DEMO_REVIEWS),
    requests,
    customers,
    requestNotes,
    banner: structuredClone(DEMO_BANNER),
    settings: structuredClone(DEMO_SETTINGS),
    pages: structuredClone(DEMO_PAGES),
    staffUsers,
    activityLogs: [
      {
        id: "log-1",
        actor_id: "staff-admin-1",
        actor_name: "Администратор Dilrabo",
        action: "publish_tour",
        entity_type: "tour",
        entity_id: "33333333-3333-4333-8333-333333330001",
        metadata: { slug: "intensivnyj-tur-samarkand-i-buhara-2-dnya-1-noch" },
        created_at: nowIso,
      },
    ],
  };
}

export function getDemoStore(): DemoStoreState {
  if (!globalThis.__tourismDemoStore) {
    globalThis.__tourismDemoStore = createInitialDemoState();
  } else {
    // Sync updated Dilrabo real catalog, reviews, settings, and banner across HMR reloads
    globalThis.__tourismDemoStore.settings = structuredClone(DEMO_SETTINGS);
    globalThis.__tourismDemoStore.banner = structuredClone(DEMO_BANNER);
    globalThis.__tourismDemoStore.pages = structuredClone(DEMO_PAGES);
    globalThis.__tourismDemoStore.reviews = structuredClone(DILRABO_REAL_REVIEWS);

    for (const defDest of DEMO_DESTINATIONS) {
      if (!globalThis.__tourismDemoStore.destinations.some((d) => d.id === defDest.id)) {
        globalThis.__tourismDemoStore.destinations.push(structuredClone(defDest));
      }
    }

    // Keep any custom user-created tours (`tour-*`) while replacing old fake seed tours (`33333333-...`)
    const userCustomTours = globalThis.__tourismDemoStore.tours.filter(
      (t) => !t.id.startsWith("33333333-")
    );
    globalThis.__tourismDemoStore.tours = [
      ...structuredClone(DILRABO_REAL_TOURS),
      ...userCustomTours,
    ];
  }
  return globalThis.__tourismDemoStore;
}
