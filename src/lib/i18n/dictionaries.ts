import type { Locale, RequestStatus } from "@/types/database";

export interface Dictionary {
  nav: {
    home: string;
    destinations: string;
    tours: string;
    about: string;
    corporate: string;
    contacts: string;
    pickTour: string;
    reviews: string;
    faq: string;
  };
  hero: {
    badge: string;
    searchDestination: string;
    searchCategory: string;
    searchDuration: string;
    searchButton: string;
    allDestinations: string;
    allCategories: string;
    anyDuration: string;
    shortStay: string;
    mediumStay: string;
    longStay: string;
  };
  home: {
    popularDestinationsTitle: string;
    popularDestinationsSub: string;
    toursCount: string;
    allDestinations: string;
    featuredTitle: string;
    featuredSub: string;
    allTours: string;
    whyUsTitle: string;
    whyUsSub: string;
    whyItems: { title: string; desc: string }[];
    specialOffersTitle: string;
    specialOffersSub: string;
    corporateBadge: string;
    corporateTitle: string;
    corporateSub: string;
    corporatePoints: string[];
    testimonialsTitle: string;
    testimonialsSub: string;
    ctaTitle: string;
    ctaSub: string;
    ctaButton: string;
  };
  tour: {
    catalogTitle: string;
    catalogSub: string;
    searchPlaceholder: string;
    countryLabel: string;
    cityLabel: string;
    categoryLabel: string;
    priceRangeLabel: string;
    durationLabel: string;
    sortLabel: string;
    sortPopular: string;
    sortPriceAsc: string;
    sortPriceDesc: string;
    sortNewest: string;
    resetFilters: string;
    noToursTitle: string;
    noToursSub: string;
    specialOfferBadge: string;
    featuredBadge: string;
    daysShort: string;
    nightsShort: string;
    perPerson: string;
    perPackage: string;
    viewDetails: string;
    submitRequest: string;
    country: string;
    city: string;
    duration: string;
    dates: string;
    flexibleDates: string;
    travelType: string;
    availableSeats: string;
    descriptionTitle: string;
    hotelTitle: string;
    hotelName: string;
    hotelCategory: string;
    roomType: string;
    mealPlan: string;
    itineraryTitle: string;
    dayLabel: string;
    includedTitle: string;
    excludedTitle: string;
    conditionsTitle: string;
    similarTitle: string;
    requestCardTitle: string;
    requestCardSub: string;
  };
  destinations: {
    title: string;
    subtitle: string;
    popularCities: string;
    countryInfo: string;
    availableTours: string;
    exploreCountry: string;
  };
  forms: {
    fullName: string;
    phone: string;
    email: string;
    touristsCount: string;
    preferredDate: string;
    preferredContact: string;
    contactPhone: string;
    contactTelegram: string;
    contactWhatsapp: string;
    contactEmail: string;
    comment: string;
    submit: string;
    submitting: string;
    successTitle: string;
    successBody: string;
    referenceLabel: string;
    errorGeneric: string;
    // B2B
    companyName: string;
    contactPerson: string;
    participantsCount: string;
    targetDestination: string;
    desiredDates: string;
    additionalInfo: string;
    submitB2B: string;
    // Custom inquiry modal
    customModalTitle: string;
    customModalSub: string;
  };
  pages: {
    aboutTitle: string;
    aboutSub: string;
    historyTitle: string;
    missionTitle: string;
    valuesTitle: string;
    teamTitle: string;
    partnersTitle: string;
    achievementsTitle: string;
    corporateTitle: string;
    corporateSub: string;
    contactsTitle: string;
    contactsSub: string;
    officeAddress: string;
    workHours: string;
    messengers: string;
    faqTitle: string;
    faqSub: string;
    reviewsTitle: string;
    reviewsSub: string;
    privacyTitle: string;
    termsTitle: string;
  };
  footer: {
    navigation: string;
    services: string;
    legal: string;
    contacts: string;
    privacy: string;
    terms: string;
    rights: string;
    noAutoPayNote: string;
  };
  statuses: Record<RequestStatus, string>;
}

