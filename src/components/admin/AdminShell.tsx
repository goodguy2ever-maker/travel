"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  ExternalLink,
  FileText,
  FolderTree,
  Globe2,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  MessageSquareQuote,
  Shield,
  Users,
  X,
} from "lucide-react";
import { logoutAdminAction } from "@/lib/actions/admin";
import { canAccessCrm, canAccessSection, type StaffSession } from "@/lib/auth/rbac";
import { Badge } from "@/components/ui/primitives";

export function AdminShell({
  staff,
  children,
}: {
  staff: StaffSession;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navLinks = [
    {
      href: "/admin",
      label: "Dashboard",
      icon: LayoutDashboard,
      section: "dashboard" as const,
    },
    {
      href: "/admin/tours",
      label: "Турпакеты",
      icon: MapPin,
      section: "tours" as const,
    },
    {
      href: "/admin/destinations",
      label: "Направления",
      icon: Globe2,
      section: "destinations" as const,
    },
    {
      href: "/admin/categories",
      label: "Категории",
      icon: FolderTree,
      section: "categories" as const,
    },
    {
      href: "/admin/requests",
      label: "Заявки",
      icon: Inbox,
      section: "requests" as const,
    },
    {
      href: "/admin/customers",
      label: "Клиенты",
      icon: Users,
      section: "customers" as const,
    },
    {
      href: "/admin/reviews",
      label: "Отзывы",
      icon: MessageSquareQuote,
      section: "reviews" as const,
    },
    {
      href: "/admin/content",
      label: "Контент CMS",
      icon: FileText,
      section: "content" as const,
    },
    {
      href: "/admin/users",
      label: "Сотрудники",
      icon: Shield,
      section: "users" as const,
    },
  ].filter((item) => canAccessSection(staff.role, item.section));

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#101D2C] text-[#F8F7F3]">
      <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
        <Link href="/admin" className="flex items-center gap-2.5">
          <Compass className="h-5 w-5 text-[#C6A66B]" />
          <span className="font-display text-lg font-semibold">Dilrabo CMS</span>
        </Link>
        <button
          type="button"
          className="lg:hidden text-white/70"
          onClick={() => setSidebarOpen(false)}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {navLinks.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/admin"
              ? pathname === "/admin"
              : pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setSidebarOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-[#C6A66B] text-[#101D2C] font-semibold"
                  : "text-[#F8F7F3]/80 hover:bg-white/10"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
        {canAccessCrm(staff) && (
          <div className="pt-3 mt-3 border-t border-white/10">
            <Link
              href="/crm"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center justify-between rounded-xl bg-[#090F43] px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#131D63]"
            >
              <span>CRM Отдел продаж</span>
              <ExternalLink className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        )}
      </nav>

      <div className="border-t border-white/10 p-4 space-y-3">
        <div>
          <p className="text-sm font-semibold truncate">{staff.fullName}</p>
          <div className="mt-1 flex items-center gap-2">
            <Badge variant="gold" className="bg-[#C6A66B]/20 text-[#C6A66B] border-[#C6A66B]/40">
              {staff.role}
            </Badge>
            {staff.isDemoMode && (
              <span className="text-[10px] uppercase tracking-wider text-amber-300">
                Local Demo
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center justify-between gap-2 pt-1">
          <Link
            href="/ru"
            target="_blank"
            className="inline-flex items-center gap-1 text-xs text-[#F8F7F3]/70 hover:text-[#C6A66B]"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Сайт
          </Link>
          <form action={logoutAdminAction}>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-[#F8F7F3] hover:bg-white/20 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Выйти
            </button>
          </form>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F7F3]">
      {/* Desktop fixed sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:block lg:w-64">
        {sidebarContent}
      </aside>

      {/* Mobile sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="w-64 h-full">{sidebarContent}</div>
          <div
            className="flex-1 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
        </div>
      )}

      <div className="lg:pl-64 flex flex-col min-w-0 min-h-screen">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-[#101D2C]/10 bg-white px-4 sm:px-6 lg:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#101D2C]"
          >
            <Menu className="h-5 w-5" />
            Dilrabo CMS
          </button>
          <Badge variant="navy">{staff.role}</Badge>
        </header>

        {staff.isDemoMode && (
          <div className="bg-amber-50 border-b border-amber-200 px-6 py-2 text-xs text-amber-900">
            Локальный режим без подключения к облачному Supabase: изменения сохраняются в памяти процесса. Для продакшена заполните <code>.env.local</code> и выполните миграции из <code>supabase/migrations/</code>.
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
