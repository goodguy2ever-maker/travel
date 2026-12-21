import { NextResponse, type NextRequest } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { checkRateLimit } from "@/lib/security/rate-limit";

const BOT_UA_RE = /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|lighthouse|headless/i;

const regionNames =
  typeof Intl !== "undefined" && typeof Intl.DisplayNames === "function"
    ? new Intl.DisplayNames(["ru"], { type: "region" })
    : null;

function resolveCountryName(code: string): string | null {
  if (!code || code === "UNKNOWN" || code.length !== 2) return null;
  try {
    return regionNames?.of(code.toUpperCase()) ?? code.toUpperCase();
  } catch {
    return code.toUpperCase();
  }
}

function safeDecodeCity(raw: string | null): string | null {
  if (!raw) return null;
  try {
    return decodeURIComponent(raw).slice(0, 80);
  } catch {
    return raw.slice(0, 80);
  }
}

export async function POST(request: NextRequest) {
  const ua = request.headers.get("user-agent") ?? "";
  if (BOT_UA_RE.test(ua)) {
    return NextResponse.json({ ok: true, skipped: "bot" });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local";

  const rl = checkRateLimit(`visit:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: true, skipped: "rate_limited" });
  }

  let body: { path?: string; locale?: string; referrerHost?: string } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    body = {};
  }

  const rawPath = typeof body.path === "string" ? body.path.slice(0, 250) : "/";
  if (
    rawPath.startsWith("/admin") ||
    rawPath.startsWith("/crm") ||
    rawPath.startsWith("/api")
  ) {
    return NextResponse.json({ ok: true, skipped: "private" });
  }

  const rawCountry =
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    (ip === "local" || ip === "::1" || ip === "127.0.0.1" ? "UZ" : "UNKNOWN");

  const countryCode = rawCountry.trim().toUpperCase().slice(0, 8) || "UNKNOWN";
  const region = request.headers.get("x-vercel-ip-country-region")?.slice(0, 40) ?? null;
  const city = safeDecodeCity(request.headers.get("x-vercel-ip-city"));
  const locale =
    typeof body.locale === "string" && ["ru", "uz", "en"].includes(body.locale)
      ? body.locale
      : null;
  const deviceType = /mobile|android|iphone|ipad/i.test(ua) ? "mobile" : "desktop";
  const referrerHost =
    typeof body.referrerHost === "string" && body.referrerHost.trim()
      ? body.referrerHost.trim().slice(0, 120)
      : null;

  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: true, mode: "demo" });
  }

  const supabase = createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!supabase) {
    return NextResponse.json({ ok: true, skipped: "no_db" });
  }

  const { error } = await supabase.from("visitor_events").insert({
    country_code: countryCode,
    country_name: resolveCountryName(countryCode),
    region,
    city,
    locale,
    path: rawPath,
    device_type: deviceType,
    referrer_host: referrerHost,
  });

  if (error) {
    // Do not fail public UX if migration 202612210001 has not been applied yet
    return NextResponse.json({ ok: false, pendingMigration: true });
  }

  return NextResponse.json({ ok: true });
}
