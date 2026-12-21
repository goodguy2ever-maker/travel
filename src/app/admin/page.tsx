import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Compass, FileText, Globe2, Inbox, MapPin, Package } from "lucide-react";
import { getAdminDashboardData } from "@/lib/data/admin-queries";
import { pickTranslation } from "@/lib/i18n/config";
import { getDictionary } from "@/lib/i18n/dictionaries";
import { formatMoney } from "@/lib/utils";
import { Badge } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const data = await getAdminDashboardData();
  const dict = getDictionary("ru");

  const statCards = [
    { label: "Всего турпакетов", value: data.stats.totalTours, icon: Package },
    { label: "Опубликованные", value: data.stats.publishedTours, icon: CheckCircle2 },
    { label: "Черновики", value: data.stats.draftTours, icon: FileText },
    { label: "Всего заявок", value: data.stats.totalRequests, icon: Inbox },
    { label: "Новые заявки", value: data.stats.newRequests, icon: Clock },
    { label: "В обработке", value: data.stats.inProgressRequests, icon: ArrowRight },
    { label: "Завершённые", value: data.stats.completedRequests, icon: CheckCircle2 },
  ];

  // Build 7-day request counts chart
  const today = new Date();
  const days = Array.from({ length: 7 }).map((_, idx) => {
    const d = new Date(today);
    d.setDate(today.getDate() - (6 - idx));
    const iso = d.toISOString().slice(0, 10);
    const count = data.allRequestsForChart.filter((r) =>
      r.created_at.slice(0, 10) === iso
    ).length;
    return {
      label: iso.slice(5),
      count,
    };
  });
  const maxCount = Math.max(1, ...days.map((d) => d.count));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
          Панель управления
        </h1>
        <p className="mt-1 text-sm text-[#222831]/70">
          Оперативная сводка по турпакетам, направлениям и заявкам клиентов.
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-[#101D2C]/10 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center justify-between text-[#222831]/60">
                <span className="text-xs font-medium">{card.label}</span>
                <Icon className="h-4 w-4 text-[#C6A66B]" />
              </div>
              <p className="mt-2 font-display text-3xl font-bold text-[#101D2C]">
                {card.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* Chart + Popular Destinations */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#101D2C]/10 bg-white p-6 shadow-sm space-y-5">
          <h2 className="font-display text-xl font-semibold text-[#101D2C]">
            Поступление заявок (7 дней)
          </h2>
          <div className="flex h-44 items-end gap-3 pt-4">
            {days.map((d) => {
              const heightPct = Math.max(10, Math.round((d.count / maxCount) * 100));
              return (
                <div key={d.label} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <span className="text-xs font-semibold text-[#101D2C]">{d.count}</span>
                  <div
                    className="w-full max-w-[44px] rounded-t-lg bg-[#101D2C] transition-all hover:bg-[#C6A66B]"
                    style={{ height: `${heightPct}%` }}
                  />
                  <span className="text-[11px] text-[#222831]/60">{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#101D2C]/10 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#101D2C]">
              Популярные направления
            </h2>
            <Globe2 className="h-4 w-4 text-[#C6A66B]" />
          </div>
          <div className="divide-y divide-[#101D2C]/8">
            {data.popularDestinations.map((dest) => {
              const tr = pickTranslation(dest.destination_translations, "ru");
              return (
                <div key={dest.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="text-sm font-semibold text-[#101D2C]">{tr?.name ?? dest.slug}</p>
                    <p className="text-xs text-[#222831]/60">{dest.country_code}</p>
                  </div>
                  <Badge variant="gold">Popular</Badge>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Requests & Recent Tours */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-[#101D2C]/10 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#101D2C]">
              Последние заявки
            </h2>
            <Link
              href="/admin/requests"
              className="text-xs font-semibold text-[#9c7d44] hover:underline"
            >
              Все заявки →
            </Link>
          </div>
          <div className="divide-y divide-[#101D2C]/8">
            {data.recentRequests.map((req) => (
              <div key={req.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="text-sm font-semibold text-[#101D2C]">
                    {req.reference_code} • {req.full_name}
                  </p>
                  <p className="text-xs text-[#222831]/65">
                    {req.phone} {req.company_name ? `• ${req.company_name}` : ""}
                  </p>
                </div>
                <Badge variant={req.status === "new" ? "warning" : "navy"}>
                  {dict.statuses[req.status]}
                </Badge>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 rounded-2xl border border-[#101D2C]/10 bg-white p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold text-[#101D2C]">
              Последние туры
            </h2>
            <Link
              href="/admin/tours"
              className="text-xs font-semibold text-[#9c7d44] hover:underline"
            >
              Все туры →
            </Link>
          </div>
          <div className="divide-y divide-[#101D2C]/8">
            {data.recentTours.map((tour) => {
              const tr = pickTranslation(tour.tour_translations, "ru");
              return (
                <div key={tour.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#101D2C]">
                      {tr?.title ?? tour.slug}
                    </p>
                    <p className="text-xs text-[#222831]/60 flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-[#C6A66B]" />
                      {tour.base_price <= 0
                        ? "По запросу"
                        : formatMoney(tour.base_price, tour.currency, "ru")}
                    </p>
                  </div>
                  <Badge
                    variant={
                      tour.status === "published"
                        ? "success"
                        : tour.status === "draft"
                          ? "warning"
                          : "default"
                    }
                  >
                    {tour.status}
                  </Badge>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Visitor Geography & Traffic Analytics */}
      <section className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#101D2C]">
              География посетителей сайта (30 дней)
            </h2>
            <p className="text-xs text-[#222831]/65">
              Страны, регионы/города, языки и устройства без сбора персональных данных.
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs tabular-nums">
            <span className="rounded-full bg-[#F8F7F3] px-3 py-1 font-semibold text-[#101D2C] border border-[#101D2C]/10">
              Визитов: {data.geoAnalytics.totalVisits30d}
            </span>
            <span className="rounded-full bg-[#F8F7F3] px-3 py-1 text-[#222831]/75 border border-[#101D2C]/10">
              ПК: {data.geoAnalytics.byDevice.desktop} • Моб: {data.geoAnalytics.byDevice.mobile}
            </span>
          </div>
        </div>

        {data.geoAnalytics.migrationPending ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
            Для активации гео-аналитики выполните миграцию{" "}
            <code className="font-mono font-semibold">
              supabase/migrations/202612210001_crm_and_visitor_analytics.sql
            </code>{" "}
            в Supabase SQL Editor.
          </div>
        ) : data.geoAnalytics.totalVisits30d === 0 ? (
          <div className="rounded-xl border border-dashed border-[#101D2C]/15 bg-[#F8F7F3]/50 p-6 text-center text-xs text-[#222831]/65 flex flex-col items-center gap-2">
            <Compass className="h-5 w-5 text-[#C6A66B]" />
            <span>Пока нет зафиксированных визитов. Данные появятся автоматически при посещении публичных страниц сайта.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-5 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#222831]/60">
                Топ стран
              </h3>
              <div className="space-y-2.5">
                {data.geoAnalytics.topCountries.map((c) => {
                  const pct = Math.max(
                    6,
                    Math.round((c.count / data.geoAnalytics.totalVisits30d) * 100)
                  );
                  return (
                    <div key={c.code} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#101D2C]">
                          {c.name}{" "}
                          <span className="font-mono text-[#222831]/55">({c.code})</span>
                        </span>
                        <span className="font-semibold tabular-nums text-[#2D7A4F]">
                          {c.count}
                        </span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#F8F7F3]">
                        <div
                          className="h-1.5 rounded-full bg-[#101D2C]"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-4 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#222831]/60">
                Регионы и города
              </h3>
              <div className="divide-y divide-[#101D2C]/8">
                {data.geoAnalytics.topRegions.map((r) => (
                  <div
                    key={`${r.countryCode}-${r.label}`}
                    className="flex items-center justify-between py-2 text-xs"
                  >
                    <span className="text-[#101D2C] font-medium truncate pr-2">
                      {r.label}{" "}
                      <span className="text-[#222831]/50">• {r.countryCode}</span>
                    </span>
                    <span className="font-semibold tabular-nums text-[#101D2C]">{r.count}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#222831]/60">
                Языки (RU / UZ / EN)
              </h3>
              <div className="space-y-2">
                {data.geoAnalytics.byLocale.map((loc) => (
                  <div
                    key={loc.locale}
                    className="flex items-center justify-between rounded-xl border border-[#101D2C]/10 bg-[#F8F7F3] px-3.5 py-2.5 text-xs"
                  >
                    <span className="font-bold text-[#101D2C]">{loc.locale}</span>
                    <span className="font-semibold tabular-nums text-[#9c7d44]">{loc.count}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
