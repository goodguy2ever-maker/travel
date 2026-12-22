import type { LeadSource, PaymentMethod, RequestStatus } from "@/types/database";

export type CrmLocale = "ru" | "uz";

export interface CrmDictionary {
  nav: {
    pipeline: string;
    customers: string;
    departures: string;
    integrations: string;
    cmsAdmin: string;
    logout: string;
  };
  stages: Record<RequestStatus, string>;
  sources: Record<LeadSource, string>;
  payments: Record<PaymentMethod, string>;
  pipeline: {
    title: string;
    subtitle: string;
    syncTourvisor: string;
    syncing: string;
    newDeal: string;
    activeDeals: string;
    salesTotal: string;
    paidDebt: string;
    margin: string;
    officeLabel: string;
    officeName: string;
    searchPlaceholder: string;
    allSources: string;
    kanban: string;
    list: string;
    emptyColumn: string;
    unassigned: string;
    priceUnset: string;
    debtPrefix: string;
    passportShortWarn: string;
    tabFinance: string;
    tabTravelers: string;
    tabNotes: string;
    stageLabel: string;
    assigneeLabel: string;
    financeTitle: string;
    copyPayment: string;
    salePrice: string;
    costPrice: string;
    paidAmount: string;
    paymentMethod: string;
    remainingDebt: string;
    profitMargin: string;
    departureDate: string;
    followUpDate: string;
    contractNumber: string;
    saveChanges: string;
    saving: string;
    addTravelerTitle: string;
    addTravelerBtn: string;
    noTravelers: string;
    clientComment: string;
    notePlaceholder: string;
    addNoteBtn: string;
    newDealTitle: string;
    clientName: string;
    phone: string;
    source: string;
    destinationLabel: string;
    touristsCount: string;
    advanceLabel: string;
    commentLabel: string;
    cancel: string;
    createDealBtn: string;
    colCodeSource: string;
    colClient: string;
    colTour: string;
    colStage: string;
    colFinance: string;
    colManager: string;
  };
  customers: {
    title: string;
    subtitle: string;
    exportCsv: string;
    searchPlaceholder: string;
    colClient: string;
    colPhone: string;
    colEmail: string;
    colDeals: string;
    colFirstContact: string;
    empty: string;
  };
  departures: {
    title: string;
    subtitle: string;
    backToPipeline: string;
    upcomingTitle: string;
    touristsLabel: string;
    passportsLabel: string;
    emptyUpcoming: string;
    tasksTitle: string;
    emptyTasks: string;
  };
  integrations: {
    title: string;
    subtitle: string;
    tvTitle: string;
    tvHint: string;
    syncNow: string;
    loading: string;
    apiKeyStatus: string;
    notSet: string;
    lastSync: string;
    neverSynced: string;
    statusLabel: string;
    ready: string;
    newApiKey: string;
    webhookSecret: string;
    copy: string;
    saveBtn: string;
    saving: string;
    paymentTitle: string;
    publicShortLink: string;
    destinationLabel: string;
    copyPayment: string;
  };
}

