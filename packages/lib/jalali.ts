import type { Dayjs } from "@calcom/dayjs";

type CalendarSystem = "gregory" | "persian";

// The Jalali math is done here instead of with the jalaliday dayjs plugin: the plugin uses the 2820-year
// cycle, which puts the leap year at 1404 instead of 1403 (ICU and the official calendar), and it replaces
// Dayjs.prototype.clone globally, which drops the timezone of every tz-aware instance.
// The 33-year rule below is the one ICU uses, so grids agree with text from Intl `-u-ca-persian`.

const MS_PER_DAY = 86_400_000;
// Days since 1970-01-01 of 1 Farvardin 1 (the epoch of the arithmetic below).
const PERSIAN_EPOCH_UNIX_DAY = -492_268;
// Days from 1 Farvardin to the first day of each Jalali month.
const PERSIAN_MONTH_OFFSETS = [0, 31, 62, 93, 124, 155, 186, 216, 246, 276, 306, 336] as const;

type PersianDate = { year: number; month: number; day: number };

function unixDay(year: number, monthIndex: number, day: number): number {
  return Math.floor(Date.UTC(year, monthIndex, day) / MS_PER_DAY);
}

function persianYearStart(year: number): number {
  return 365 * (year - 1) + Math.floor((8 * year + 21) / 33);
}

function daysInPersianMonth(year: number, month: number): number {
  if (month < 6) return 31;
  if (month < 11) return 30;
  return persianYearStart(year + 1) - persianYearStart(year) - 336;
}

function toPersian(date: Dayjs): PersianDate {
  const daysSinceEpoch = unixDay(date.year(), date.month(), date.date()) - PERSIAN_EPOCH_UNIX_DAY;
  const year = 1 + Math.floor((33 * daysSinceEpoch + 3) / 12053);
  const dayOfYear = daysSinceEpoch - persianYearStart(year);
  const month = dayOfYear < 216 ? Math.floor(dayOfYear / 31) : Math.floor((dayOfYear - 6) / 30);
  return { year, month, day: dayOfYear - PERSIAN_MONTH_OFFSETS[month] + 1 };
}

function persianToUnixDay({ year, month, day }: PersianDate): number {
  return PERSIAN_EPOCH_UNIX_DAY + persianYearStart(year) + PERSIAN_MONTH_OFFSETS[month] + day - 1;
}

// Moving by whole days from the input keeps its timezone, locale and offset rules, so the result is an
// ordinary Gregorian Dayjs and never a calendar-switched one.
function startOfDayOnUnixDay(reference: Dayjs, targetUnixDay: number): Dayjs {
  const referenceUnixDay = unixDay(reference.year(), reference.month(), reference.date());
  return reference.startOf("day").add(targetUnixDay - referenceUnixDay, "day");
}

export function startOfCalendarMonth(date: Dayjs, system: CalendarSystem): Dayjs {
  if (system === "gregory") return date.startOf("month");
  const { year, month } = toPersian(date);
  return startOfDayOnUnixDay(date, persianToUnixDay({ year, month, day: 1 }));
}

export function daysInCalendarMonth(date: Dayjs, system: CalendarSystem): number {
  if (system === "gregory") return date.daysInMonth();
  const { year, month } = toPersian(date);
  return daysInPersianMonth(year, month);
}

// Clamps the day like dayjs does, so a start-of-month input (what the Booker date picker navigates with)
// stays a start-of-month date.
export function addCalendarMonths(date: Dayjs, months: number, system: CalendarSystem): Dayjs {
  if (system === "gregory") return date.add(months, "month");
  const { year, month, day } = toPersian(date);
  const totalMonths = year * 12 + month + months;
  const targetYear = Math.floor(totalMonths / 12);
  const targetMonth = totalMonths - targetYear * 12;
  const targetDay = Math.min(day, daysInPersianMonth(targetYear, targetMonth));
  const shifted = startOfDayOnUnixDay(
    date,
    persianToUnixDay({ year: targetYear, month: targetMonth, day: targetDay })
  );
  return shifted
    .hour(date.hour())
    .minute(date.minute())
    .second(date.second())
    .millisecond(date.millisecond());
}

export function isSameCalendarMonth(a: Dayjs, b: Dayjs, system: CalendarSystem): boolean {
  if (system === "gregory") return a.isSame(b, "month");
  const first = toPersian(a);
  const second = toPersian(b);
  return first.year === second.year && first.month === second.month;
}

export function calendarDayOfMonth(date: Dayjs, system: CalendarSystem): number {
  if (system === "gregory") return date.date();
  return toPersian(date).day;
}

export function calendarMonthRange(date: Dayjs, system: CalendarSystem): { start: Dayjs; end: Dayjs } {
  if (system === "gregory") return { start: date.startOf("month"), end: date.endOf("month") };
  const start = startOfCalendarMonth(date, system);
  const end = start.add(daysInCalendarMonth(date, system) - 1, "day").endOf("day");
  return { start, end };
}

export type { CalendarSystem };