const ru: Dictionary = {
  nav: {
    home: "Главная",
    destinations: "Направления",
    tours: "Турпакеты",
    about: "О компании",
    corporate: "B2B / Корпоративным",
    contacts: "Контакты",
    pickTour: "Подобрать тур",
    reviews: "Отзывы",
    faq: "FAQ",
  },
  hero: {
    badge: "B2C & B2B Travel Concierge • Ташкент",
    searchDestination: "Направление",
    searchCategory: "Тип отдыха",
    searchDuration: "Длительность",
    searchButton: "Найти туры",
    allDestinations: "Все страны",
    allCategories: "Любой формат",
    anyDuration: "Любая длительность",
    shortStay: "2–4 дня",
    mediumStay: "5–7 дней",
    longStay: "8+ дней",
  },
  home: {
    popularDestinationsTitle: "Популярные направления",
    popularDestinationsSub: "Проверенные маршруты с прямыми перелётами и персональной поддержкой.",
    toursCount: "туров",
    allDestinations: "Все направления",
    featuredTitle: "Рекомендуемые туры",
    featuredSub: "Авторская коллекция отелей и программ, отобранных нашими экспертами.",
    allTours: "Смотреть все туры",
    whyUsTitle: "Почему выбирают нас",
    whyUsSub: "Мы берём на себя все детали путешествия — от подбора рейсов до круглосуточного консьерж-сервиса.",
    whyItems: [
      {
        title: "12+ лет экспертизы",
        desc: "Лицензированное агентство с прямыми контрактами с ведущими мировыми отелями и авиакомпаниями.",
      },
      {
        title: "Индивидуальный подход",
        desc: "Персональный менеджер подбирает маршрут под ваш ритм, бюджет и состав семьи или команды.",
      },
      {
        title: "Поддержка 24/7",
        desc: "На связи в Telegram, WhatsApp и по телефону на каждом этапе вашей поездки.",
      },
      {
        title: "B2C и B2B решения",
        desc: "От семейных каникул и медового месяца до корпоративных конференций и делегаций.",
      },
    ],
    specialOffersTitle: "Специальные предложения",
    specialOffersSub: "Сезонные тарифы и эксклюзивные условия на ближайшие заезды.",
    corporateBadge: "B2B Решения для бизнеса",
    corporateTitle: "Корпоративные и групповые путешествия",
    corporateSub:
      "Организуем деловые поездки, выездные конференции, инсентив-туры и приём иностранных партнёров с полным закрывающим документооборотом.",
    corporatePoints: [
      "Выделенный B2B-менеджер и быстрый расчёт сметы",
      "Групповые авиабилеты, отели и конференц-залы",
      "Официальные договоры и корпоративная отчётность",
    ],
    testimonialsTitle: "Отзывы путешественников",
    testimonialsSub: "Реальные впечатления частных клиентов и корпоративных партнёров.",
    ctaTitle: "Готовы к новому путешествию?",
    ctaSub: "Оставьте заявку — менеджер проверит наличие мест, предложит лучшие варианты перелёта и подготовит персональную подборку.",
    ctaButton: "Подобрать тур индивидуально",
  },
  tour: {
    catalogTitle: "Каталог туристических пакетов",
    catalogSub: "Используйте фильтры по стране, городу, бюджету, длительности и формату отдыха.",
    searchPlaceholder: "Поиск по названию или городу...",
    countryLabel: "Страна",
    cityLabel: "Город",
    categoryLabel: "Тип отдыха",
    priceRangeLabel: "Бюджет (USD)",
    durationLabel: "Длительность",
    sortLabel: "Сортировка",
    sortPopular: "По популярности",
    sortPriceAsc: "Сначала дешевле",
    sortPriceDesc: "Сначала дороже",
    sortNewest: "Сначала новые",
    resetFilters: "Сбросить фильтры",
    noToursTitle: "Подходящие туры не найдены",
    noToursSub: "Попробуйте изменить параметры фильтрации или оставьте индивидуальную заявку.",
    specialOfferBadge: "Спецпредложение",
    featuredBadge: "Выбор экспертов",
    daysShort: "дн.",
    nightsShort: "ноч.",
    perPerson: "за чел.",
    perPackage: "за пакет",
    viewDetails: "Подробнее",
    submitRequest: "Оставить заявку",
    country: "Страна",
    city: "Город",
    duration: "Длительность",
    dates: "Даты поездки",
    flexibleDates: "Гибкие даты (под запрос)",
    travelType: "Формат",
    availableSeats: "Свободных мест",
    descriptionTitle: "О путешествии",
    hotelTitle: "Проживание и сервис",
    hotelName: "Отель",
    hotelCategory: "Категория",
    roomType: "Тип номера",
    mealPlan: "Питание",
    itineraryTitle: "Программа путешествия",
    dayLabel: "День",
    includedTitle: "Что включено в стоимость",
    excludedTitle: "Что не включено",
    conditionsTitle: "Дополнительные условия",
    similarTitle: "Похожие туристические пакеты",
    requestCardTitle: "Заявка на бронирование",
    requestCardSub: "Без предоплаты на сайте: менеджер свяжется с вами, подтвердит места и направит предложение.",
  },
  destinations: {
    title: "Туристические направления",
    subtitle: "Откройте страны и регионы, с которыми мы работаем каждый день.",
    popularCities: "Популярные города",
    countryInfo: "Полезная информация",
    availableTours: "Доступные туристические пакеты",
    exploreCountry: "Открыть направление",
  },
  forms: {
    fullName: "Имя и фамилия",
    phone: "Номер телефона",
    email: "Email (необязательно)",
    touristsCount: "Количество туристов",
    preferredDate: "Предпочтительная дата поездки",
    preferredContact: "Предпочтительный способ связи",
    contactPhone: "Звонок по телефону",
    contactTelegram: "Telegram",
    contactWhatsapp: "WhatsApp",
    contactEmail: "Email",
    comment: "Комментарий или пожелания",
    submit: "Отправить заявку",
    submitting: "Отправка...",
    successTitle: "Заявка успешно принята",
    successBody: "Наш менеджер уже получил ваше обращение и свяжется с вами в ближайшее рабочее время.",
    referenceLabel: "Номер заявки",
    errorGeneric: "Проверьте корректность полей и попробуйте снова.",
    companyName: "Название организации",
    contactPerson: "Контактное лицо",
    participantsCount: "Количество участников",
    targetDestination: "Предполагаемое направление",
    desiredDates: "Желаемые даты",
    additionalInfo: "Дополнительная информация",
    submitB2B: "Отправить B2B-заявку",
    customModalTitle: "Индивидуальный подбор тура",
    customModalSub: "Опишите пожелания — подготовим 3–5 персональных вариантов под ваши даты и бюджет.",
  },
  pages: {
    aboutTitle: "О компании Dilrabo Travel",
    aboutSub: "Сочетаем восточное гостеприимство, экспертизу в Ферганской долине и формат малых групп.",
    historyTitle: "Наша история",
    missionTitle: "Миссия",
    valuesTitle: "Ценности агентства",
    teamTitle: "Команда экспертов",
    partnersTitle: "Надёжные партнёры",
    achievementsTitle: "Достижения в цифрах",
    corporateTitle: "Корпоративный туризм (B2B)",
    corporateSub: "Комплексная организация деловых поездок, MICE-мероприятий и групповых программ.",
    contactsTitle: "Контакты",
    contactsSub: "Будем рады видеть вас в нашем офисе в Ташкенте или ответить онлайн.",
    officeAddress: "Адрес офиса",
    workHours: "Часы работы",
    messengers: "Мессенджеры и соцсети",
    faqTitle: "Часто задаваемые вопросы",
    faqSub: "Ответы на популярные вопросы о подборе туров, визах и подтверждении бронирований.",
    reviewsTitle: "Отзывы клиентов",
    reviewsSub: "Истории путешествий, которые мы организовали для наших гостей.",
    privacyTitle: "Политика конфиденциальности",
    termsTitle: "Условия использования",
  },
  footer: {
    navigation: "Навигация",
    services: "Сервисы",
    legal: "Информация",
    contacts: "Контакты",
    privacy: "Политика конфиденциальности",
    terms: "Условия использования",
    rights: "Все права защищены.",
    noAutoPayNote: "Онлайн-оплата на сайте не взимается — бронирование подтверждается персональным менеджером.",
  },
  statuses: {
    new: "Новая",
    contacted: "Клиенту позвонили",
    in_progress: "В обработке",
    offer_sent: "Предложение отправлено",
    confirmed: "Подтверждена",
    rejected: "Отклонена",
    completed: "Завершена",
  },
};

