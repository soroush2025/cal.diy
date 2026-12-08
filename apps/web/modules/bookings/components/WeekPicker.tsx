import { useState, useEffect } from "react";

import dayjs from "@calcom/dayjs";
import { useLocale } from "@calcom/lib/hooks/useLocale";
import { localizeDigits } from "@calcom/lib/intlLocale";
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
  const startMonth = weekStart.format("MMM");
  const endMonth = weekEnd.format("MMM");
  const year = weekEnd.format("YYYY");

  const weekRange = localizeDigits(
    startMonth === endMonth
      ? `${startMonth} ${weekStart.format("D")} - ${weekEnd.format("D")}, ${year}`
      : `${weekStart.format("MMM D")} - ${weekEnd.format("MMM D")}, ${year}`,
    i18n.language
  );

  return <DatePicker date={selectedDate} onDatesChange={handleDateChange} minDate={null} label={weekRange} />;
}
