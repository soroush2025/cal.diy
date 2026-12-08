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
  const timeRange = formatDateTimeRange(start, end, { locale, timeZone, timeStyle: "short", hour12 });
  const date = formatDateTime(start, { locale, timeZone, dateStyle: "full" });
  return `${timeRange}${isRtlLocale(locale) ? "، " : ", "}${date}`;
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
