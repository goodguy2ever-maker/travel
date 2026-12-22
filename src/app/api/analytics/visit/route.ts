import { NextResponse, type NextRequest } from "next/server";
import { createAdminSupabaseClient } from "@/lib/supabase/admin";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { checkRateLimit } from "@/lib/security/rate-limit";

const BOT_UA_RE = /bot|crawl|spider|slurp|mediapartners|facebookexternalhit|lighthouse|headless/i;
const REGION_NAMES = new Intl.DisplayNames(["ru"], { type: "region" });

export async function POST(request: NextRequest) {
  const ua = request.headers.get("user-agent") ?? "";
  if (BOT_UA_RE.test(ua)) return NextResponse.json({ ok: true, skipped: "bot" });

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local";

  if (!checkRateLimit(`visit:${ip}`, 30, 60_000).allowed) {
    return NextResponse.json({ ok: true, skipped: "rate_limited" });
  }

  let body: { path?: string; locale?: string; referrerHost?: string } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    body = {};
  }

  const rawPath = typeof body.path === "string" ? body.path.slice(0, 250) : "/";
  if (/^\/(admin|crm|api)/.test(rawPath)) {
    return NextResponse.json({ ok: true, skipped: "private" });
  }

  const rawCountry =
    request.headers.get("x-vercel-ip-country") ??
    request.headers.get("cf-ipcountry") ??
    (ip === "local" || ip === "::1" || ip === "127.0.0.1" ? "UZ" : "UNKNOWN");

  const countryCode = rawCountry.trim().toUpperCase().slice(0, 8) || "UNKNOWN";
  let countryName: string | null = null;
  if (countryCode.length === 2) {
    try {
      countryName = REGION_NAMES.of(countryCode) ?? countryCode;
    } catch {
      countryName = countryCode;
    }
  }

  const rawCity = request.headers.get("x-vercel-ip-city");
  let city: string | null = null;
  if (rawCity) {
    try {
      city = decodeURIComponent(rawCity).slice(0, 80);
    } catch {
      city = rawCity.slice(0, 80);
    }
  }

  if (!isSupabaseConfigured()) return NextResponse.json({ ok: true, mode: "demo" });

  const supabase = createAdminSupabaseClient() ?? (await createServerSupabaseClient());
  if (!supabase) return NextResponse.json({ ok: true, skipped: "no_db" });

  const { error } = await supabase.from("visitor_events").insert({
    country_code: countryCode,
    country_name: countryName,
    region: request.headers.get("x-vercel-ip-country-region")?.slice(0, 40) ?? null,
    city,
    locale:
      typeof body.locale === "string" && ["ru", "uz", "en"].includes(body.locale)
        ? body.locale
        : null,
    path: rawPath,
    device_type: /mobile|android|iphone|ipad/i.test(ua) ? "mobile" : "desktop",
    referrer_host:
      typeof body.referrerHost === "string" && body.referrerHost.trim()
        ? body.referrerHost.trim().slice(0, 120)
        : null,
  });

  if (error) return NextResponse.json({ ok: false, pendingMigration: true });
  return NextResponse.json({ ok: true });
}
