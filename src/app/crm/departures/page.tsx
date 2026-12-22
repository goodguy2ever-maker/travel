import Link from "next/link";
import { AlertTriangle, CalendarClock, Plane } from "lucide-react";
import { getCrmLocale } from "@/lib/auth/session";
import { getCrmWorkspaceData, isPassportExpiringSoon } from "@/lib/data/crm-queries";
import { getCrmDictionary } from "@/lib/i18n/crm-dict";
import { formatMoney } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function CrmDeparturesPage() {
  const [{ deals, travelersByRequest }, locale] = await Promise.all([
    getCrmWorkspaceData(),
    getCrmLocale(),
  ]);
  const dict = getCrmDictionary(locale);

  const upcoming = deals
    .filter((d) => d.status !== "rejected" && (d.departure_date || d.preferred_date))
    .sort((a, b) => {
      const da = a.departure_date ?? a.preferred_date ?? "9999-12-31";
      const db = b.departure_date ?? b.preferred_date ?? "9999-12-31";
      return da.localeCompare(db);
    });

  const followUps = deals
    .filter((d) => d.status !== "rejected" && d.status !== "completed" && d.next_follow_up_at)
    .sort((a, b) =>
      (a.next_follow_up_at ?? "").localeCompare(b.next_follow_up_at ?? "")
    );

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101D2C]">
            {dict.departures.title}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#222831]/65">
            {dict.departures.subtitle}
          </p>
        </div>
        <Link
          href="/crm"
          className="text-xs font-semibold text-[#D94436] hover:underline"
        >
          {dict.departures.backToPipeline}
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-xl border border-[#101D2C]/10 bg-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Plane className="h-4 w-4 text-[#090F43]" />
            <h2 className="font-display text-lg font-bold text-[#101D2C]">
              {dict.departures.upcomingTitle} ({upcoming.length})
            </h2>
          </div>

          <div className="divide-y divide-[#101D2C]/8">
            {upcoming.map((d) => {
              const dep = d.departure_date ?? d.preferred_date;
              const travelers = travelersByRequest[d.id] ?? [];
              const passportWarn = travelers.some((t) =>
                isPassportExpiringSoon(t.passport_expires_at, dep)
              );
              const debt = Math.max(
                0,
                Number(d.sale_price ?? 0) - Number(d.paid_amount ?? 0)
              );
              return (
                <div
                  key={d.id}
                  className="py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-[#101D2C] tabular-nums">
                        {dep}
                      </span>
                      <span className="font-semibold text-[#101D2C]">
                        {d.full_name}
                      </span>
                      {passportWarn && (
                        <Badge variant="danger">
                          <AlertTriangle className="mr-1 h-3 w-3" />
                          {dict.pipeline.passportShortWarn}
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 text-[#222831]/70">
                      {d.tourvisor_payload?.hotel ??
                        d.tour_title ??
                        d.target_destination ??
                        "—"}
                    </p>
                  </div>

                  <div className="text-right tabular-nums">
                    <p className="font-semibold text-[#101D2C]">
                      {dict.departures.touristsLabel}: {d.tourists_count} (
                      {dict.departures.passportsLabel}: {travelers.length})
                    </p>
                    {debt > 0 && Number(d.sale_price ?? 0) > 0 && (
                      <p className="text-[#D94436] font-semibold">
                        {dict.pipeline.debtPrefix}:{" "}
                        {formatMoney(debt, d.currency ?? "USD", locale)}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
            {upcoming.length === 0 && (
              <p className="py-6 text-center text-xs text-[#222831]/55">
                {dict.departures.emptyUpcoming}
              </p>
            )}
          </div>
        </section>

        <section className="lg:col-span-5 rounded-xl border border-[#101D2C]/10 bg-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-4 w-4 text-[#D94436]" />
            <h2 className="font-display text-lg font-bold text-[#101D2C]">
              {dict.departures.tasksTitle} ({followUps.length})
            </h2>
          </div>

          <div className="divide-y divide-[#101D2C]/8">
            {followUps.map((d) => (
              <div key={d.id} className="py-3 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-[#101D2C]">{d.full_name}</span>
                  <span className="font-mono font-semibold tabular-nums text-[#D94436]">
                    {d.next_follow_up_at?.slice(0, 10)}
                  </span>
                </div>
                <p className="text-[#222831]/70 tabular-nums">
                  {d.phone} • {d.assigned_to_name ?? dict.pipeline.unassigned}
                </p>
              </div>
            ))}
            {followUps.length === 0 && (
              <p className="py-6 text-center text-xs text-[#222831]/55">
                {dict.departures.emptyTasks}
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
