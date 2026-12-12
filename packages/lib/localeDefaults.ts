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

export const URL_LOCALE_HEADER = "x-cal-url-locale";
export const LOCALE_COOKIE_NAME = "calNewLocale";
export const URL_LOCALES = ["fa", "en"] as const;
export type UrlLocale = (typeof URL_LOCALES)[number];

export function isUrlLocale(value?: string | null): value is UrlLocale {
  return !!value && (URL_LOCALES as readonly string[]).includes(value);
}

const LOCALE_PREFIX_REGEX = /^\/(fa|en)(\/.*)?$/;

// Internal and API paths are never localized.
export function parseLocalePrefix(pathname: string): { locale: UrlLocale; strippedPath: string } | null {
  const match = LOCALE_PREFIX_REGEX.exec(pathname);
  if (!match || !isUrlLocale(match[1])) return null;
  const strippedPath = match[2] || "/";
  if (/^\/(?:_next|api)(?:\/|$)/.test(strippedPath)) return null;
  return { locale: match[1], strippedPath };
}

// Path prefix for links in emails: only fa/en have localized URLs, other locales stay unprefixed.
export function getLocalePathPrefix(locale?: string | null): "" | `/${UrlLocale}` {
  return isUrlLocale(locale) ? `/${locale}` : "";
}

export type ResolveLocaleOptions = {
  urlLocale?: string | null;
  cookieLocale?: string | null;
};

// Order: explicit URL locale, saved user preference, validated cookie, Accept-Language, DEFAULT_LOCALE.
export function resolveLocale(
  savedLocale?: string | null,
  acceptLanguage?: string | null,
  options: ResolveLocaleOptions = {}
): string {
  const fromUrl = isUrlLocale(options.urlLocale) ? options.urlLocale : undefined;
  if (fromUrl) return fromUrl;

  const saved = supportedLocale(savedLocale);
  if (saved) return saved;

  const fromCookie = supportedLocale(options.cookieLocale);
  if (fromCookie) return fromCookie;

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
