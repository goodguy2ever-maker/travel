import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { BranchCode, TourvisorOrderPayload } from "@/types/database";

export interface TourvisorIntegrationConfig {
  tourvisor_crm_api_key?: string;
  webhook_secret?: string;
  webhook_registered_url?: string;
  default_branch_code?: BranchCode;
  last_order_id?: string;
  last_sync_at?: string;
  last_sync_count?: number;
  last_sync_error?: string | null;
}

interface RawTourvisorOrder {
  id?: string | number;
  date?: string;
  time?: string;
  name?: string;
  phone?: string;
  email?: string;
  comments?: string;
  price?: string | number;
  fuelcharge?: string | number;
  currency?: string;
  operator?: string;
  departure?: string;
  country?: string;
  region?: string;
  hotel?: string;
  flydate?: string;
  nights?: string | number;
  placement?: string;
  meal?: string;
  room?: string;
  tour?: string;
  operatorlink?: string;
}

function parseTourvisorDate(ddmmyyyy?: string): string | null {
  if (!ddmmyyyy) return null;
  const m = ddmmyyyy.trim().match(/^(\d{2})\.(\d{2})\.(\d{4})$/);
  if (!m) return null;
  return `${m[3]}-${m[2]}-${m[1]}`;
}

function parsePlacementTourists(placement?: string): number {
  if (!placement) return 2;
  const nums = placement.match(/\d+/g);
  if (!nums) return 2;
  const total = nums.reduce((acc, n) => acc + Number(n), 0);
  return Math.max(1, Math.min(50, total || 2));
}

export function maskSecret(secret?: string): string {
  if (!secret || secret.length < 6) return secret ? "••••••" : "";
  return `${secret.slice(0, 3)}••••••••${secret.slice(-4)}`;
}

function isMissingTableError(error: { code?: string; message?: string } | null): boolean {
  if (!error) return false;
  const code = error.code ?? "";
  const msg = (error.message ?? "").toLowerCase();
  return code === "42P01" || code === "PGRST205" || msg.includes("does not exist") || msg.includes("schema cache");
}

export async function readTourvisorIntegrationConfig(): Promise<{
  config: TourvisorIntegrationConfig;
  migrationPending: boolean;
  errorMessage?: string;
}> {
  const envKey = process.env.TOURVISOR_CRM_API_KEY?.trim();
  const envSecret = process.env.TOURVISOR_WEBHOOK_SECRET?.trim();

  if (!isSupabaseConfigured()) {
    return {
      config: {
        tourvisor_crm_api_key: envKey,
        webhook_secret: envSecret || "demo-tourvisor-webhook",
        default_branch_code: "fergana",
      },
      migrationPending: false,
    };
  }

  const adminClient = createAdminSupabaseClient();
  const fallbackClient = await createServerSupabaseClient();
  const primaryClient = adminClient ?? fallbackClient;

  if (!primaryClient) {
    return {
      config: { tourvisor_crm_api_key: envKey, webhook_secret: envSecret, default_branch_code: "fergana" },
      migrationPending: false,
    };
  }

  let { data, error } = await primaryClient
    .from("crm_integrations")
    .select("config")
    .eq("key", "tourvisor")
    .maybeSingle();

  if (error && adminClient && fallbackClient && !isMissingTableError(error)) {
    const retry = await fallbackClient
      .from("crm_integrations")
      .select("config")
      .eq("key", "tourvisor")
      .maybeSingle();
    if (!retry.error) {
      data = retry.data;
      error = null;
    }
  }

  if (error) {
    const missing = isMissingTableError(error);
    return {
      config: {
        tourvisor_crm_api_key: envKey,
        webhook_secret: envSecret,
        default_branch_code: "fergana",
      },
      migrationPending: missing,
      errorMessage: missing
        ? undefined
        : `Нет доступа к таблице crm_integrations (${error.message}). Выполните SQL-грант из 202612220001_grant_service_role.sql.`,
    };
  }

  const dbConf = (data?.config as TourvisorIntegrationConfig | undefined) ?? {};
  return {
    config: {
      default_branch_code: "fergana",
      ...dbConf,
      tourvisor_crm_api_key: dbConf.tourvisor_crm_api_key || envKey,
      webhook_secret: dbConf.webhook_secret || envSecret,
    },
    migrationPending: false,
  };
}

