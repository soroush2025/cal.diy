import { shallow } from "zustand/shallow";

import type { Dayjs } from "@calcom/dayjs";
import dayjs from "@calcom/dayjs";
import { useBookerStoreContext } from "@calcom/features/bookings/Booker/BookerStoreProvider";
import type { BookerState } from "@calcom/features/bookings/Booker/types";
import { getPrefetchMonthCount } from "@calcom/features/bookings/Booker/utils/getPrefetchMonthCount";
import { isPrefetchNextMonthEnabled } from "@calcom/features/bookings/Booker/utils/isPrefetchNextMonthEnabled";
import type { CalendarSystem } from "@calcom/lib/jalali";
import {
  addCalendarMonths,
  calendarMonthRange,
  isSameCalendarMonth,
  startOfCalendarMonth,
} from "@calcom/lib/jalali";

type UseScheduleWithCacheArgs = {
  username?: string | null;
  eventSlug?: string | null;
  eventId?: number | null;
  month?: string | null;
  timezone?: string | null;
  selectedDate?: string | null;
  duration?: number | null;
  dayCount?: number | null;
  rescheduleUid?: string | null;
  isTeamEvent?: boolean;
  orgSlug?: string;
  teamMemberEmail?: string | null;
  useApiV2?: boolean;
  enabled?: boolean;
  /***
   * Required when prefetching is needed
   */
  bookerLayout?: {
    layout: string;
    extraDays: number;
    columnViewExtraDays: { current: number };
  };
};

type UseTimesForScheduleProps = Pick<
  UseScheduleWithCacheArgs,
  "month" | "dayCount" | "selectedDate" | "bookerLayout"
>;

interface UsePrefetchParams {
  date: string;
  month: string | null;
  bookerLayout?: {
    layout: string;
    extraDays: number;
    columnViewExtraDays: { current: number };
  };
  bookerState: BookerState;
  calendarSystem: CalendarSystem;
}

const usePrefetch = ({ date, month, bookerLayout, bookerState, calendarSystem }: UsePrefetchParams) => {
  if (!bookerLayout) {
    return null;
  }

  // The prefetch helpers only compare these numbers for equality. Every Jalali month starts in a different
  // Gregorian month, so the Gregorian month of its first day tells two consecutive Jalali months apart.
  const calendarMonthIndex = (day: Dayjs) => startOfCalendarMonth(day, calendarSystem).month();
  const dateMonth = calendarMonthIndex(dayjs(date));
  const monthAfterAdding1Month = calendarMonthIndex(addCalendarMonths(dayjs(date), 1, calendarSystem));
  const monthAfterAddingExtraDays = calendarMonthIndex(dayjs(date).add(bookerLayout.extraDays, "day"));
  const monthAfterAddingExtraDaysColumnView = calendarMonthIndex(
    dayjs(date).add(bookerLayout.columnViewExtraDays.current, "day")
  );

  const prefetchNextMonth = isPrefetchNextMonthEnabled(
    bookerLayout.layout,
    date,
    dateMonth,
    monthAfterAddingExtraDays,
    monthAfterAddingExtraDaysColumnView,
    month,
    bookerLayout.extraDays,
    calendarSystem
  );

  if (!prefetchNextMonth) {
    return null;
  }

  const monthCount = getPrefetchMonthCount(
    bookerLayout.layout,
    bookerState,
    monthAfterAdding1Month,
    monthAfterAddingExtraDaysColumnView,
    prefetchNextMonth
  );

  return { monthsToPrefetch: monthCount ?? 1 };
};

export const useTimesForSchedule = ({
  month: monthFromProps,
  selectedDate,
  dayCount,
  bookerLayout,
}: UseTimesForScheduleProps): [string, string] => {
  const [monthFromStore, bookerState, calendarSystem] = useBookerStoreContext(
    (state) => [state.month, state.state, state.calendarSystem],
    shallow
  );
  const month = monthFromStore ?? monthFromProps ?? null;
  const date = dayjs(selectedDate).format("YYYY-MM-DD");
  const prefetchData = usePrefetch({
    date,
    month,
    bookerLayout,
    bookerState,
    calendarSystem,
  });

  const now = dayjs();
  const monthDayjs = month ? dayjs(month) : now;

  let startTime;
  let endTime;

  if (!!dayCount && dayCount > 0) {
    if (selectedDate) {
      startTime = dayjs(selectedDate).toISOString();
      endTime = dayjs(selectedDate).add(dayCount, "day").toISOString();
    } else if (isSameCalendarMonth(monthDayjs, now, calendarSystem)) {
      startTime = now.startOf("day").toISOString();
      endTime = now.startOf("day").add(dayCount, "day").toISOString();
    } else {
      const monthStart = startOfCalendarMonth(monthDayjs, calendarSystem);
      startTime = monthStart.toISOString();
      endTime = monthStart.add(dayCount, "day").toISOString();
    }
  } else {
    const monthsToPrefetch = prefetchData?.monthsToPrefetch;
    const lastMonthToPrefetchDayjs = monthsToPrefetch
      ? addCalendarMonths(startOfCalendarMonth(monthDayjs, calendarSystem), monthsToPrefetch, calendarSystem)
      : monthDayjs;
    startTime = startOfCalendarMonth(monthDayjs, calendarSystem).toISOString();
    endTime = calendarMonthRange(lastMonthToPrefetchDayjs, calendarSystem).end.toISOString();
  }
  return [startTime, endTime];
};
