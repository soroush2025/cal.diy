"use client";

import { formatDateTime, formatWeekday } from "@calcom/lib/dateTimeFormatter";
import { useLocale } from "@calcom/lib/hooks/useLocale";
import { getCalendarSystem, localizeDigits } from "@calcom/lib/intlLocale";
import { isRtlLocale } from "@calcom/lib/isRtlLocale";
import cn from "@calcom/ui/classNames";
import { ChevronLeftIcon, ChevronRightIcon } from "@coss/ui/icons";
import {
  type ChevronProps,
  DayPicker,
  type DayPickerProps,
  formatDay,
  formatWeekdayName,
  type Matcher,
  type MonthCaptionProps,
} from "react-day-picker";
import { DayPicker as PersianDayPicker } from "react-day-picker/persian";
import { buttonClasses } from "../../button/Button";

export type CalendarProps = DayPickerProps & {
  // v9 dropped fromDate/toDate, so these also disable the days outside the bounds, not just the navigation.
  minDate?: Date;
  maxDate?: Date;
};

function toMatcherList(disabled: Matcher | Matcher[] | undefined): Matcher[] {
  if (disabled === undefined) return [];
  return Array.isArray(disabled) ? disabled : [disabled];
}

// The lib hands the caption only a pre-formatted string, so the month is taken from MonthCaption
// to keep the emphasized month and subtle year split while formatting through the locale calendar.
function LocaleMonthCaption({ calendarMonth, displayIndex: _displayIndex, ...divProps }: MonthCaptionProps) {
  const { i18n } = useLocale();
  const locale = i18n.language;
  // Without the pin, locales whose default calendar is not Gregorian (th is Buddhist) would title a
  // Gregorian grid with the wrong year.
  const calendar = getCalendarSystem(locale) === "gregory" ? ({ calendar: "gregory" } as const) : {};
  return (
    <div {...divProps}>
      <div className="px-2" role="status" aria-live="polite">
        <span className="text-emphasis font-semibold leading-none">
          {formatDateTime(calendarMonth.date, { locale, month: "long", ...calendar })}{" "}
        </span>
        <span className="text-subtle font-medium leading-none">
          {formatDateTime(calendarMonth.date, { locale, year: "numeric", ...calendar })}
        </span>
      </div>
    </div>
  );
}

function NavChevron({ orientation }: ChevronProps) {
  const Icon = orientation === "left" ? ChevronLeftIcon : ChevronRightIcon;
  return <Icon className="h-4 w-4 stroke-2 rtl:rotate-180" />;
}

function Calendar({
  className,
  classNames,
  formatters,
  minDate,
  maxDate,
  disabled,
  showOutsideDays = true,
  ...props
}: CalendarProps) {
  const { i18n } = useLocale();
  const locale = i18n.language;

  const disabledMatchers = [
    ...toMatcherList(disabled),
    ...(minDate ? [{ before: minDate }] : []),
    ...(maxDate ? [{ after: maxDate }] : []),
  ];

  const isRtl = isRtlLocale(locale);

  const pickerProps: DayPickerProps = {
    startMonth: minDate,
    endMonth: maxDate,
    disabled: disabledMatchers.length > 0 ? disabledMatchers : undefined,
    showOutsideDays,
    dir: isRtl ? "rtl" : "ltr",
    navLayout: "after",
    className: cn("p-3", className),
    classNames: {
      months: "flex flex-col sm:flex-row stack-y-4 sm:space-x-4 sm:stack-y-0",
      month: "grid grid-cols-[1fr_auto] items-center gap-y-4",
      month_caption: "flex pt-1 relative items-center",
      nav: "flex items-center",
      weekdays: "flex w-full items-center justify-between",
      weekday: "w-8 md:w-11 h-8 text-sm font-medium text-default text-center",
      button_previous: cn(buttonClasses({ color: "minimal", variant: "icon" })),
      button_next: cn(buttonClasses({ color: "minimal", variant: "icon" })),
      month_grid: "col-span-full w-full border-collapse stack-y-1",
      week: "flex w-full mt-0.5 gap-0.5",
      // react-day-picker puts the modifier classes on the cell while the old v8 classes sat on the button,
      // hence the child selectors.
      day: "w-8 h-8 md:h-11 md:w-11 text-center text-sm p-0 relative focus-within:relative focus-within:z-20",
      day_button: cn(
        buttonClasses({ color: "minimal" }),
        "w-8 h-8 md:h-11 md:w-11 p-0 text-sm font-medium inline-flex items-center justify-center"
      ),
      range_end: "[&>button]:hover:bg-inverted! [&>button]:text-inverted!",
      range_start: "[&>button]:hover:bg-inverted! [&>button]:text-inverted!",
      selected: "[&>button]:bg-inverted [&>button]:text-inverted",
      range_middle: "[&>button]:bg-emphasis! [&>button]:text-emphasis!",
      disabled: "[&>button]:text-muted opacity-50",
      hidden: "invisible",
      ...classNames,
    },
    formatters: {
      // Full-width Latin weekday abbreviations such as "Su" collide with Persian text, so RTL locales get the
      // narrow localized name, as in the Booker header.
      formatWeekdayName: (weekday, options, dateLib) =>
        isRtl
          ? formatWeekday(locale, weekday.getDay(), "narrow")
          : formatWeekdayName(weekday, options, dateLib),
      // The Persian entry point already numbers days in the Jalali calendar, so this only swaps the digits.
      formatDay: (date, options, dateLib) => localizeDigits(formatDay(date, options, dateLib), locale),
      ...formatters,
    },
    components: { MonthCaption: LocaleMonthCaption, Chevron: NavChevron },
    ...props,
  };

  if (getCalendarSystem(locale) === "persian") {
    // The Persian entry point ships its own locale (faIR) and requires a full one, so a caller's partial locale is dropped.
    const { locale: _locale, ...persianProps } = pickerProps;
    return <PersianDayPicker {...persianProps} />;
  }
  return <DayPicker {...pickerProps} />;
}
Calendar.displayName = "Calendar";

export { Calendar };
