import type { Metadata } from "next";
import { Award, CheckCircle2, Globe2, Handshake, ShieldCheck, Users } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pickTranslation } from "@/lib/i18n/config";
import { getPageBySlug } from "@/lib/data/public-queries";
import { buildLocalizedAlternates } from "@/lib/seo/structured-data";
import type { Locale } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale as Locale);
  return {
    title: dict.pages.aboutTitle,
    description: dict.pages.aboutSub,
    alternates: buildLocalizedAlternates(locale, "/about"),
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);
  const page = await getPageBySlug("about");
  const tr = pickTranslation(page?.page_translations, locale);
  const content = (tr?.content ?? {}) as {
    history?: string;
    mission?: string;
    values?: string[];
  };

  const stats = [
    {
      value: "2018",
      label:
        locale === "uz"
          ? "Tashkil etilgan yil (11-yanvar)"
          : locale === "en"
            ? "Founded (Jan 11, 2018)"
            : "Год основания (11 января)",
    },
    {
      value: "6",
      label:
        locale === "uz"
          ? "O'zbekiston bo'ylab ofislar"
          : locale === "en"
            ? "Offices in Uzbekistan"
            : "Офисов в Узбекистане",
    },
    {
      value: "12+",
      label:
        locale === "uz"
          ? "Litsenziyalangan gidlar (~7 yil tajriba)"
          : locale === "en"
            ? "Licensed guides (~7 yrs avg)"
            : "Лицензированных гидов (~7 лет опыта)",
    },
    {
      value: "08:00–23:00",
      label:
        locale === "uz"
          ? "Haftada 7 kun qo'llab-quvvatlash"
          : locale === "en"
            ? "7 days a week support"
            : "Поддержка 7 дней в неделю",
    },
  ];

  const team = [
    {
      name:
        locale === "uz"
          ? "Gidlar va tur-liderlar"
          : locale === "en"
            ? "Licensed Tour Guides"
            : "Лицензированные гиды",
      role:
        locale === "uz"
          ? "12 nafar sertifikatlangan mutaxassis"
          : locale === "en"
            ? "12 certified cultural guides"
            : "12 сертифицированных специалистов",
      exp:
        locale === "uz"
          ? "O'rtacha 7 yillik tajriba: Farg'ona, Samarqand, Buxoro va Xiva yo'nalishlari"
          : locale === "en"
            ? "7 years average guiding experience across Samarkand, Bukhara, Khiva, and Fergana"
            : "Средний стаж 7 лет: авторские маршруты по Самарканду, Бухаре, Хиве и Фергане",
    },
    {
      name:
        locale === "uz"
          ? "Bron qilish va maslahat bo'limi"
          : locale === "en"
            ? "Booking & Advisory Desk"
            : "Отдел бронирования и B2C/B2B",
      role:
        locale === "uz"
          ? "4 nafar tajribali menejer"
          : locale === "en"
            ? "4 dedicated travel advisors"
            : "4 персональных менеджера",
      exp:
        locale === "uz"
          ? "Har kuni 08:00 dan 23:00 gacha shaxsiy va korporativ arizalarni ko'rib chiqish"
          : locale === "en"
            ? "Daily 08:00–23:00 support for small-group, family, and corporate inquiries"
            : "Ежедневная обработка заявок 08:00–23:00, подбор перелётов и корпоративных программ",
    },
    {
      name:
        locale === "uz"
          ? "Hududiy filiallar tarmog'i"
          : locale === "en"
            ? "6 Regional Branch Network"
            : "Региональная сеть офисов",
      role:
        locale === "uz"
          ? "Farg'ona bosh ofisi + 5 filial"
          : locale === "en"
            ? "Fergana HQ + 5 Uzbekistan branches"
            : "Головной офис в Фергане + 5 филиалов",
      exp:
        locale === "uz"
          ? "Farg'ona, Toshkent, Andijon, Namangan, Qo'qon va Jizzax shaharlarida ofislar"
          : locale === "en"
            ? "Offices in Fergana, Tashkent, Andijan, Namangan, Kokand, and Jizzakh"
            : "Приём клиентов в Фергане, Ташкенте, Андижане, Намангане, Коканде и Джизаке",
    },
  ];

  const partners = [
    "Uzbekistan Airways",
    "Turkish Airlines",
    "Afrosiyob High-Speed Rail",
    "Silk Road Samarkand",
    "Margilan Yodgorlik",
    "Fergana Valley Artisans",
  ];

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="max-w-3xl space-y-3 border-b border-[#E7E1D8] pb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-[#D94436]">
            DILRABO TRAVEL • SILK ROAD TOUR OPERATOR
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#222222]">
            {tr?.title ?? dict.pages.aboutTitle}
          </h1>
          <p className="text-base sm:text-lg text-[#5C5852]">
            {tr?.subtitle ?? dict.pages.aboutSub}
          </p>
        </div>

        {/* Stats / Achievements */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded border border-[#E7E1D8] bg-[#F5F1EB] p-6"
            >
              <p className="font-display text-3xl sm:text-4xl font-bold text-[#D94436]">
                {s.value}
              </p>
              <p className="mt-2 text-sm font-medium text-[#222222]">{s.label}</p>
            </div>
          ))}
        </div>

        {/* History, Mission, Values */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="rounded border border-[#E7E1D8] bg-white p-7 space-y-3">
            <Globe2 className="h-6 w-6 text-[#D94436]" />
            <h2 className="font-display text-xl font-bold text-[#222222]">
              {dict.pages.historyTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[#5C5852]">
              {content.history ?? dict.pages.aboutSub}
            </p>
          </section>

          <section className="rounded border border-[#E7E1D8] bg-white p-7 space-y-3">
            <Award className="h-6 w-6 text-[#D94436]" />
            <h2 className="font-display text-xl font-bold text-[#222222]">
              {dict.pages.missionTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[#5C5852]">
              {content.mission ?? dict.home.whyUsSub}
            </p>
          </section>

          <section className="rounded border border-[#E7E1D8] bg-white p-7 space-y-3">
            <ShieldCheck className="h-6 w-6 text-[#090F43]" />
            <h2 className="font-display text-xl font-bold text-[#222222]">
              {dict.pages.valuesTitle}
            </h2>
            <ul className="space-y-2">
              {(content.values ?? dict.home.corporatePoints).map((v) => (
                <li key={v} className="flex items-start gap-2 text-sm text-[#5C5852]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#090F43]" />
                  <span>{v}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Team */}
        <section className="space-y-6">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-[#D94436]" />
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#222222]">
              {dict.pages.teamTitle}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {team.map((member) => (
              <div
                key={member.name}
                className="rounded border border-[#E7E1D8] bg-white p-6 space-y-2"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded bg-[#F5F1EB] font-display text-lg font-bold text-[#D94436]">
                  {member.name[0]}
                </div>
                <h3 className="pt-2 font-display text-lg font-bold text-[#222222]">
                  {member.name}
                </h3>
                <p className="text-xs font-bold uppercase tracking-wider text-[#090F43]">
                  {member.role}
                </p>
                <p className="text-sm leading-relaxed text-[#5C5852]">{member.exp}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Partners */}
        <section className="rounded border border-[#E7E1D8] bg-[#F5F1EB] p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <Handshake className="h-5 w-5 text-[#D94436]" />
            <h2 className="font-display text-2xl font-bold text-[#222222]">
              {dict.pages.partnersTitle}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {partners.map((partner) => (
              <div
                key={partner}
                className="flex h-16 items-center justify-center rounded border border-[#E7E1D8] bg-white px-3 text-center text-xs font-bold text-[#222222]"
              >
                {partner}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