const uz: Dictionary = {
  nav: {
    home: "Bosh sahifa",
    destinations: "Yo'nalishlar",
    tours: "Turpaketlar",
    about: "Kompaniya haqida",
    corporate: "B2B / Korporativ",
    contacts: "Aloqa",
    pickTour: "Tur tanlash",
    reviews: "Sharhlar",
    faq: "Savol-javob",
  },
  hero: {
    badge: "B2C & B2B Travel Concierge • Toshkent",
    searchDestination: "Yo'nalish",
    searchCategory: "Dam olish turi",
    searchDuration: "Davomiyligi",
    searchButton: "Turlarni topish",
    allDestinations: "Barcha davlatlar",
    allCategories: "Istalgan format",
    anyDuration: "Istalgan muddat",
    shortStay: "2–4 kun",
    mediumStay: "5–7 kun",
    longStay: "8+ kun",
  },
  home: {
    popularDestinationsTitle: "Ommabop yo'nalishlar",
    popularDestinationsSub: "To'g'ridan-to'g'ri reyslar va shaxsiy qo'llab-quvvatlashga ega sinovdan o'tgan yo'nalishlar.",
    toursCount: "ta tur",
    allDestinations: "Barcha yo'nalishlar",
    featuredTitle: "Tavsiya etilgan turlar",
    featuredSub: "Mutaxassislarimiz tomonidan saralangan mehmonxonalar va mualliflik dasturlari.",
    allTours: "Barcha turlarni ko'rish",
    whyUsTitle: "Nega bizni tanlashadi",
    whyUsSub: "Parvoz tanlashdan tortib 24/7 konsyerj xizmatigacha barcha tashkiliy ishlarni o'z zimmamizga olamiz.",
    whyItems: [
      {
        title: "12+ yillik tajriba",
        desc: "Yetakchi jahon mehmonxonalari va aviakompaniyalari bilan to'g'ridan-to'g'ri shartnomalarga ega litsenziyalangan agentlik.",
      },
      {
        title: "Individual yondashuv",
        desc: "Shaxsiy menejer sayohatni sizning sur'atingiz, byudjetingiz va oilangiz yoki jamoangizga moslab tuzadi.",
      },
      {
        title: "24/7 qo'llab-quvvatlash",
        desc: "Safaringizning har bir bosqichida Telegram, WhatsApp va telefon orqali aloqadamiz.",
      },
      {
        title: "B2C va B2B yechimlar",
        desc: "Oilaviy ta'tillar va asal oyidan tortib korporativ konferensiyalar hamda delegatsiyalargacha.",
      },
    ],
    specialOffersTitle: "Maxsus takliflar",
    specialOffersSub: "Yaqin sanalar uchun mavsumiy tariflar va eksklyuziv shartlar.",
    corporateBadge: "Biznes uchun B2B yechimlar",
    corporateTitle: "Korporativ va guruh sayohatlari",
    corporateSub:
      "Xizmat safarlari, konferensiyalar, insentiv-turlar va xorijiy hamkorlarni kutib olishni to'liq hujjat aylanishi bilan tashkil qilamiz.",
    corporatePoints: [
      "Alohida B2B-menejer va tezkor smeta hisob-kitobi",
      "Guruh aviachiptalari, mehmonxonalar va konferens-zallar",
      "Rasmiy shartnomalar va korporativ hisobotlar",
    ],
    testimonialsTitle: "Mijozlar sharhlari",
    testimonialsSub: "Xususiy mijozlar va korporativ hamkorlarimizning haqiqiy taassurotlari.",
    ctaTitle: "Yangi sayohatga tayyormisiz?",
    ctaSub: "So'rov qoldiring — menejer joylar mavjudligini tekshiradi va sizga eng mos variantlarni tayyorlaydi.",
    ctaButton: "Individual tur buyurtma qilish",
  },
  tour: {
    catalogTitle: "Turistik paketlar katalogi",
    catalogSub: "Davlat, shahar, byudjet, davomiylik va dam olish formati bo'yicha saralang.",
    searchPlaceholder: "Tur nomi yoki shahar bo'yicha qidirish...",
    countryLabel: "Davlat",
    cityLabel: "Shahar",
    categoryLabel: "Dam olish turi",
    priceRangeLabel: "Byudjet (USD)",
    durationLabel: "Davomiyligi",
    sortLabel: "Saralash",
    sortPopular: "Ommabopligi bo'yicha",
    sortPriceAsc: "Avval arzonroq",
    sortPriceDesc: "Avval qimmatroq",
    sortNewest: "Avval yangilari",
    resetFilters: "Filtrlarni tozalash",
    noToursTitle: "Mos turlar topilmadi",
    noToursSub: "Filtr parametrlarini o'zgartiring yoki individual so'rov qoldiring.",
    specialOfferBadge: "Maxsus taklif",
    featuredBadge: "Ekspert tanlovi",
    daysShort: "kun",
    nightsShort: "kecha",
    perPerson: "kishi boshiga",
    perPackage: "paket uchun",
    viewDetails: "Batafsil",
    submitRequest: "Ariza qoldirish",
    country: "Davlat",
    city: "Shahar",
    duration: "Davomiyligi",
    dates: "Sayohat sanalari",
    flexibleDates: "Moslashuvchan sanalar (so'rov bo'yicha)",
    travelType: "Format",
    availableSeats: "Bo'sh joylar",
    descriptionTitle: "Sayohat haqida",
    hotelTitle: "Yashash va xizmatlar",
    hotelName: "Mehmonxona",
    hotelCategory: "Toifa",
    roomType: "Xona turi",
    mealPlan: "Ovqatlanish",
    itineraryTitle: "Sayohat dasturi",
    dayLabel: "Kun",
    includedTitle: "Narxga nimalar kiradi",
    excludedTitle: "Narxga kirmaydi",
    conditionsTitle: "Qo'shimcha shartlar",
    similarTitle: "O'xshash turpaketlar",
    requestCardTitle: "Bron qilish uchun ariza",
    requestCardSub: "Saytda oldindan to'lov yo'q: menejer siz bilan bog'lanib joylarni tasdiqlaydi.",
  },
  destinations: {
    title: "Sayohat yo'nalishlari",
    subtitle: "Biz har kuni ishlaydigan davlatlar va mintaqalarni kashf eting.",
    popularCities: "Ommabop shaharlar",
    countryInfo: "Foydali ma'lumotlar",
    availableTours: "Mavjud turistik paketlar",
    exploreCountry: "Yo'nalishni ko'rish",
  },
  forms: {
    fullName: "Ism va familiya",
    phone: "Telefon raqami",
    email: "Email (ixtiyoriy)",
    touristsCount: "Sayyohlar soni",
    preferredDate: "Istalgan sayohat sanasi",
    preferredContact: "Qulay aloqa usuli",
    contactPhone: "Telefon qo'ng'irog'i",
    contactTelegram: "Telegram",
    contactWhatsapp: "WhatsApp",
    contactEmail: "Email",
    comment: "Izoh yoki istaklar",
    submit: "Ariza yuborish",
    submitting: "Yuborilmoqda...",
    successTitle: "Arizangiz qabul qilindi",
    successBody: "Menejerimiz murojaatingizni oldi va yaqin ish vaqtida siz bilan bog'lanadi.",
    referenceLabel: "Ariza raqami",
    errorGeneric: "Maydonlarni tekshiring va qayta urinib ko'ring.",
    companyName: "Tashkilot nomi",
    contactPerson: "Mas'ul shaxs",
    participantsCount: "Ishtirokchilar soni",
    targetDestination: "Rejalashtirilgan yo'nalish",
    desiredDates: "Istalgan sanalar",
    additionalInfo: "Qo'shimcha ma'lumot",
    submitB2B: "B2B ariza yuborish",
    customModalTitle: "Individual tur tanlash",
    customModalSub: "Istaklaringizni yozing — sanalaringiz va byudjetingizga mos 3–5 ta variant tayyorlaymiz.",
  },
  pages: {
    aboutTitle: "Dilrabo Travel haqida",
    aboutSub: "Sharqona mehmondo'stlik, Farg'ona vodiysi tajribasi va kichik guruhlar formatini birlashtiramiz.",
    historyTitle: "Bizning tariximiz",
    missionTitle: "Missiyamiz",
    valuesTitle: "Agentlik qadriyatlari",
    teamTitle: "Ekspertlar jamoasi",
    partnersTitle: "Ishonchli hamkorlar",
    achievementsTitle: "Raqamlardagi yutuqlar",
    corporateTitle: "Korporativ turizm (B2B)",
    corporateSub: "Biznes safarlari, MICE tadbirlari va guruh dasturlarini kompleks tashkil etish.",
    contactsTitle: "Aloqa",
    contactsSub: "Toshkentdagi ofisimizda kutamiz yoki onlayn javob beramiz.",
    officeAddress: "Ofis manzili",
    workHours: "Ish vaqti",
    messengers: "Messenjerlar va ijtimoiy tarmoqlar",
    faqTitle: "Ko'p beriladigan savollar",
    faqSub: "Tur tanlash, vizalar va bronni tasdiqlash bo'yicha javoblar.",
    reviewsTitle: "Mijozlar sharhlari",
    reviewsSub: "Mehmonlarimiz uchun tashkil etilgan sayohatlar tarixi.",
    privacyTitle: "Maxfiylik siyosati",
    termsTitle: "Foydalanish shartlari",
  },
  footer: {
    navigation: "Navigatsiya",
    services: "Xizmatlar",
    legal: "Ma'lumot",
    contacts: "Aloqa",
    privacy: "Maxfiylik siyosati",
    terms: "Foydalanish shartlari",
    rights: "Barcha huquqlar himoyalangan.",
    noAutoPayNote: "Saytda onlayn to'lov olinmaydi — bron shaxsiy menejer tomonidan tasdiqlanadi.",
  },
  statuses: {
    new: "Yangi",
    contacted: "Mijoz bilan bog'lanildi",
    in_progress: "Jarayonda",
    offer_sent: "Taklif yuborildi",
    confirmed: "Tasdiqlandi",
    rejected: "Rad etildi",
    completed: "Yakunlandi",
  },
};

