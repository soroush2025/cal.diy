import dayjs from "@calcom/dayjs";
import { formatDateTime, formatDateTimeRange } from "@calcom/lib/dateTimeFormatter";
import { isRtlLocale } from "@calcom/lib/isRtlLocale";
import { TimeFormat } from "@calcom/lib/timeFormat";
import type { CalendarEvent, Person } from "@calcom/types/Calendar";

interface FormatEventDateRangeOptions {
  startTime: string;
  endTime: string;
  timeZone: string;
  locale: string;
  timeFormat: string;
  translate: (key: string) => string;
}

function isEnglishOrUnset(locale: string): boolean {
  return !locale || locale.toLowerCase().split(/[-_]/)[0] === "en";
}

// English output feeds existing subject expectations, so it keeps the original dayjs layout.
// Every other locale goes through Intl so digits, am/pm markers and word order follow the recipient.
export function formatEventDateRange({
  startTime,
  endTime,
  timeZone,
  locale,
  timeFormat,
  translate,
}: FormatEventDateRangeOptions): string {
  if (isEnglishOrUnset(locale)) {
    const format = (time: string, pattern: string) => dayjs(time).tz(timeZone).locale(locale).format(pattern);
    return `${format(startTime, timeFormat)} - ${format(endTime, timeFormat)}, ${translate(
      format(startTime, "dddd").toLowerCase()
    )}, ${translate(format(startTime, "MMMM").toLowerCase())} ${format(startTime, "D, YYYY")}`;
  }

  const start = new Date(startTime);
  const end = new Date(endTime);
  const hour12 = timeFormat === TimeFormat.TWELVE_HOUR;
  const comma = isRtlLocale(locale) ? "، " : ", ";
  const startDate = formatDateTime(start, { locale, timeZone, dateStyle: "full" });

  // A range across midnight makes Intl prepend numeric dates to the times, which then repeat the full date.
  const crossesMidnight =
    dayjs(startTime).tz(timeZone).format("YYYY-MM-DD") !== dayjs(endTime).tz(timeZone).format("YYYY-MM-DD");
  if (crossesMidnight) {
    const endDate = formatDateTime(end, { locale, timeZone, dateStyle: "full" });
    const startClock = formatDateTime(start, { locale, timeZone, timeStyle: "short", hour12 });
    const endClock = formatDateTime(end, { locale, timeZone, timeStyle: "short", hour12 });
    return `${startClock}${comma}${startDate} – ${endClock}${comma}${endDate}`;
  }

  const timeRange = formatDateTimeRange(start, end, { locale, timeZone, timeStyle: "short", hour12 });
  return `${timeRange}${comma}${startDate}`;
}

export function getFormattedDate(calEvent: CalendarEvent, attendee: Person): string {
  return formatEventDateRange({
    startTime: calEvent.startTime,
    endTime: calEvent.endTime,
    timeZone: attendee.timeZone,
    locale: attendee.language.locale,
    timeFormat: calEvent.organizer.timeFormat || TimeFormat.TWELVE_HOUR,
    translate: attendee.language.translate,
  });
}
