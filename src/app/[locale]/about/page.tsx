import type { Metadata } from "next";
import { Award, CheckCircle2, Globe2, Handshake, ShieldCheck, Users } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { pickTranslation } from "@/lib/i18n/config";
import { getPageBySlug } from "@/lib/data/public-queries";
import type { Locale } from "@/types/database";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const dict = getDictionary(locale as Locale);
  return { title: dict.pages.aboutTitle, description: dict.pages.aboutSub };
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
    { value: "12+", label: locale === "uz" ? "Yillik tajriba" : locale === "en" ? "Years in travel" : "Лет на рынке" },
    { value: "14,000+", label: locale === "uz" ? "Mamnun mijozlar" : locale === "en" ? "Happy travelers" : "Довольных туристов" },
    { value: "45+", label: locale === "uz" ? "Hamkor davlatlar" : locale === "en" ? "Partner destinations" : "Стран-партнёров" },
    { value: "120+", label: locale === "uz" ? "Korporativ mijozlar" : locale === "en" ? "Corporate clients" : "Корпоративных клиентов" },
  ];

  const team = [
    { name: "Рустам Назаров", role: "Managing Director", exp: "14 years in luxury & MICE travel" },
    { name: "Камила Алимова", role: "Head of B2C & VIP Concierge", exp: "Turkey, Maldives & Europe specialist" },
    { name: "Сардор Мирзаев", role: "Corporate & Silk Road Lead", exp: "MICE, delegations & domestic heritage" },
  ];

  const partners = [
    "Uzbekistan Airways",
    "Turkish Airlines",
    "Emirates",
    "Maxx Royal Resorts",
    "Address Hotels",
    "Silk Road Samarkand",
  ];

  return (
    <div className="py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-16">
        <div className="max-w-3xl space-y-3">
          <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#101D2C]">
            {tr?.title ?? dict.pages.aboutTitle}
          </h1>
          <p className="text-base sm:text-lg text-[#222831]/75">
            {tr?.subtitle ?? dict.pages.aboutSub}
          </p>
        </div>

        {/* Stats / Achievements */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-2xl bg-[#101D2C] p-6 text-[#F8F7F3] shadow-sm"
            >
              <p className="font-display text-3xl sm:text-4xl font-bold text-[#C6A66B]">
                {s.value}
              </p>
              <p className="mt-2 text-sm text-[#F8F7F3]/80">{s.label}</p>
            </div>
          ))}
        </div>

        {/* History, Mission, Values */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-7 space-y-3">
            <Globe2 className="h-6 w-6 text-[#C6A66B]" />
            <h2 className="font-display text-xl font-semibold text-[#101D2C]">
              {dict.pages.historyTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[#222831]/80">
              {content.history ?? dict.pages.aboutSub}
            </p>
          </section>

          <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-7 space-y-3">
            <Award className="h-6 w-6 text-[#C6A66B]" />
            <h2 className="font-display text-xl font-semibold text-[#101D2C]">
              {dict.pages.missionTitle}
            </h2>
            <p className="text-sm leading-relaxed text-[#222831]/80">
              {content.mission ?? dict.home.whyUsSub}
            </p>
          </section>

          <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-7 space-y-3">
            <ShieldCheck className="h-6 w-6 text-[#C6A66B]" />
            <h2 className="font-display text-xl font-semibold text-[#101D2C]">
              {dict.pages.valuesTitle}
            </h2>
            <ul className="space-y-2">
              {(content.values ?? dict.home.corporatePoints).map((v) => (
                <li key={v} className="flex items-start gap-2 text-sm text-[#222831]/80">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A66B]" />
                  <span>{v}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Team */}
        <section className="space-y-6">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-[#C6A66B]" />
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#101D2C]">
              {dict.pages.teamTitle}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {team.map((member) => (
              <div
                key={member.name}
                className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-2"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#101D2C] font-display text-lg font-semibold text-[#C6A66B]">
                  {member.name[0]}
                </div>
                <h3 className="pt-2 font-display text-lg font-semibold text-[#101D2C]">
                  {member.name}
                </h3>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#9c7d44]">
                  {member.role}
                </p>
                <p className="text-sm text-[#222831]/70">{member.exp}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Partners */}
        <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-8 space-y-5">
          <div className="flex items-center gap-2.5">
            <Handshake className="h-5 w-5 text-[#C6A66B]" />
            <h2 className="font-display text-2xl font-semibold text-[#101D2C]">
              {dict.pages.partnersTitle}
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {partners.map((partner) => (
              <div
                key={partner}
                className="flex h-16 items-center justify-center rounded-xl border border-[#101D2C]/10 bg-[#F8F7F3] px-3 text-center text-xs font-semibold text-[#101D2C]/80"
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