const RU_DICT: CrmDictionary = {
  nav: {
    pipeline: "Воронка сделок",
    customers: "Клиенты",
    departures: "Вылеты и задачи",
    integrations: "Tourvisor и оплаты",
    cmsAdmin: "Админ CMS (сайт)",
    logout: "Выйти",
  },
  stages: {
    new: "Новые",
    contacted: "Контакт",
    in_progress: "Подбор тура",
    offer_sent: "КП / Офер",
    confirmed: "Бронь / Оплата",
    completed: "Завершено",
    rejected: "Отказ",
  },
  sources: {
    website_b2c: "Сайт B2C",
    website_b2b: "B2B",
    tourvisor: "Tourvisor",
    telegram: "Telegram",
    instagram: "Instagram",
    phone: "Звонок",
    walk_in: "Офис",
  },
  payments: {
    ipak_yoli: "Ipak Yo'li Bank",
    cash: "Наличные",
    card: "Терминал (UZCARD/HUMO)",
    transfer: "Перечисление",
    mixed: "Смешанный",
  },
  pipeline: {
    title: "Воронка продаж и бронирований",
    subtitle: "Заявки с сайта, Tourvisor, Telegram и офиса в Фергане.",
    syncTourvisor: "Синхр. Tourvisor",
    syncing: "Синхронизация...",
    newDeal: "Новая сделка",
    activeDeals: "Активных сделок",
    salesTotal: "Сумма продаж",
    paidDebt: "Оплачено / Долг",
    margin: "Чистая маржа",
    officeLabel: "Офис",
    officeName: "Фергана",
    searchPlaceholder: "Имя, телефон, отель, № договора...",
    allSources: "Все источники",
    kanban: "Канбан",
    list: "Список",
    emptyColumn: "Пусто",
    unassigned: "Не назначен",
    priceUnset: "Цена не задана",
    debtPrefix: "Долг",
    passportShortWarn: "Паспорт < 6 мес.",
    tabFinance: "Сделка и финансы",
    tabTravelers: "Туристы и паспорта",
    tabNotes: "Заметки и вылет",
    stageLabel: "Этап воронки",
    assigneeLabel: "Ответственный",
    financeTitle: "Финансы сделки",
    copyPayment: "Скопировать /payment (Ipak Yo'li)",
    salePrice: "Цена клиенту",
    costPrice: "Себестоимость (ТО)",
    paidAmount: "Оплачено (аванс)",
    paymentMethod: "Способ оплаты",
    remainingDebt: "Остаток долга:",
    profitMargin: "Маржа:",
    departureDate: "Дата вылета",
    followUpDate: "Напомнить (задача)",
    contractNumber: "№ договора",
    saveChanges: "Сохранить изменения",
    saving: "Сохранение...",
    addTravelerTitle: "Добавить туриста / паспорт",
    addTravelerBtn: "Добавить туриста",
    noTravelers: "Паспортные данные туристов пока не добавлены.",
    clientComment: "Комментарий клиента:",
    notePlaceholder: "Результат звонка, бронь номера, номер авиабилета...",
    addNoteBtn: "Добавить заметку",
    newDealTitle: "Новая сделка (ручной ввод)",
    clientName: "Имя клиента *",
    phone: "Телефон *",
    source: "Источник",
    destinationLabel: "Направление / Тур",
    touristsCount: "Туристов",
    advanceLabel: "Аванс (USD)",
    commentLabel: "Комментарий",
    cancel: "Отмена",
    createDealBtn: "Создать сделку",
    colCodeSource: "Код / Источник",
    colClient: "Клиент",
    colTour: "Тур / Направление",
    colStage: "Этап",
    colFinance: "Продажа / Оплата",
    colManager: "Менеджер",
  },
  customers: {
    title: "Клиентская база CRM",
    subtitle: "Автоматически формируется по заявкам и защищена правами доступа.",
    exportCsv: "Экспорт CSV",
    searchPlaceholder: "Поиск по имени, телефону или email...",
    colClient: "Клиент",
    colPhone: "Телефон",
    colEmail: "Email",
    colDeals: "Сделок",
    colFirstContact: "Первый контакт",
    empty: "Клиенты не найдены.",
  },
  departures: {
    title: "Контроль вылетов и задач",
    subtitle: "Ближайшие заезды туристов, проверка паспортов и напоминания.",
    backToPipeline: "← Вернуться в воронку",
    upcomingTitle: "Предстоящие вылеты и туры",
    touristsLabel: "Туристов",
    passportsLabel: "паспортов",
    emptyUpcoming: "Нет сделок с указанной датой вылета.",
    tasksTitle: "Задачи и звонки",
    emptyTasks: "Нет активных напоминаний. Укажите дату в карточке сделки.",
  },
  integrations: {
    title: "Интеграции CRM: Tourvisor и Оплаты",
    subtitle: "Автоматический импорт заявок из Tourvisor PRO и ссылка Ipak Yo'li Bank.",
    tvTitle: "Tourvisor CRM Export API",
    tvHint: "В ЛК Tourvisor выберите «Выключено» и скопируйте API-ключ сюда — WebHook регистрируется автоматически",
    syncNow: "Загрузить заявки сейчас",
    loading: "Загрузка...",
    apiKeyStatus: "API-ключ Tourvisor",
    notSet: "Не задан",
    lastSync: "Последняя синхронизация",
    neverSynced: "Ещё не запускалась",
    statusLabel: "Статус",
    ready: "Готово к подключению",
    newApiKey: "Новый API ключ Tourvisor (оставьте пустым, чтобы не менять)",
    webhookSecret: "Секретный токен WebHook (для приёма заявок из Tourvisor)",
    copy: "Копировать",
    saveBtn: "Сохранить настройки Tourvisor",
    saving: "Сохранение...",
    paymentTitle: "Платёжная ссылка (/payment → Ipak Yo'li Bank)",
    publicShortLink: "Короткая ссылка:",
    destinationLabel: "Назначение:",
    copyPayment: "Копировать /payment",
  },
};

