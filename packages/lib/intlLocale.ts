import type { CalendarSystem } from "./jalali";

const PERSIAN_ZERO = 0x06f0;

export function isFarsi(locale: string | undefined): boolean {
  return !!locale && locale.toLowerCase().split(/[-_]/)[0] === "fa";
}

export function resolveIntlLocale(locale: string): string;
export function resolveIntlLocale(locale: string | undefined): string | undefined;
// Spelled out instead of relying on the runtime default: ICU treats bare fa as Persian, but a
// different ICU build or an `fa-u-ca-*` override upstream must not change what the booker draws.
export function resolveIntlLocale(locale: string | undefined): string | undefined {
  if (!locale || !isFarsi(locale) || locale.includes("-u-")) return locale;
  return `${locale.replace(/_/g, "-")}-u-ca-persian`;
}

// The single switch every calendar-aware surface (grids, month state, slot ranges) branches on.
export function getCalendarSystem(locale?: string | null): CalendarSystem {
  return isFarsi(locale ?? undefined) ? "persian" : "gregory";
}

// For text produced by dayjs or string formatting, which always emits ASCII digits.
export function localizeDigits(text: string | number, locale: string | undefined): string {
  const value = String(text);
  if (!isFarsi(locale)) return value;
  return value.replace(/[0-9]/g, (digit) => String.fromCharCode(PERSIAN_ZERO + Number(digit)));
}
