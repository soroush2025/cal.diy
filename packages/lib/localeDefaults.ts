import { i18n } from "@calcom/i18n/next-i18next.config";
import { parse } from "accept-language-parser";
import { isFarsi } from "./intlLocale";

const supportedLocales = new Map(i18n.locales.map((locale) => [locale.toLowerCase(), locale]));

function supportedLocale(locale?: string | null) {
  if (typeof locale !== "string") return undefined;
  const tag = locale.trim().replaceAll("_", "-").toLowerCase();
  const exact = supportedLocales.get(tag);
  if (exact) return exact;

  try {
    const requested = new Intl.Locale(tag);
    const base = supportedLocales.get(requested.language);
    if (base) return base;

    // Some languages ship only regional translations, such as zh-CN, zh-TW and sk-SK.
    const { language, region } = requested.maximize();
    return (
      supportedLocales.get(`${language}-${region}`.toLowerCase()) ??
      i18n.locales.find((item) => item.startsWith(`${language}-`))
    );
  } catch {
    return undefined;
  }
}

export function getConfiguredDefaultLocale(): string {
  return supportedLocale(process.env.DEFAULT_LOCALE) ?? "fa";
}

export function resolveLocale(savedLocale?: string | null, acceptLanguage?: string | null): string {
  const saved = supportedLocale(savedLocale);
  if (saved) return saved;

  if (acceptLanguage) {
    for (const { code, script, region, quality } of parse(acceptLanguage.replace(/;\s*q=/gi, ";q="))) {
      if (quality <= 0 || code === "*") continue;
      const locale = supportedLocale([code, script, region].filter(Boolean).join("-"));
      if (locale) return locale;
    }
  }

  return getConfiguredDefaultLocale();
}

export function getDefaultWeekStart(locale: string) {
  return isFarsi(locale) ? "Saturday" : "Sunday";
}