export async function saveTourvisorIntegrationConfig(
  patch: Partial<TourvisorIntegrationConfig>,
  actorId?: string
): Promise<{ ok: boolean; error?: string }> {
  const adminClient = createAdminSupabaseClient();
  const serverClient = await createServerSupabaseClient();
  const writeClient = adminClient ?? serverClient;
  if (!writeClient) {
    return {
      ok: false,
      error: "Требуется SUPABASE_SERVICE_ROLE_KEY в переменных окружения сервера.",
    };
  }

  const { config: current, migrationPending, errorMessage } = await readTourvisorIntegrationConfig();
  if (migrationPending) {
    return {
      ok: false,
      error: "Таблица crm_integrations не найдена. Сначала выполните SQL-миграцию 202612210001.",
    };
  }
  if (errorMessage) {
    return { ok: false, error: errorMessage };
  }

  const nextConfig: TourvisorIntegrationConfig = {
    ...current,
    ...patch,
  };

  const payload = {
    key: "tourvisor",
    config: nextConfig,
    updated_by: actorId ?? null,
  };

  let { error } = await writeClient
    .from("crm_integrations")
    .upsert(payload, { onConflict: "key" });

  if (error && adminClient && serverClient) {
    const retry = await serverClient
      .from("crm_integrations")
      .upsert(payload, { onConflict: "key" });
    error = retry.error;
  }

  if (error) return { ok: false, error: error.message };
  return { ok: true };
}

// ponytail: synchronous manual/webhook import via orders.php; move to background queue if volume exceeds 100 orders/hour
export async function syncTourvisorOrders(options?: {
  orderId?: string;
  actorId?: string;
}): Promise<{
  ok: boolean;
  imported: number;
  skipped: number;
  error?: string;
}> {
  const { config, migrationPending } = await readTourvisorIntegrationConfig();
  if (migrationPending) {
    return {
      ok: false,
      imported: 0,
      skipped: 0,
      error: "Выполните SQL-миграцию 202612210001_crm_and_visitor_analytics.sql перед синхронизацией.",
    };
  }

  const apiKey = config.tourvisor_crm_api_key?.trim();
  if (!apiKey) {
    return {
      ok: false,
      imported: 0,
      skipped: 0,
      error: "API ключ Tourvisor не настроен. Укажите его во вкладке Интеграции.",
    };
  }

  const adminClient = createAdminSupabaseClient();
  if (!adminClient) {
    return {
      ok: false,
      imported: 0,
      skipped: 0,
      error: "SUPABASE_SERVICE_ROLE_KEY отсутствует на сервере.",
    };
  }

  const url = new URL("https://tourvisor.ru/xml/orders.php");
  url.searchParams.set("authkey", apiKey);
  url.searchParams.set("format", "json");
  if (options?.orderId) {
    url.searchParams.set("id", options.orderId);
  } else if (config.last_order_id) {
    url.searchParams.set("lastid", config.last_order_id);
  }

  let parsed: { orders?: { order?: RawTourvisorOrder | RawTourvisorOrder[] } };
  try {
    const res = await fetch(url.toString(), {
      method: "GET",
      cache: "no-store",
      signal: AbortSignal.timeout(15_000),
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} от Tourvisor`);
    }
    const text = await res.text();
    parsed = JSON.parse(text) as typeof parsed;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Ошибка запроса к Tourvisor API";
    await saveTourvisorIntegrationConfig(
      { last_sync_at: new Date().toISOString(), last_sync_error: message },
      options?.actorId
    );
    return { ok: false, imported: 0, skipped: 0, error: message };
  }

  const rawOrders = parsed?.orders?.order;
  const ordersList: RawTourvisorOrder[] = !rawOrders
    ? []
    : Array.isArray(rawOrders)
      ? rawOrders
      : [rawOrders];

  let imported = 0;
  let skipped = 0;
  let maxId = config.last_order_id ?? "";

  for (const order of ordersList) {
    const tvId = order.id ? String(order.id).trim() : "";
    if (!tvId) {
      skipped += 1;
      continue;
    }
    if (!maxId || Number(tvId) > Number(maxId)) {
      maxId = tvId;
    }

    const { data: existing } = await adminClient
      .from("requests")
      .select("id")
      .eq("tourvisor_order_id", tvId)
      .maybeSingle();

    if (existing) {
      skipped += 1;
      continue;
    }

    const basePrice = Number(order.price ?? 0) || 0;
    const fuelCharge = Number(order.fuelcharge ?? 0) || 0;
    const totalSale = Math.max(0, basePrice + fuelCharge);
    const flyDateIso = parseTourvisorDate(order.flydate);
    const payload: TourvisorOrderPayload = {
      operator: order.operator,
      departure: order.departure,
      country: order.country,
      region: order.region,
      hotel: order.hotel,
      flydate: order.flydate,
      nights: order.nights,
      placement: order.placement,
      meal: order.meal,
      room: order.room,
      tour: order.tour,
      operatorlink: order.operatorlink,
      fuelcharge: fuelCharge,
    };

    const destLabel = [order.country, order.region, order.hotel]
      .filter(Boolean)
      .join(" • ");

    const { error: insertErr } = await adminClient.from("requests").insert({
      request_type: "b2c_custom",
      lead_source: "tourvisor",
      branch_code: config.default_branch_code ?? "tashkent",
      tourvisor_order_id: tvId,
      tourvisor_payload: payload,
      full_name: (order.name || `Клиент Tourvisor #${tvId}`).trim(),
      phone: (order.phone || "+998000000000").trim(),
      email: order.email?.trim() || null,
      tourists_count: parsePlacementTourists(order.placement),
      preferred_date: flyDateIso,
      departure_date: flyDateIso,
      target_destination: destLabel || order.tour || "Tourvisor Tour",
      desired_dates_text: order.nights ? `${order.flydate ?? ""} (${order.nights} н.)` : order.flydate ?? null,
      comment: [order.comments, order.operator ? `Туроператор: ${order.operator}` : null, order.meal ? `Питание: ${order.meal}` : null]
        .filter(Boolean)
        .join(" | ") || null,
      sale_price: totalSale,
      currency: (order.currency || "USD").toUpperCase(),
      status: "new",
      locale: "ru",
      source_url: "tourvisor",
    });

    if (insertErr) {
      skipped += 1;
    } else {
      imported += 1;
    }
  }

  await saveTourvisorIntegrationConfig(
    {
      last_order_id: maxId || config.last_order_id,
      last_sync_at: new Date().toISOString(),
      last_sync_count: imported,
      last_sync_error: null,
    },
    options?.actorId
  );

  return { ok: true, imported, skipped };
}

