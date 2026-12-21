import type { Metadata } from "next";
import { Briefcase, Building2, CheckCircle2, Globe, Users } from "lucide-react";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { CorporateRequestForm } from "@/components/public/CorporateRequestForm";
import { Badge } from "@/components/ui/primitives";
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
    title: dict.pages.corporateTitle,
    description: dict.pages.corporateSub,
    alternates: buildLocalizedAlternates(locale, "/corporate"),
  };
}

export default async function CorporatePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: rawLocale } = await params;
  const locale = rawLocale as Locale;
  const dict = getDictionary(locale);

  const offerings = [
    {
      icon: Briefcase,
      title:
        locale === "uz"
          ? "Xizmat safarlari"
          : locale === "en"
            ? "Executive Business Travel"
            : "Деловые поездки",
      desc:
        locale === "uz"
          ? "Aviachiptalar, transferlar, viza yordami va biznes-klass mehmonxonalar."
          : locale === "en"
            ? "Flight ticketing, VIP airport fast-track, chauffeur transfers, and 5* business hotels."
            : "Авиабилеты, бизнес-залы, трансферы и проверенные деловые отели с гибкой отменой.",
    },
    {
      icon: Users,
      title:
        locale === "uz"
          ? "Guruh va insentiv turlar"
          : locale === "en"
            ? "Group & Incentive Retreats"
            : "Групповые и инсентив-туры",
      desc:
        locale === "uz"
          ? "Jamoaviy motivatsion safarlar va timbilding dasturlari."
          : locale === "en"
            ? "Team retreats, leadership offsites, and curated cultural or coastal programs."
            : "Мотивационные выезды для команд и топ-менеджмента в Турции, ОАЭ, Европе и Узбекистане.",
    },
    {
      icon: Globe,
      title:
        locale === "uz"
          ? "Xalqaro delegatsiyalar"
          : locale === "en"
            ? "Delegations & MICE"
            : "Конференции и делегации",
      desc:
        locale === "uz"
          ? "Konferens-zallar, tarjimonlar va to'liq logistika."
          : locale === "en"
            ? "Conference halls, gala dinners, translation services, and end-to-end event logistics."
            : "Полная логистика форумов, приём зарубежных делегаций и закрывающие документы.",
    },
  ];

  return (
    <div className="bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-3xl space-y-4 border-b border-[#E7E1D8] pb-8">
          <Badge variant="gold">{dict.home.corporateBadge}</Badge>
          <h1 className="font-display text-3xl sm:text-5xl font-bold text-[#222222]">
            {dict.pages.corporateTitle}
          </h1>
          <p className="text-base sm:text-lg text-[#5C5852]">{dict.pages.corporateSub}</p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {offerings.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.title}
                className="rounded border border-[#E7E1D8] bg-white p-7 space-y-3"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded bg-[#F5F1EB] text-[#D94436]">
                  <Icon className="h-5 w-5" />
                </div>
                <h2 className="font-display text-xl font-bold text-[#222222]">
                  {item.title}
                </h2>
                <p className="text-sm leading-relaxed text-[#5C5852]">{item.desc}</p>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-10 rounded bg-[#1B2A3A] p-6 sm:p-10 text-white lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <Building2 className="h-8 w-8 text-[#D94436]" />
            <h2 className="font-display text-2xl sm:text-3xl font-bold">
              {dict.home.corporateTitle}
            </h2>
            <p className="text-sm text-white/80 leading-relaxed">{dict.home.corporateSub}</p>
            <ul className="space-y-2.5 pt-2">
              {dict.home.corporatePoints.map((pt) => (
                <li key={pt} className="flex items-start gap-2.5 text-sm text-white/90">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#2D7A4F]" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-7 rounded border border-white/15 bg-white/5 p-6">
            <CorporateRequestForm locale={locale} dict={dict} darkSurface />
          </div>
        </div>
      </div>
    </div>
  );
}
