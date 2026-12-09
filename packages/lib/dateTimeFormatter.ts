import dayjs from "@calcom/dayjs";
import { getCalendarSystem, resolveIntlLocale } from "./intlLocale";

type DateTimeStyle = "full" | "long" | "medium" | "short";

interface DateTimeFormatOptions {
  locale: string;
  timeZone?: string;
  dateStyle?: DateTimeStyle;
  timeStyle?: DateTimeStyle;
  month?: "numeric" | "2-digit" | "long" | "short" | "narrow";
  year?: "numeric";
  hour12?: boolean;
  calendar?: "gregory";
}

const MAX_FORMATTER_CACHE = 1000;
const MAX_WEEKDAY_CACHE = 500;

const WEEKDAY_FORMATS = { narrow: "dd", short: "ddd", long: "dddd" } as const;
type WeekdayFormat = keyof typeof WEEKDAY_FORMATS;
const MONTH_FORMATS = { long: "MMMM", short: "MMM", numeric: "M", "2-digit": "MM", narrow: "MMM" } as const;
const DATE_FORMATS = {
  full: "dddd, MMMM D, YYYY",
  long: "MMMM D, YYYY",
  medium: "MMM D, YYYY",
  short: "M/D/YY",
} as const;

const localeSupport = new Map<string, boolean>();
const formatterCache = new Map<string, Intl.DateTimeFormat>();
const weekdayCache = new Map<string, string[]>();

function isSupported(locale: string): boolean {
  let supported = localeSupport.get(locale);
  if (supported === undefined) {
    supported = Intl.DateTimeFormat.supportedLocalesOf([locale]).length > 0;
    localeSupport.set(locale, supported);
  }
  return supported;
}

