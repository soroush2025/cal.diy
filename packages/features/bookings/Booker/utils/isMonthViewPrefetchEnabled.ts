import dayjs from "@calcom/dayjs";
import type { CalendarSystem } from "@calcom/lib/jalali";
import { isSameCalendarMonth, startOfCalendarMonth } from "@calcom/lib/jalali";

export const isMonthViewPrefetchEnabled = (
  date: string,
  month: string | null,
  calendarSystem: CalendarSystem = "gregory"
) => {
  const isValidDate = dayjs(date).isValid();
  const twoWeeksAfter = startOfCalendarMonth(dayjs(month), calendarSystem).add(2, "week");
  const isSameMonth = isSameCalendarMonth(dayjs(), dayjs(month), calendarSystem);
  const isAfter2Weeks = dayjs().isAfter(twoWeeksAfter);

  if (isAfter2Weeks && (!isValidDate || isSameMonth)) {
    return true;
  }

  return false;
};
