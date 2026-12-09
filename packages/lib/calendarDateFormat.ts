import type { Dayjs } from "@calcom/dayjs";

import { getCalendarSystem, resolveIntlLocale } from "./intlLocale";

// Gregorian locales keep their exact dayjs output (callers assert on it); only calendars dayjs cannot
// produce go through Intl. Intl is fed the wall-clock date as UTC noon so a timezone-aware Dayjs shows
// the same day it does through `.format()`.
export function formatInLocaleCalendar(
  date: Dayjs,
  locale: string,
  dayjsFormat: string,
  intlOptions: Intl.DateTimeFormatOptions
): string {
  if (getCalendarSystem(locale) === "gregory") return date.locale(locale).format(dayjsFormat);
  const wallClock = new Date(Date.UTC(date.year(), date.month(), date.date(), 12));
  return new Intl.DateTimeFormat(resolveIntlLocale(locale), { ...intlOptions, timeZone: "UTC" }).format(
    wallClock
  );
}
