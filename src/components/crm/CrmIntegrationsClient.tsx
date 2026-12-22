"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  KeyRound,
  PlugZap,
  RefreshCw,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import {
  saveTourvisorSettingsAction,
  triggerTourvisorSyncAction,
} from "@/lib/actions/crm";
import type { StaffSession } from "@/lib/auth/rbac";
import { getCrmDictionary, type CrmLocale } from "@/lib/i18n/crm-dict";
import { Button, Input } from "@/components/ui/primitives";

export function CrmIntegrationsClient({
  locale,
  staff,
  maskedApiKey,
  maskedWebhookSecret,
  lastSyncAt,
  lastSyncCount,
  lastSyncError,
  siteUrl,
  paymentUrl,
  migrationPending,
}: {
  locale: CrmLocale;
  staff: StaffSession;
  maskedApiKey: string;
  maskedWebhookSecret: string;
  lastSyncAt?: string;
  lastSyncCount?: number;
  lastSyncError?: string | null;
  siteUrl: string;
  paymentUrl: string;
  migrationPending: boolean;
}) {
  const router = useRouter();
  const dict = getCrmDictionary(locale);
  const isDirector = staff.role === "admin" || staff.crmRole === "director";

  const [apiKey, setApiKey] = useState("");
  const [webhookSecret, setWebhookSecret] = useState("");
  const [showApiKey, setShowApiKey] = useState(false);
  const [showWebhookSecret, setShowWebhookSecret] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);

  function generateWebhookToken() {
    const bytes = new Uint8Array(12);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
    const token = `tv_${hex}`;
    setWebhookSecret(token);
    setShowWebhookSecret(true);
    toast.success(
      locale === "uz"
        ? "Token yaratildi — saqlash va nusxalash tugmasini bosing"
        : "Токен сгенерирован — нажмите «Сохранить» и скопируйте URL"
    );
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveTourvisorSettingsAction({
        tourvisor_crm_api_key: apiKey || undefined,
        webhook_secret: webhookSecret || undefined,
        default_branch_code: "fergana",
      });
      if (!res.ok) return toast.error(res.error);
      toast.success(locale === "uz" ? "Sozlamalar saqlandi" : "Настройки Tourvisor сохранены");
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
      toast.success(`Tourvisor: +${res.imported} / skip ${res.skipped}`);
      router.refresh();
    } finally {
      setSyncing(false);
    }
  }

  const webhookSample = `${siteUrl}/api/crm/tourvisor/webhook?token=${
    webhookSecret.trim() || "SECRET_TOKEN"
  }`;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101D2C]">
          {dict.integrations.title}
        </h1>
        <p className="mt-0.5 text-xs sm:text-sm text-[#222831]/65">
          {dict.integrations.subtitle}
        </p>
      </div>

      {migrationPending && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          SQL migration pending: <code className="font-mono">202612210001_crm_and_visitor_analytics.sql</code>
        </div>
      )}

      <section className="rounded-xl border border-[#101D2C]/10 bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#101D2C]/8 pb-4">
          <div className="flex items-center gap-2.5">
            <PlugZap className="h-5 w-5 text-[#D94436]" />
            <div>
              <h2 className="font-display text-lg font-bold text-[#101D2C]">
                {dict.integrations.tvTitle}
              </h2>
              <p className="text-xs text-[#222831]/60">{dict.integrations.tvHint}</p>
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
            {syncing ? dict.integrations.loading : dict.integrations.syncNow}
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-xs">
          <div className="rounded-lg bg-[#FAF8F5] p-3 border border-[#101D2C]/8">
            <p className="text-[#222831]/60">{dict.integrations.apiKeyStatus}</p>
            <p className="mt-1 font-mono font-semibold text-[#101D2C]">
              {maskedApiKey || dict.integrations.notSet}
            </p>
          </div>
          <div className="rounded-lg bg-[#FAF8F5] p-3 border border-[#101D2C]/8">
            <p className="text-[#222831]/60">{dict.integrations.lastSync}</p>
            <p className="mt-1 font-semibold tabular-nums text-[#101D2C]">
              {lastSyncAt ? lastSyncAt.slice(0, 16).replace("T", " ") : dict.integrations.neverSynced}
            </p>
          </div>
          <div className="rounded-lg bg-[#FAF8F5] p-3 border border-[#101D2C]/8">
            <p className="text-[#222831]/60">{dict.integrations.statusLabel}</p>
            <p className="mt-1 font-semibold text-[#090F43]">
              {lastSyncError
                ? lastSyncError
                : typeof lastSyncCount === "number"
                  ? `+${lastSyncCount}`
                  : dict.integrations.ready}
            </p>
          </div>
        </div>

        {isDirector && (
          <form onSubmit={handleSave} className="space-y-4 pt-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-[#222831]/75">
                <KeyRound className="inline h-3.5 w-3.5 mr-1 text-[#9c7d44]" />
                {dict.integrations.newApiKey}
              </label>
              <div className="relative">
                <Input
                  type={showApiKey ? "text" : "password"}
                  placeholder={maskedApiKey || "API key"}
                  className="pr-10"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-[#222831]/55 hover:text-[#101D2C] cursor-pointer"
                  aria-label="Toggle API key visibility"
                >
                  {showApiKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label className="block text-xs font-medium text-[#222831]/75">
                  {dict.integrations.webhookSecret}
                </label>
                <button
                  type="button"
                  onClick={generateWebhookToken}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#090F43] hover:underline cursor-pointer"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  {locale === "uz" ? "Token yaratish" : "Сгенерировать токен"}
                </button>
              </div>
              <div className="relative">
                <Input
                  type={showWebhookSecret ? "text" : "password"}
                  placeholder={maskedWebhookSecret || "Webhook token"}
                  className="pr-10"
                  value={webhookSecret}
                  onChange={(e) => setWebhookSecret(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowWebhookSecret((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center px-3 text-[#222831]/55 hover:text-[#101D2C] cursor-pointer"
                  aria-label="Toggle webhook token visibility"
                >
                  {showWebhookSecret ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#FAF8F5] px-3 py-2 text-xs text-[#222831]/75 border border-[#101D2C]/8">
                <code className="truncate font-mono">{webhookSample}</code>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(webhookSample);
                    toast.success("WebHook URL copied");
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#101D2C] hover:text-[#D94436] cursor-pointer"
                >
                  <Copy className="h-3.5 w-3.5" />
                  {dict.integrations.copy}
                </button>
              </div>
            </div>

            <Button type="submit" variant="primary" disabled={saving}>
              {saving ? dict.integrations.saving : dict.integrations.saveBtn}
            </Button>
          </form>
        )}
      </section>

      <section className="rounded-xl border border-[#101D2C]/10 bg-white p-6 space-y-3">
        <div className="flex items-center gap-2">
          <CreditCard className="h-5 w-5 text-[#090F43]" />
          <h2 className="font-display text-lg font-bold text-[#101D2C]">
            {dict.integrations.paymentTitle}
          </h2>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg bg-[#FAF8F5] p-3.5 text-xs border border-[#101D2C]/8">
          <div className="space-y-1">
            <p className="font-semibold text-[#101D2C] flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#090F43]" />
              {dict.integrations.publicShortLink}{" "}
              <code className="font-mono">{siteUrl}/payment</code>
            </p>
            <p className="text-[#222831]/65 break-all">
              {dict.integrations.destinationLabel} {paymentUrl}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(`${siteUrl}/payment`);
              toast.success(`${siteUrl}/payment`);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#101D2C]/15 bg-white px-3 py-1.5 font-semibold text-[#101D2C] hover:border-[#090F43] cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5" />
            {dict.integrations.copyPayment}
          </button>
        </div>
      </section>
    </div>
  );
}
