"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Copy, CreditCard, KeyRound, PlugZap, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import {
  saveTourvisorSettingsAction,
  triggerTourvisorSyncAction,
} from "@/lib/actions/crm";
import { BRANCH_LABELS, type StaffSession } from "@/lib/auth/rbac";
import { Button, Input, Select } from "@/components/ui/primitives";
import type { BranchCode } from "@/types/database";

export function CrmIntegrationsClient({
  staff,
  maskedApiKey,
  maskedWebhookSecret,
  defaultBranchCode,
  lastSyncAt,
  lastSyncCount,
  lastSyncError,
  siteUrl,
  paymentUrl,
  migrationPending,
}: {
  staff: StaffSession;
  maskedApiKey: string;
  maskedWebhookSecret: string;
  defaultBranchCode: BranchCode;
  lastSyncAt?: string;
  lastSyncCount?: number;
  lastSyncError?: string | null;
  siteUrl: string;
  paymentUrl: string;
  migrationPending: boolean;
}) {
  const router = useRouter();
  const isDirector = staff.role === "admin" || staff.crmRole === "director";

  const [apiKey, setApiKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [branchCode, setBranchCode] = useState<BranchCode>(defaultBranchCode);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveTourvisorSettingsAction({
        tourvisor_crm_api_key: apiKey || undefined,
        webhook_secret: webhookSecret || undefined,
        default_branch_code: branchCode,
      });
      if (!res.ok) return toast.error(res.error);
      toast.success("Настройки Tourvisor CRM сохранены");
      setApiKey("");
      setWebhookSecret("");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleSync() {
    setSyncing(true);
    try {
      const res = await triggerTourvisorSyncAction();
      if (!res.ok) return toast.error(res.error);
      toast.success(`Синхронизация завершена: +${res.imported} новых, пропущено ${res.skipped}`);
      router.refresh();
    } finally {
      setSyncing(false);
    }
  }

  const webhookSample = `${siteUrl}/api/crm/tourvisor/webhook?token=ВАШ_WEBHOOK_СЕКРЕТ`;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101D2C]">
          Интеграции CRM: Tourvisor и Оплаты
        </h1>
        <p className="mt-0.5 text-xs sm:text-sm text-[#222831]/65">
          Автоматический импорт заявок из Tourvisor PRO в единую воронку CRM и управление платёжной ссылкой.
        </p>
      </div>

      {migrationPending && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          Выполните миграцию{" "}
          <code className="font-mono font-semibold">
            supabase/migrations/202612210001_crm_and_visitor_analytics.sql
          </code>{" "}
          в Supabase SQL Editor для сохранения API-ключа в базе.
        </div>
      )}

      {/* Tourvisor Card */}
      <section className="rounded-xl border border-[#101D2C]/10 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101D2C]/8 pb-4">
          <div className="flex items-center gap-2.5">
            <PlugZap className="h-5 w-5 text-[#D94436]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#101D2C]">
                Tourvisor CRM Export API
              </h2>
              <p className="text-xs text-[#222831]/60">
                Источник: ЛК Tourvisor → Настройка системы → Интеграции → Сторонняя CRM
              </p>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleSync}
            disabled={syncing || !maskedApiKey}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`} />
            {syncing ? "Загрузка..." : "Загрузить заявки сейчас"}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg bg-[#FAF8F5] p-3 border border-[#101D2C]/8">
            <p className="text-[#222831]/60">API-ключ Tourvisor</p>
            <p className="mt-1 font-mono font-semibold text-[#101D2C]">
              {maskedApiKey || "Не задан"}
            </p>
          </div>
          <div className="rounded-lg bg-[#FAF8F5] p-3 border border-[#101D2C]/8">
            <p className="text-[#222831]/60">Последняя синхронизация</p>
            <p className="mt-1 font-semibold tabular-nums text-[#101D2C]">
              {lastSyncAt ? lastSyncAt.slice(0, 16).replace("T", " ") : "Ещё не запускалась"}
            </p>
          </div>
          <div className="rounded-lg bg-[#FAF8F5] p-3 border border-[#101D2C]/8">
            <p className="text-[#222831]/60">Статус</p>
            <p className="mt-1 font-semibold text-[#2D7A4F]">
              {lastSyncError
                ? `Ошибка: ${lastSyncError}`
                : typeof lastSyncCount === "number"
                  ? `Успешно (+${lastSyncCount})`
                  : "Готово к подключению"}
            </p>
          </div>
        </div>

        {isDirector && (
          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#222831]/75">
                  <KeyRound className="inline h-3.5 w-3.5 mr-1 text-[#9c7d44]" />
                  Новый API ключ Tourvisor (оставьте пустым, чтобы не менять)
                </label>
                <Input
                  type="password"
                  placeholder={maskedApiKey || "Вставьте ключ из Tourvisor PRO"}
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#222831]/75">
                  Филиал по умолчанию для заявок Tourvisor
                </label>
                <Select
                  value={branchCode}
                  onChange={(e) => setBranchCode(e.target.value as BranchCode)}
                >
                  {Object.entries(BRANCH_LABELS)
                    .filter(([code]) => code !== "all")
                    .map(([code, lbl]) => (
                      <option key={code} value={code}>
                        {lbl}
                      </option>
                    ))}
                </Select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-[#222831]/75">
                Секретный токен WebHook (для мгновенного приёма заявок из Tourvisor)
              </label>
              <Input
                type="password"
                placeholder={maskedWebhookSecret || "Придумайте надёжный секретный ключ"}
                value={webhookSecret}
                onChange={(e) => setWebhookSecret(e.target.value)}
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FAF8F5] px-3 py-2 text-xs text-[#222831]/75 border border-[#101D2C]/8">
                <code className="truncate font-mono">{webhookSample}</code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(webhookSample);
                    toast.success("URL шаблона WebHook скопирован");
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#101D2C] hover:text-[#D94436] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Копировать
                </button>
              </div>
            </div>

            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? "Сохранение..." : "Сохранить настройки Tourvisor"}
            </Button>
          </form>
        )}
      </section>

      {/* Payment Gateway Card */}
      <section className="rounded-xl border border-[#101D2C]/10 bg-white p-6 space-y-3">
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-[#2D7A4F]" />
          <h2 className="font-display text-lg font-bold text-[#101D2C]">
            Платёжная ссылка (/payment → Ipak Yo&apos;li Bank)
          </h2>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#FAF8F5] p-3.5 text-xs border border-[#101D2C]/8">
          <div className="space-y-1">
            <p className="font-semibold text-[#101D2C] flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#2D7A4F]" />
              Публичная короткая ссылка: <code className="font-mono">{siteUrl}/payment</code>
            </p>
            <p className="text-[#222831]/65 break-all">Назначение: {paymentUrl}</p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(`${siteUrl}/payment`);
              toast.success("Платёжная ссылка скопирована");
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#101D2C]/15 bg-white px-3 py-1.5 font-semibold text-[#101D2C] hover:border-[#2D7A4F] cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5" />
            Копировать /payment
          </button>
        </div>
      </section>
    </div>
  );
}