const en: Dictionary = {
  nav: {
    home: "Home",
    destinations: "Destinations",
    tours: "Tours",
    about: "About Us",
    corporate: "Corporate / B2B",
    contacts: "Contacts",
    pickTour: "Plan a Trip",
    reviews: "Reviews",
    faq: "FAQ",
  },
  hero: {
    badge: "B2C & B2B Travel Concierge • Tashkent",
    searchDestination: "Destination",
    searchCategory: "Travel Style",
    searchDuration: "Duration",
    searchButton: "Find Tours",
    allDestinations: "All countries",
    allCategories: "Any style",
    anyDuration: "Any duration",
    shortStay: "2–4 days",
    mediumStay: "5–7 days",
    longStay: "8+ days",
  },
  home: {
    popularDestinationsTitle: "Popular Destinations",
    popularDestinationsSub: "Vetted routes with convenient flights and end-to-end personal care.",
    toursCount: "tours",
    allDestinations: "All destinations",
    featuredTitle: "Featured Packages",
    featuredSub: "Handpicked hotels and signature itineraries curated by our travel specialists.",
    allTours: "Browse all tours",
    whyUsTitle: "Why Choose Us",
    whyUsSub: "We handle every logistical detail so you can focus on the experience.",
    whyItems: [
      {
        title: "12+ Years of Expertise",
        desc: "Licensed agency holding direct contracts with premier global resorts and airlines.",
      },
      {
        title: "Tailored Curation",
        desc: "A dedicated advisor designs every route around your pace, budget, and group.",
      },
      {
        title: "24/7 Concierge Care",
        desc: "Reachable on Telegram, WhatsApp, and phone throughout every step of your trip.",
      },
      {
        title: "B2C & B2B Excellence",
        desc: "From family escapes and honeymoons to executive summits and delegations.",
      },
    ],
    specialOffersTitle: "Special Offers",
    specialOffersSub: "Seasonal rates and limited-availability privileges on upcoming departures.",
    corporateBadge: "Corporate B2B Solutions",
    corporateTitle: "Corporate & Group Travel",
    corporateSub:
      "End-to-end management for executive travel, incentive trips, conferences, and partner delegations with full corporate billing.",
    corporatePoints: [
      "Dedicated B2B account manager and rapid budgeting",
      "Group airfares, hotels, and conference venues",
      "Official contracts and streamlined reporting",
    ],
    testimonialsTitle: "Client Testimonials",
    testimonialsSub: "Verified stories from private travelers and corporate partners.",
    ctaTitle: "Ready for your next journey?",
    ctaSub: "Submit an inquiry — our advisor will verify availability and prepare a bespoke selection for you.",
    ctaButton: "Request Custom Itinerary",
  },
  tour: {
    catalogTitle: "Tour Packages Catalog",
    catalogSub: "Filter by country, city, price range, duration, and travel style.",
    searchPlaceholder: "Search by tour name or city...",
    countryLabel: "Country",
    cityLabel: "City",
    categoryLabel: "Travel Style",
    priceRangeLabel: "Budget (USD)",
    durationLabel: "Duration",
    sortLabel: "Sort by",
    sortPopular: "Most Popular",
    sortPriceAsc: "Price: Low to High",
    sortPriceDesc: "Price: High to Low",
    sortNewest: "Newest First",
    resetFilters: "Reset Filters",
    noToursTitle: "No matching tours found",
    noToursSub: "Adjust your filters or submit a custom travel request.",
    specialOfferBadge: "Special Offer",
    featuredBadge: "Advisor Pick",
    daysShort: "days",
    nightsShort: "nights",
    perPerson: "per person",
    perPackage: "per package",
    viewDetails: "View Details",
    submitRequest: "Send Request",
    country: "Country",
    city: "City",
    duration: "Duration",
    dates: "Travel Dates",
    flexibleDates: "Flexible dates (on request)",
    travelType: "Travel Format",
    availableSeats: "Available Seats",
    descriptionTitle: "Overview",
    hotelTitle: "Accommodation & Service",
    hotelName: "Hotel",
    hotelCategory: "Category",
    roomType: "Room Type",
    mealPlan: "Meal Plan",
    itineraryTitle: "Travel Program",
    dayLabel: "Day",
    includedTitle: "What Is Included",
    excludedTitle: "Not Included",
    conditionsTitle: "Additional Conditions",
    similarTitle: "Similar Tour Packages",
    requestCardTitle: "Booking Inquiry",
    requestCardSub: "No automatic online payment: a manager will contact you to confirm seats and finalize details.",
  },
  destinations: {
    title: "Travel Destinations",
    subtitle: "Explore the countries and regions our advisors know inside out.",
    popularCities: "Popular Cities",
    countryInfo: "Country Brief",
    availableTours: "Available Tour Packages",
    exploreCountry: "Explore Destination",
  },
  forms: {
    fullName: "Full Name",
    phone: "Phone Number",
    email: "Email (optional)",
    touristsCount: "Number of Travelers",
    preferredDate: "Preferred Travel Date",
    preferredContact: "Preferred Contact Method",
    contactPhone: "Phone Call",
    contactTelegram: "Telegram",
    contactWhatsapp: "WhatsApp",
    contactEmail: "Email",
    comment: "Comments or preferences",
    submit: "Submit Request",
    submitting: "Submitting...",
    successTitle: "Request Received",
    successBody: "Our travel manager has received your inquiry and will reach out shortly.",
    referenceLabel: "Reference ID",
    errorGeneric: "Please verify the form fields and try again.",
    companyName: "Organization Name",
    contactPerson: "Contact Person",
    participantsCount: "Number of Participants",
    targetDestination: "Target Destination",
    desiredDates: "Desired Dates",
    additionalInfo: "Additional Information",
    submitB2B: "Submit B2B Inquiry",
    customModalTitle: "Bespoke Tour Inquiry",
    customModalSub: "Share your preferences and we will prepare 3–5 tailored proposals.",
  },
  pages: {
    aboutTitle: "About Dilrabo Travel",
    aboutSub: "Blending Silk Road hospitality, Fergana Valley expertise, and small-group curation.",
    historyTitle: "Our Story",
    missionTitle: "Mission",
    valuesTitle: "Core Values",
    teamTitle: "Advisory Team",
    partnersTitle: "Trusted Partners",
    achievementsTitle: "Key Milestones",
    corporateTitle: "Corporate Travel (B2B)",
    corporateSub: "Comprehensive management for business trips, MICE events, and group programs.",
    contactsTitle: "Contacts",
    contactsSub: "Visit our Tashkent office or message us on your preferred channel.",
    officeAddress: "Office Address",
    workHours: "Working Hours",
    messengers: "Messengers & Socials",
    faqTitle: "Frequently Asked Questions",
    faqSub: "Clear answers on tour selection, visas, and inquiry confirmation.",
    reviewsTitle: "Client Reviews",
    reviewsSub: "Journeys curated for our private and corporate travelers.",
    privacyTitle: "Privacy Policy",
    termsTitle: "Terms of Use",
  },
  footer: {
    navigation: "Navigation",
    services: "Services",
    legal: "Legal",
    contacts: "Contacts",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
    rights: "All rights reserved.",
    noAutoPayNote: "No automated online payment — every booking is personally confirmed by our advisor.",
  },
  statuses: {
    new: "New",
    contacted: "Contacted",
    in_progress: "In Progress",
    offer_sent: "Offer Sent",
    confirmed: "Confirmed",
    rejected: "Rejected",
    completed: "Completed",
  },
};

export const DICTIONARIES: Record<Locale, Dictionary> = { ru, uz, en };

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.ru;
}
