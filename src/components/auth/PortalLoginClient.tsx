"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Briefcase, Loader2, Lock, ShieldAlert, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { loginAdminAction } from "@/lib/actions/admin";
import { Button, Input, Select } from "@/components/ui/primitives";
import type { AppRole } from "@/types/database";

const PORTAL_META = {
  cms: {
    badge: "CMS • CONTENT & SYSTEM",
    title: "Dilrabo CMS",
    subtitle: "Управление турами, контентом и администрированием",
    emailPlaceholder: "operator@dilrabo.com",
    submitLabel: "Войти в Админ-панель",
    submittingLabel: "Проверка доступа...",
    redirectingLabel: "Открываем Админ-панель...",
    successToast: "Добро пожаловать в Dilrabo CMS",
    defaultTarget: "/admin",
  },
  crm: {
    badge: "SALES CRM • FERGANA",
    title: "Dilrabo CRM",
    subtitle: "Отдел продаж / Sotuv bo‘limi",
    emailPlaceholder: "manager@dilrabo.com",
    submitLabel: "Войти в CRM / Kirish",
    submittingLabel: "Проверка... / Tekshirilmoqda...",
    redirectingLabel: "Открываем CRM / CRM ochilmoqda...",
    successToast: "Добро пожаловать в Dilrabo CRM",
    defaultTarget: "/crm",
  },
} as const;

