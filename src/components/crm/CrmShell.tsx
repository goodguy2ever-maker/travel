"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Briefcase,
  CalendarClock,
  ExternalLink,
  Kanban,
  LogOut,
  Menu,
  PlugZap,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";
import { logoutAdminAction } from "@/lib/actions/admin";
import { setCrmLocaleAction } from "@/lib/actions/crm";
import type { StaffSession } from "@/lib/auth/rbac";
import { getCrmDictionary, type CrmLocale } from "@/lib/i18n/crm-dict";

export function CrmShell({
  staff,
  locale,
  children,
}: {
  staff: StaffSession;
  locale: CrmLocale;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [switching, startSwitch] = useTransition();
  const dict = getCrmDictionary(locale);

  const canManageIntegrations =
    staff.role === "admin" || staff.crmRole === "director";

  const navLinks = [
    { href: "/crm", label: dict.nav.pipeline, icon: Kanban },
    { href: "/crm/customers", label: dict.nav.customers, icon: Users },
    { href: "/crm/departures", label: dict.nav.departures, icon: CalendarClock },
    ...(canManageIntegrations
      ? [{ href: "/crm/integrations", label: dict.nav.integrations, icon: PlugZap }]
      : []),
  ];

  function handleLocaleChange(nextLocale: CrmLocale) {
    if (nextLocale === locale) return;
    startSwitch(async () => {
      await setCrmLocaleAction(nextLocale);
      router.refresh();
    });
  }

  const localeSwitch = (
    <div className="inline-flex rounded-lg border border-white/15 bg-white/5 p-0.5 text-xs">
      {(["ru", "uz"] as const).map((loc) => (
        <button
          key={loc}
          type="button"
          disabled={switching}
          onClick={() => handleLocaleChange(loc)}
          className={`rounded-md px-2 py-1 font-semibold uppercase cursor-pointer transition-colors ${
            locale === loc
              ? "bg-white text-[#101D2C]"
              : "text-white/75 hover:text-white"
          }`}
        >
          {loc}
        </button>
      ))}
    </div>
  );

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#101D2C] text-[#F8F7F3]">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href="/crm" className="flex items-center gap-2.5">
          <Briefcase className="h-5 w-5 text-[#C6A66B]" />
          <span className="font-display text-lg font-bold tracking-tight">
            Dilrabo CRM
          </span>
        </Link>
        <div className="flex items-center gap-2">
          {localeSwitch}
          <button
            type="button"
            className="lg:hidden text-white/70"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close CRM navigation"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        {navLinks.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/crm" ? pathname === "/crm" : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-white text-[#101D2C] font-semibold shadow-sm"
                  : "text-white/80 hover:bg-white/10"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        {staff.role === "admin" && (
          <div className="pt-3 mt-3 border-t border-white/10">
            <Link
              href="/admin"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center justify-between rounded-xl border border-white/15 px-3.5 py-2.5 text-xs font-medium text-white/85 hover:bg-white/10"
            >
              <span>{dict.nav.cmsAdmin}</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-3">
        <div className="space-y-1">
          <p className="text-sm font-semibold truncate">{staff.fullName}</p>
          <div className="flex flex-wrap items-center gap-1.5 text-xs text-white/75">
            <span className="inline-flex items-center gap-1 rounded bg-white/10 px-2 py-0.5 font-medium">
              <ShieldCheck className="h-3 w-3 text-[#C6A66B]" />
              {staff.role}
            </span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1">
          <Link
            href="/payment"
            target="_blank"
            className="inline-flex items-center gap-1.5 text-xs text-white/75 hover:text-white"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            /payment
          </Link>
          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 text-xs text-red-300 hover:text-red-200 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              {dict.nav.logout}
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex">
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/45"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-40 flex h-14 items-center justify-between border-b border-[#101D2C]/10 bg-white px-4">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="text-[#101D2C]"
            aria-label="Open CRM menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-base font-bold text-[#101D2C]">
            Dilrabo CRM
          </span>
          <div className="inline-flex rounded border border-[#101D2C]/15 p-0.5 text-xs">
            {(["ru", "uz"] as const).map((loc) => (
              <button
                key={loc}
                type="button"
                disabled={switching}
                onClick={() => handleLocaleChange(loc)}
                className={`rounded px-1.5 py-0.5 font-semibold uppercase ${
                  locale === loc ? "bg-[#090F43] text-white" : "text-[#222831]/70"
                }`}
              >
                {loc}
              </button>
            ))}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
