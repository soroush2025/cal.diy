import type { TFunction } from "i18next";

import { isRtlLocale } from "@calcom/lib/isRtlLocale";

export type EmailDirection = "ltr" | "rtl";

// i18next's dir() returns "rtl" for an undefined locale, which would flip every email that has
// not been given a locale yet, so the shared helper is used instead.
export const getEmailDirection = (locale?: string): EmailDirection => (isRtlLocale(locale) ? "rtl" : "ltr");

export const getEmailStartAlign = (direction: EmailDirection) => (direction === "rtl" ? "right" : "left");

// Fixed translators from getFixedT(locale) carry their language, so the locale can be read back from `t`.
export const getTranslatorLocale = (t: TFunction): string | undefined =>
  "lng" in t && typeof t.lng === "string" ? t.lng : undefined;
