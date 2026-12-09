import dayjs from "@calcom/dayjs";
import { yyyymmdd } from "@calcom/lib/dayjs";
import type { CalendarSystem } from "@calcom/lib/jalali";
import { calendarMonthRange } from "@calcom/lib/jalali";

// calculate the available dates in the month:
// *) Intersect with included dates.
// *) Dates in the past are not available.
// *) Use right amount of days in given calendar month. (28-31 Gregorian, 29-31 Jalali)
export function getAvailableDatesInMonth({
  browsingDate,
  minDate = new Date(),
  includedDates,
  system = "gregory",
}: {
  browsingDate: Date;
  minDate?: Date;
  includedDates?: string[];
  system?: CalendarSystem;
}) {
  const dates = [];
  const { end } = calendarMonthRange(dayjs(browsingDate), system);
  const lastDateOfMonth = new Date(end.year(), end.month(), end.date());
  for (
    let date = browsingDate > minDate ? browsingDate : minDate;
    // Check if date is before the last date of the month
    // or is the same day, in the same month, in the same year.
    date < lastDateOfMonth || dayjs(date).isSame(lastDateOfMonth, "day");
    date = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)
  ) {
    // intersect included dates
    if (includedDates && !includedDates.includes(yyyymmdd(date))) {
      continue;
    }
    dates.push(yyyymmdd(date));
  }
  return dates;
}
