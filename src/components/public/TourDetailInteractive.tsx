"use client";

import { useState } from "react";
import { CheckCircle2, Clock } from "lucide-react";
import { formatMoney } from "@/lib/utils";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale, TourDepartureRecord } from "@/types/database";
import { TourRequestForm } from "./TourRequestForm";

interface TourDetailBookingSectionProps {
  tourId: string;
  tourTitle: string;
  currency: string;
  singleSupplement: number | null | undefined;
  departures: TourDepartureRecord[];
  locale: Locale;
  dict: Dictionary;
  phone: string;
  workHours: string;
}

export function TourDeparturesTable({
  departures,
  currency,
  singleSupplement,
  locale,
  onSelectDeparture,
}: {
  departures: TourDepartureRecord[];
  currency: string;
  singleSupplement: number | null | undefined;
  locale: Locale;
  onSelectDeparture: (date: string) => void;
}) {
  const [onlyGuaranteed, setOnlyGuaranteed] = useState(false);
  const filtered = onlyGuaranteed
    ? departures.filter((d) => d.status === "guaranteed")
    : departures;

  const labels =
    locale === "uz"
      ? {
          title: "Sanalar va narxlar",
          onlyGuar: "Faqat kafolatlangan sanalar",
          colDate: "SANALAR",
          colGuide: "GID",
          colPrice: "NARX",
          colSingle: "1 KISHILIK",
          colStatus: "HOLAT",
          guaranteed: "Kafolatlangan",
          limited: "Joy kam qoldi",
          available: "Mavjud",
          cta: "SO'ROV",
        }
      : locale === "en"
        ? {
            title: "Dates & Prices",
            onlyGuar: "Show guaranteed departures only",
            colDate: "DATES",
            colGuide: "GUIDE",
            colPrice: "PRICE",
            colSingle: "SINGLE SUPP.",
            colStatus: "STATUS",
            guaranteed: "Guaranteed",
            limited: "Limited seats",
            available: "Available",
            cta: "INQUIRE",
          }
        : {
            title: "Даты и цены",
            onlyGuar: "Только гарантированные выезды",
            colDate: "ДАТЫ",
            colGuide: "ГИД",
            colPrice: "ЦЕНА",
            colSingle: "1-МЕСТ.",
            colStatus: "СТАТУС",
            guaranteed: "Гарантирован",
            limited: "Мало мест",
            available: "Доступен",
            cta: "ЗАПРОС",
          };

  return (
    <section id="dates" className="scroll-mt-32 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-2xl font-bold text-[#D94436]">{labels.title}</h2>
        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#444444] cursor-pointer">
          <input
            type="checkbox"
            checked={onlyGuaranteed}
            onChange={(e) => setOnlyGuaranteed(e.target.checked)}
            className="h-4 w-4 accent-[#090F43]"
          />
          {labels.onlyGuar}
        </label>
      </div>

      <div className="overflow-x-auto rounded border border-[#D4CEC3] bg-white">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead className="bg-[#7E756A] text-white text-[11px] uppercase tracking-wider">
            <tr>
              <th className="px-4 py-3">{labels.colDate}</th>
              <th className="px-4 py-3">{labels.colGuide}</th>
              <th className="px-4 py-3">{labels.colPrice}</th>
              <th className="px-4 py-3">{labels.colSingle}</th>
              <th className="px-4 py-3">{labels.colStatus}</th>
              <th className="px-4 py-3 text-right" />
            </tr>
          </thead>
          <tbody>
            {filtered.map((dep, idx) => (
              <tr
                key={dep.id}
                className={idx % 2 === 1 ? "bg-[#F5F1EB]" : "bg-white"}
              >
                <td className="px-4 py-3.5 font-semibold text-[#222222] whitespace-nowrap">
                  {dep.start_date} — {dep.end_date}
                </td>
                <td className="px-4 py-3.5 text-[#555555]">
                  {dep.guide_name ?? "Dilrabo Guide"}
                </td>
                <td className="px-4 py-3.5 font-bold text-[#222222]">
                  {dep.price > 0
                    ? formatMoney(dep.price, currency, locale)
                    : locale === "uz"
                      ? "So'rov bo'yicha"
                      : locale === "en"
                        ? "On request"
                        : "По запросу"}
                </td>
                <td className="px-4 py-3.5 text-[#555555]">
                  {singleSupplement
                    ? `+${formatMoney(singleSupplement, currency, locale)}`
                    : "—"}
                </td>
                <td className="px-4 py-3.5">
                  {dep.status === "guaranteed" ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#090F43]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {labels.guaranteed}
                    </span>
                  ) : dep.status === "limited" ? (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#D94436]">
                      <Clock className="h-3.5 w-3.5" />
                      {labels.limited} ({dep.seats_left})
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#090F43]">
                      <span className="h-2 w-2 rounded-full bg-[#090F43]" />
                      {labels.available}
                    </span>
                  )}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <button
                    type="button"
                    onClick={() => onSelectDeparture(dep.start_date)}
                    className="inline-flex h-8 items-center rounded bg-[#090F43] px-3 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-[#131D63] cursor-pointer"
                  >
                    {labels.cta}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function TourDetailInteractive({
  tourId,
  tourTitle,
  currency,
  singleSupplement,
  departures,
  locale,
  dict,
  phone,
  workHours,
  leftContent,
  priceBlock,
}: TourDetailBookingSectionProps & {
  leftContent: React.ReactNode;
  priceBlock: React.ReactNode;
}) {
  const [selectedDate, setSelectedDate] = useState<string>(
    departures[0]?.start_date ?? ""
  );

  function handleSelectDate(date: string) {
    setSelectedDate(date);
    const el = document.getElementById("inquiry-sidebar");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
      <div className="lg:col-span-8 space-y-10">
        {leftContent}
        {departures.length > 0 && (
          <TourDeparturesTable
            departures={departures}
            currency={currency}
            singleSupplement={singleSupplement}
            locale={locale}
            onSelectDeparture={handleSelectDate}
          />
        )}
      </div>

      <aside
        id="inquiry-sidebar"
        className="lg:col-span-4 lg:sticky lg:top-24 space-y-5 scroll-mt-28"
      >
        <div className="rounded border border-[#D4CEC3] bg-white p-6 shadow-md space-y-5">
          {priceBlock}
          <div className="border-t border-[#EFEAE2] pt-4">
            <h2 className="font-display text-xl font-bold text-[#D94436]">
              {dict.tour.requestCardTitle}
            </h2>
          </div>
          <TourRequestForm
            tourId={tourId}
            tourTitle={tourTitle}
            selectedDate={selectedDate}
            onSelectedDateChange={setSelectedDate}
            locale={locale}
            dict={dict}
          />
        </div>

        {/* SKR-style Personal Travel Advisor Box */}
        <div className="rounded border border-[#E7E1D8] bg-[#F5F1EB] p-5 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#666666]">
            {locale === "uz"
              ? "Shaxsiy maslahatchi"
              : locale === "en"
                ? "Travel Advisor Hotline"
                : "Персональный консультант"}
          </p>
          <a
            href={`tel:${phone.replace(/\s+/g, "")}`}
            className="block text-xl font-extrabold text-[#090F43] hover:underline"
          >
            {phone}
          </a>
          <p className="text-xs text-[#555555]">
            {workHours} •{" "}
            {locale === "uz"
              ? "bepul · majburiyatsiz · shaxsiy"
              : locale === "en"
                ? "free · no obligation · personal"
                : "бесплатно · без предоплаты · лично"}
          </p>
        </div>
      </aside>
    </div>
  );
}
