import { useState, useEffect } from "react";

import dayjs from "@calcom/dayjs";
import { useLocale } from "@calcom/lib/hooks/useLocale";
import { formatInLocaleCalendar } from "@calcom/lib/calendarDateFormat";
import { getCalendarSystem, localizeDigits } from "@calcom/lib/intlLocale";
import { calendarDayOfMonth, isSameCalendarMonth } from "@calcom/lib/jalali";
import { DatePicker } from "@calcom/ui/components/form";

import { getWeekStart } from "../lib/weekUtils";

interface WeekPickerProps {
  currentWeekStart: dayjs.Dayjs;
  userWeekStart: number;
  onDateChange: (date: dayjs.Dayjs) => void;
}

export function WeekPicker({ currentWeekStart, userWeekStart, onDateChange }: WeekPickerProps) {
  const { i18n } = useLocale();
  const [selectedDate, setSelectedDate] = useState<Date>(currentWeekStart.toDate());
  useEffect(() => {
    setSelectedDate(currentWeekStart.toDate());
  }, [currentWeekStart]);

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    const selectedDayjs = dayjs(date);
    const newWeekStart = getWeekStart(selectedDayjs, userWeekStart);
    onDateChange(newWeekStart);
  };

  const weekStart = currentWeekStart.locale(i18n.language);
  const weekEnd = currentWeekStart.add(6, "day").locale(i18n.language);
  const calendarSystem = getCalendarSystem(i18n.language);
  const startMonth = formatInLocaleCalendar(weekStart, i18n.language, "MMM", { month: "short" });
  const endMonth = formatInLocaleCalendar(weekEnd, i18n.language, "MMM", { month: "short" });
  const year = formatInLocaleCalendar(weekEnd, i18n.language, "YYYY", { year: "numeric" });
  const startDay = calendarDayOfMonth(weekStart, calendarSystem);
  const endDay = calendarDayOfMonth(weekEnd, calendarSystem);

  const weekRange = localizeDigits(
    isSameCalendarMonth(weekStart, weekEnd, calendarSystem)
      ? `${startMonth} ${startDay} - ${endDay}, ${year}`
      : `${startMonth} ${startDay} - ${endMonth} ${endDay}, ${year}`,
    i18n.language
  );

  return <DatePicker date={selectedDate} onDatesChange={handleDateChange} minDate={null} label={weekRange} />;
}
