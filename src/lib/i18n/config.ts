import type { Locale } from "@/types/database";

export const LOCALES: readonly Locale[] = ["ru", "uz", "en"] as const;

export const DEFAULT_LOCALE: Locale =
  (process.env.NEXT_PUBLIC_DEFAULT_LOCALE as Locale | undefined) &&
  ["ru", "uz", "en"].includes(process.env.NEXT_PUBLIC_DEFAULT_LOCALE ?? "")
    ? (process.env.NEXT_PUBLIC_DEFAULT_LOCALE as Locale)
    : "ru";

export const LOCALE_LABELS: Record<Locale, { code: string; native: string }> = {
  ru: { code: "RU", native: "Русский" },
  uz: { code: "UZ", native: "O'zbekcha" },
  en: { code: "EN", native: "English" },
};

export function isValidLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

/**
 * Resolves a localized record with deterministic fallback order:
 * requested locale -> 'ru' -> 'en' -> 'uz' -> first item.
 */
export function pickTranslation<T extends { locale: Locale }>(
  items: T[] | undefined | null,
  locale: Locale,
  fallbackLocale: Locale = "ru"
): T | undefined {
  if (!items || items.length === 0) return undefined;
  const order: Locale[] = Array.from(
    new Set([locale, fallbackLocale, "ru", "en", "uz"] as Locale[])
  );
  for (const loc of order) {
    const found = items.find((item) => item.locale === loc);
    if (found) return found;
  }
  return items[0];
}

export function pickLocalizedField(
  record: Record<string, unknown>,
  baseKey: string,
  locale: Locale
): string {
  const order: Locale[] = Array.from(new Set([locale, "ru", "en", "uz"] as Locale[]));
  for (const loc of order) {
    const val = record[`${baseKey}_${loc}`];
    if (typeof val === "string" && val.trim().length > 0) {
      return val;
    }
  }
  return "";
}
