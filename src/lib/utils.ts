import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Locale } from "@/types/database";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMoney(amount: number, currency = "USD", locale: Locale = "ru"): string {
  const intlLocale = locale === "uz" ? "uz-UZ" : locale === "en" ? "en-US" : "ru-RU";
  try {
    return new Intl.NumberFormat(intlLocale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `$${Math.round(amount).toLocaleString("en-US")}`;
  }
}

export function normalizePhone(phone: string): string {
  const cleaned = phone.replace(/[^0-9+]/g, "");
  return cleaned || phone.trim();
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function escapeCsvCell(value: string | number | null | undefined): string {
  const str = value == null ? "" : String(value);
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function isPassportExpiringSoon(
  passportExpiresAt?: string | null,
  departureDate?: string | null
): boolean {
  if (!passportExpiresAt) return false;
  const exp = new Date(passportExpiresAt);
  const base = departureDate ? new Date(departureDate) : new Date();
  if (Number.isNaN(exp.getTime()) || Number.isNaN(base.getTime())) return false;
  return (exp.getTime() - base.getTime()) / (1000 * 60 * 60 * 24) < 180;
}

export function getSiteUrl(): string {
  const configured =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : undefined);
  if (configured) {
    return configured.replace(/\/$/, "");
  }
  return process.env.NODE_ENV === "production"
    ? "https://travel-two-black.vercel.app"
    : "http://localhost:3000";
}