const UZ_DICT: CrmDictionary = {
  nav: {
    pipeline: "Bitimlar voronkasi",
    customers: "Mijozlar",
    departures: "Uchishlar va vazifalar",
    integrations: "Tourvisor va to'lov",
    cmsAdmin: "Admin CMS (sayt)",
    logout: "Chiqish",
  },
  stages: {
    new: "Yangi",
    contacted: "Aloqa o'rnatildi",
    in_progress: "Tur tanlash",
    offer_sent: "Taklif yuborildi",
    confirmed: "Bron / To'lov",
    completed: "Yakunlandi",
    rejected: "Rad etildi",
  },
  sources: {
    website_b2c: "Sayt B2C",
    website_b2b: "B2B",
    tourvisor: "Tourvisor",
    telegram: "Telegram",
    instagram: "Instagram",
    phone: "Qo'ng'iroq",
    walk_in: "Ofis",
  },
  payments: {
    ipak_yoli: "Ipak Yo'li Bank",
    cash: "Naqd pul",
    card: "Terminal (UZCARD/HUMO)",
    transfer: "Pul o'tkazma",
    mixed: "Aralash",
  },
  pipeline: {
    title: "Sotuvlar va bronlar voronkasi",
    subtitle: "Sayt, Tourvisor, Telegram va Farg'ona ofisi arizalari.",
    syncTourvisor: "Tourvisor sinxr.",
    syncing: "Yuklanmoqda...",
    newDeal: "Yangi bitim",
    activeDeals: "Faol bitimlar",
    salesTotal: "Sotuv summasi",
    paidDebt: "To'langan / Qarz",
    margin: "Sof foyda (marja)",
    officeLabel: "Ofis",
    officeName: "Farg'ona",
    searchPlaceholder: "Ism, telefon, mehmonxona, shartnoma №...",
    allSources: "Barcha manbalar",
    kanban: "Kanban",
    list: "Ro'yxat",
    emptyColumn: "Bo'sh",
    unassigned: "Biriktirilmagan",
    priceUnset: "Narx kiritilmagan",
    debtPrefix: "Qarz",
    passportShortWarn: "Pasport < 6 oy",
    tabFinance: "Bitim va moliya",
    tabTravelers: "Turistlar va pasportlar",
    tabNotes: "Eslatmalar va uchish",
    stageLabel: "Voronka bosqichi",
    assigneeLabel: "Mas'ul menejer",
    financeTitle: "Bitim moliyasi",
    copyPayment: "/payment (Ipak Yo'li) nusxalash",
    salePrice: "Mijozga narx",
    costPrice: "Tannarx (TO)",
    paidAmount: "To'langan (avans)",
    paymentMethod: "To'lov usuli",
    remainingDebt: "Qolgan qarz:",
    profitMargin: "Marja:",
    departureDate: "Uchish sanasi",
    followUpDate: "Eslatma sanasi",
    contractNumber: "Shartnoma №",
    saveChanges: "O'zgarishlarni saqlash",
    saving: "Saqlanmoqda...",
    addTravelerTitle: "Turist / pasport qo'shish",
    addTravelerBtn: "Turist qo'shish",
    noTravelers: "Turistlar pasport ma'lumotlari hali kiritilmagan.",
    clientComment: "Mijoz izohi:",
    notePlaceholder: "Qo'ng'iroq natijasi, xona broni, bilet raqami...",
    addNoteBtn: "Eslatma qo'shish",
    newDealTitle: "Yangi bitim (qo'lda kiritish)",
    clientName: "Mijoz ismi *",
    phone: "Telefon *",
    source: "Manba",
    destinationLabel: "Yo'nalish / Tur",
    touristsCount: "Turistlar soni",
    advanceLabel: "Avans (USD)",
    commentLabel: "Izoh",
    cancel: "Bekor qilish",
    createDealBtn: "Bitim yaratish",
    colCodeSource: "Kod / Manba",
    colClient: "Mijoz",
    colTour: "Tur / Yo'nalish",
    colStage: "Bosqich",
    colFinance: "Sotuv / To'lov",
    colManager: "Menejer",
  },
  customers: {
    title: "CRM mijozlar bazasi",
    subtitle: "Arizalar asosida avtomatik shakllanadi va huquqlar bilan himoyalangan.",
    exportCsv: "CSV eksport",
    searchPlaceholder: "Ism, telefon yoki email bo'yicha qidirish...",
    colClient: "Mijoz",
    colPhone: "Telefon",
    colEmail: "Email",
    colDeals: "Bitimlar",
    colFirstContact: "Birinchi murojaat",
    empty: "Mijozlar topilmadi.",
  },
  departures: {
    title: "Uchishlar va vazifalar nazorati",
    subtitle: "Yaqinlashayotgan safarlar, pasport nazorati va menejer eslatmalari.",
    backToPipeline: "← Voronkaga qaytish",
    upcomingTitle: "Yaqinlashayotgan uchishlar",
    touristsLabel: "Turistlar",
    passportsLabel: "pasport",
    emptyUpcoming: "Uchish sanasi kiritilgan bitimlar yo'q.",
    tasksTitle: "Vazifalar va qo'ng'iroqlar",
    emptyTasks: "Faol eslatmalar yo'q. Bitim kartasida eslatma sanasini tanlang.",
  },
  integrations: {
    title: "CRM integratsiyalar: Tourvisor va To'lov",
    subtitle: "Tourvisor PRO dan arizalarni avtomatik yuklash va Ipak Yo'li Bank havolasi.",
    tvTitle: "Tourvisor CRM Export API",
    tvHint: "Tourvisor kabinetida «Выключено» ni tanlang va API kalitni kiriting — WebHook avtomatik ulanadi",
    syncNow: "Arizalarni hozir yuklash",
    loading: "Yuklanmoqda...",
    apiKeyStatus: "Tourvisor API kaliti",
    notSet: "Kiritilmagan",
    lastSync: "Oxirgi sinxronizatsiya",
    neverSynced: "Hali ishga tushirilmagan",
    statusLabel: "Holat",
    ready: "Ulanishga tayyor",
    newApiKey: "Yangi Tourvisor API kaliti (o'zgartirmaslik uchun bo'sh qoldiring)",
    webhookSecret: "WebHook maxfiy tokeni (Tourvisor dan darhol qabul qilish uchun)",
    copy: "Nusxalash",
    saveBtn: "Tourvisor sozlamalarini saqlash",
    saving: "Saqlanmoqda...",
    paymentTitle: "To'lov havolasi (/payment → Ipak Yo'li Bank)",
    publicShortLink: "Qisqa havola:",
    destinationLabel: "Manzil:",
    copyPayment: "/payment nusxalash",
  },
};

export function getCrmDictionary(locale: CrmLocale): CrmDictionary {
  return locale === "uz" ? UZ_DICT : RU_DICT;
}