export function PortalLoginClient({
  portal,
  supabaseConfigured,
  nextPath,
}: {
  portal: "cms" | "crm";
  supabaseConfigured: boolean;
  nextPath?: string;
}) {
  const router = useRouter();
  const meta = PORTAL_META[portal];
  const isCms = portal === "cms";

  const [loading, setLoading] = useState(false);
  const [redirecting, setRedirecting] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [demoRole, setDemoRole] = useState<AppRole>(isCms ? "admin" : "manager");
  const busy = loading || redirecting;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (busy) return;
    setLoading(true);
    try {
      const res = await loginAdminAction(
        supabaseConfigured ? { email, password, portal } : { demoRole, portal }
      );
      if (!res.ok) {
        toast.error(res.error);
        setLoading(false);
        return;
      }
      setLoading(false);
      setRedirecting(true);
      toast.success(meta.successToast);
      const allowedPrefix = isCms ? "/admin" : "/crm";
      const target =
        nextPath && nextPath.startsWith(allowedPrefix) && !nextPath.startsWith("//")
          ? nextPath
          : meta.defaultTarget;
      router.replace(target);
    } catch {
      toast.error("Ошибка соединения. Попробуйте ещё раз.");
      setLoading(false);
      setRedirecting(false);
    }
  }

  return (
    <div
      className={
        isCms
          ? "min-h-screen flex items-center justify-center bg-gradient-to-br from-[#070B1E] via-[#090F43] to-[#101D2C] p-4"
          : "min-h-screen flex items-center justify-center bg-[#FAF8F5] p-4"
      }
    >
      <div
        className={
          isCms
            ? "relative overflow-hidden w-full max-w-md rounded-2xl border border-[#C6A66B]/30 bg-[#101D2C] p-8 text-[#F8F7F3] shadow-2xl space-y-6"
            : "relative overflow-hidden w-full max-w-md rounded-2xl border border-[#E9EAEC] bg-white p-8 text-[#222831] shadow-xl space-y-6"
        }
      >
        {busy && (
          <div
            aria-hidden="true"
            className={
              isCms
                ? "absolute inset-x-0 top-0 h-1 bg-white/10 overflow-hidden"
                : "absolute inset-x-0 top-0 h-1 bg-[#090F43]/10 overflow-hidden"
            }
          >
            <div
              className={
                isCms
                  ? "h-full w-1/2 animate-pulse bg-[#C6A66B]"
                  : "h-full w-1/2 animate-pulse bg-[#090F43]"
              }
            />
          </div>
        )}
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <span
              className={
                isCms
                  ? "inline-flex items-center gap-1.5 rounded-full border border-[#C6A66B]/35 bg-[#C6A66B]/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#C6A66B]"
                  : "inline-flex items-center gap-1.5 rounded-full bg-[#090F43]/8 px-3 py-1 text-[11px] font-semibold tracking-wider text-[#090F43]"
              }
            >
              {isCms ? (
                <ShieldCheck className="h-3.5 w-3.5" />
              ) : (
                <Briefcase className="h-3.5 w-3.5" />
              )}
              {meta.badge}
            </span>
          </div>

          <div className="flex items-center gap-3.5 pt-1">
            <div
              className={
                isCms
                  ? "rounded-xl bg-[#F8F7F3] px-2.5 py-1.5 shadow-sm"
                  : "rounded-xl border border-[#E9EAEC] bg-[#FAF8F5] px-2.5 py-1.5"
              }
            >
              <Image
                src="/images/dilrabo-logo.png"
                alt="Dilrabo Travel"
                width={247}
                height={196}
                className="h-11 w-auto object-contain"
              />
            </div>
            <div>
              <h1
                className={
                  isCms
                    ? "font-display text-xl font-semibold text-white"
                    : "font-display text-xl font-semibold text-[#090F43]"
                }
              >
                {meta.title}
              </h1>
              <p
                className={
                  isCms ? "text-xs text-white/65" : "text-xs text-[#222831]/65"
                }
              >
                {meta.subtitle}
              </p>
            </div>
          </div>
        </div>

        {!supabaseConfigured && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong>Local Preview Mode:</strong> Choose a role to test{" "}
              {isCms ? "CMS" : "CRM"} locally.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {supabaseConfigured ? (
            <>
              <div>
                <label
                  className={
                    isCms
                      ? "mb-1.5 block text-xs font-medium text-white/80"
                      : "mb-1.5 block text-xs font-medium text-[#101D2C]"
                  }
                >
                  Email
                </label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={meta.emailPlaceholder}
                  className={
                    isCms
                      ? "border-white/15 bg-[#090F43]/55 text-white placeholder:text-white/35"
                      : undefined
                  }
                />
              </div>
              <div>
                <label
                  className={
                    isCms
                      ? "mb-1.5 block text-xs font-medium text-white/80"
                      : "mb-1.5 block text-xs font-medium text-[#101D2C]"
                  }
                >
                  {isCms ? "Пароль" : "Пароль / Parol"}
                </label>
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={
                    isCms
                      ? "border-white/15 bg-[#090F43]/55 text-white placeholder:text-white/35"
                      : undefined
                  }
                />
              </div>
            </>
          ) : (
            <div>
              <label
                className={
                  isCms
                    ? "mb-1.5 block text-xs font-medium text-white/80"
                    : "mb-1.5 block text-xs font-medium text-[#101D2C]"
                }
              >
                Preview Role
              </label>
              <Select
                value={demoRole}
                onChange={(e) => setDemoRole(e.target.value as AppRole)}
              >
                {isCms ? (
                  <>
                    <option value="admin">Admin — Полный доступ</option>
                    <option value="content_manager">Content Manager — Контент и туры</option>
                  </>
                ) : (
                  <>
                    <option value="manager">Manager — Отдел продаж (CRM)</option>
                    <option value="admin">Admin — Директор (CRM)</option>
                  </>
                )}
              </Select>
            </div>
          )}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className={
              isCms
                ? "w-full bg-[#C6A66B] text-[#101D2C] hover:bg-[#d5b87e] font-semibold"
                : "w-full bg-[#090F43] text-white hover:bg-[#131D63] font-semibold"
            }
            disabled={busy}
          >
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Lock className="h-4 w-4" />
            )}
            {redirecting
              ? meta.redirectingLabel
              : loading
                ? meta.submittingLabel
                : meta.submitLabel}
          </Button>
        </form>
      </div>
    </div>
  );
}