export async function syncTourvisorIfDue(options?: {
  actorId?: string;
  minIntervalMs?: number;
}): Promise<{ ran: boolean; imported: number }> {
  const { config, migrationPending } = await readTourvisorIntegrationConfig();
  if (migrationPending || !config.tourvisor_crm_api_key?.trim()) {
    return { ran: false, imported: 0 };
  }

  const minInterval = options?.minIntervalMs ?? 2 * 60_000;
  const lastSyncMs = config.last_sync_at ? Date.parse(config.last_sync_at) : 0;
  if (Number.isFinite(lastSyncMs) && lastSyncMs > 0 && Date.now() - lastSyncMs < minInterval) {
    return { ran: false, imported: 0 };
  }

  const res = await syncTourvisorOrders({ actorId: options?.actorId });
  return { ran: res.ok, imported: res.imported };
}

/**
 * Registers our WebHook URL in Tourvisor via https://tourvisor.ru/xml/webhooks.php
 * so Tourvisor pushes new leads in real time without manual U-ON domain setup.
 */
export async function registerTourvisorWebhook(
  apiKey: string,
  webhookUrl: string
): Promise<{ ok: boolean; detail?: string }> {
  try {
    const res = await fetch("https://tourvisor.ru/xml/webhooks.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ authkey: apiKey, url: webhookUrl }),
      signal: AbortSignal.timeout(8000),
    });
    const text = await res.text();
    if (!res.ok) {
      return { ok: false, detail: `HTTP ${res.status}: ${text.slice(0, 120)}` };
    }
    return { ok: true, detail: text.slice(0, 120) };
  } catch (err) {
    return {
      ok: false,
      detail: err instanceof Error ? err.message : "Webhook registration timeout",
    };
  }
}