function getFormatter(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${JSON.stringify(options)}`;
  let formatter = formatterCache.get(key);

  if (!formatter) {
    if (formatterCache.size >= MAX_FORMATTER_CACHE) {
      formatterCache.clear();
    }
    formatter = new Intl.DateTimeFormat(resolveIntlLocale(locale), options);
    formatterCache.set(key, formatter);
  }

  return formatter;
}

function buildIntlOptions(options: DateTimeFormatOptions, includeMonth = true): Intl.DateTimeFormatOptions {
  const { timeZone, dateStyle, timeStyle, month, year, hour12, calendar } = options;
  return {
    ...(timeZone && { timeZone }),
    ...(dateStyle && { dateStyle }),
    ...(timeStyle && { timeStyle }),
    ...(includeMonth && month && { month }),
    ...(year && { year }),
    ...(hour12 !== undefined && { hour12 }),
    ...(calendar && { calendar }),
  };
}

function formatWithDayjs(date: Date, options: DateTimeFormatOptions): string {
  const { locale, dateStyle, timeStyle, month, year, hour12, timeZone } = options;
  const dayjsDate = timeZone ? dayjs(date).tz(timeZone).locale(locale) : dayjs(date).locale(locale);

  if (month) {
    const formatted = dayjsDate.format(MONTH_FORMATS[month] || "MMM");
    return month === "narrow" ? formatted.charAt(0) : formatted;
  }

  if (year) return dayjsDate.format("YYYY");

  const parts: string[] = [];
  if (dateStyle) parts.push(DATE_FORMATS[dateStyle]);
  if (timeStyle) parts.push(hour12 ? "h:mm A" : "HH:mm");

  return dayjsDate.format(parts.join(" ") || "YYYY-MM-DD HH:mm");
}

function getDateForWeekday(day: number): Date {
  const today = new Date();
  const diff = day - today.getDay();
  const target = new Date(today);
  target.setDate(today.getDate() + diff);
  return target;
}

// ICU's fa full-date pattern in the Jalali calendar is `y MMMM d, EEEE` (year first, ASCII comma),
// which no Persian reader expects. The long style already has the natural order, so the weekday is
// prepended to it instead.
function needsNaturalPersianFullDate(options: DateTimeFormatOptions): boolean {
  return (
    options.dateStyle === "full" &&
    options.calendar !== "gregory" &&
    isSupported(options.locale) &&
    getCalendarSystem(options.locale) === "persian"
  );
}

function formatPersianWeekday(date: Date, options: DateTimeFormatOptions): string {
  return getFormatter(options.locale, {
    weekday: "long",
    ...(options.timeZone && { timeZone: options.timeZone }),
  }).format(date);
}

export function formatDateTime(date: Date, options: DateTimeFormatOptions): string {
  if (needsNaturalPersianFullDate(options)) {
    const long = getFormatter(options.locale, buildIntlOptions({ ...options, dateStyle: "long" })).format(
      date
    );
    return `${formatPersianWeekday(date, options)} ${long}`;
  }
  if (isSupported(options.locale)) {
    return getFormatter(options.locale, buildIntlOptions(options)).format(date);
  }
  return formatWithDayjs(date, options);
}

const rangeJoinerCache = new Map<string, string>();

// ICU's own joiner for the locale (« تا » in fa), found by formatting two different days so the dates
// themselves are left out of the result.
function getRangeJoiner(locale: string): string {
  let joiner = rangeJoinerCache.get(locale);
  if (joiner === undefined) {
    const parts = getFormatter(locale, { day: "numeric", timeZone: "UTC" }).formatRangeToParts(
      new Date(Date.UTC(2000, 0, 1)),
      new Date(Date.UTC(2000, 0, 2))
    );
    joiner = parts.find((part) => part.type === "literal" && part.source === "shared")?.value ?? " – ";
    rangeJoinerCache.set(locale, joiner);
  }
  return joiner;
}

export function formatDateTimeRange(startDate: Date, endDate: Date, options: DateTimeFormatOptions): string {
  if (needsNaturalPersianFullDate(options)) {
    const dayOnly = getFormatter(options.locale, {
      dateStyle: "long",
      ...(options.timeZone && { timeZone: options.timeZone }),
    });
    // Intl collapses a cross-day range into a shared-year form that has no room for two weekdays,
    // so each end is formatted whole and joined with the joiner ICU uses.
    if (dayOnly.format(startDate) !== dayOnly.format(endDate)) {
      return `${formatDateTime(startDate, options)}${getRangeJoiner(options.locale)}${formatDateTime(endDate, options)}`;
    }
    const longRange = getFormatter(
      options.locale,
      buildIntlOptions({ ...options, dateStyle: "long" }, false)
    ).formatRange(startDate, endDate);
    return `${formatPersianWeekday(startDate, options)} ${longRange}`;
  }
  if (isSupported(options.locale)) {
    return getFormatter(options.locale, buildIntlOptions(options, false)).formatRange(startDate, endDate);
  }
  return `${formatWithDayjs(startDate, options)} — ${formatWithDayjs(endDate, options)}`;
}

// Takes wall-clock hour/minute so callers with a timezone-aware dayjs value don't have to hand
// Intl a Date in the wrong zone.
export function formatTimeOfDay(
  hour: number,
  minute: number,
  options: { locale: string; hour12: boolean }
): string {
  const { locale, hour12 } = options;
  const date = new Date(Date.UTC(2000, 0, 1, hour, minute));
  if (isSupported(locale)) {
    return getFormatter(locale, { hour: "numeric", minute: "2-digit", hour12, timeZone: "UTC" }).format(date);
  }
  return dayjs
    .utc(date)
    .locale(locale)
    .format(hour12 ? "h:mm A" : "HH:mm");
}

export function formatWeekday(locale: string, day: number, format: WeekdayFormat): string {
  if (isSupported(locale)) {
    return getFormatter(locale, { weekday: format }).format(getDateForWeekday(day));
  }
  return dayjs().day(day).locale(locale).format(WEEKDAY_FORMATS[format]);
}

export function getWeekdayNames(locale: string, weekStart = 0, format: WeekdayFormat = "long"): string[] {
  const cacheKey = `${locale}|${weekStart}|${format}`;
  let names = weekdayCache.get(cacheKey);

  if (!names) {
    if (weekdayCache.size >= MAX_WEEKDAY_CACHE) {
      weekdayCache.clear();
    }

    if (isSupported(locale)) {
      const formatter = getFormatter(locale, { weekday: format });
      names = Array.from({ length: 7 }, (_, i) => formatter.format(getDateForWeekday((i + weekStart) % 7)));
    } else {
      names = Array.from({ length: 7 }, (_, i) =>
        dayjs()
          .day((i + weekStart) % 7)
          .locale(locale)
          .format(WEEKDAY_FORMATS[format])
      );
    }
    weekdayCache.set(cacheKey, names);
  }

  return names;
}
