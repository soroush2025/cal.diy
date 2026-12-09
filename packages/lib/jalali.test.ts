import dayjs from "@calcom/dayjs";
import { describe, expect, it } from "vitest";
import {
  addCalendarMonths,
  calendarDayOfMonth,
  calendarMonthRange,
  daysInCalendarMonth,
  isSameCalendarMonth,
  startOfCalendarMonth,
} from "./jalali";

const ymd = (d: dayjs.Dayjs) => d.format("YYYY-MM-DD");

// ICU is the oracle because the rest of the UI formats dates through Intl, so the grid has to agree with it.
const persianParts = new Intl.DateTimeFormat("en-u-ca-persian-nu-latn", {
  timeZone: "UTC",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});
function icuPersian(isoDate: string) {
  const parts = Object.fromEntries(
    persianParts.formatToParts(new Date(`${isoDate}T12:00:00Z`)).map((part) => [part.type, part.value])
  );
  return {
    year: Number(parts.relatedYear ?? parts.year),
    month: Number(parts.month),
    day: Number(parts.day),
  };
}

describe("persian calendar helpers", () => {
  it("starts 1 Farvardin 1405 on 2026-03-21", () => {
    const start = startOfCalendarMonth(dayjs("2026-04-10"), "persian");
    expect(ymd(start)).toBe("2026-03-21");
    expect(start.hour()).toBe(0);
    expect(start.minute()).toBe(0);
  });

  it("spans Azar 1405 from 2026-11-22 to 2026-12-21 (30 days)", () => {
    const date = dayjs("2026-12-09");
    expect(ymd(startOfCalendarMonth(date, "persian"))).toBe("2026-11-22");
    expect(daysInCalendarMonth(date, "persian")).toBe(30);

    const { start, end } = calendarMonthRange(date, "persian");
    expect(ymd(start)).toBe("2026-11-22");
    expect(start.format("HH:mm:ss.SSS")).toBe("00:00:00.000");
    expect(ymd(end)).toBe("2026-12-21");
    expect(end.format("HH:mm:ss.SSS")).toBe("23:59:59.999");
  });

  it("gives Esfand 30 days in the leap year 1403 and 29 in 1404", () => {
    // 2025-03-01 is 11 Esfand 1403, 2026-03-01 is 10 Esfand 1404.
    expect(daysInCalendarMonth(dayjs("2025-03-01"), "persian")).toBe(30);
    expect(daysInCalendarMonth(dayjs("2026-03-01"), "persian")).toBe(29);
    expect(ymd(calendarMonthRange(dayjs("2025-03-01"), "persian").end)).toBe("2025-03-20");
    expect(ymd(calendarMonthRange(dayjs("2026-03-01"), "persian").end)).toBe("2026-03-20");
  });

  it("starts 1 Farvardin 1404 on 2025-03-21", () => {
    expect(ymd(startOfCalendarMonth(dayjs("2025-04-01"), "persian"))).toBe("2025-03-21");
    expect(calendarDayOfMonth(dayjs("2025-03-21"), "persian")).toBe(1);
    expect(calendarDayOfMonth(dayjs("2025-03-20"), "persian")).toBe(30);
  });

  it("gives 31 days to Farvardin through Shahrivar and 30 to Mehr through Bahman", () => {
    expect(daysInCalendarMonth(dayjs("2026-04-10"), "persian")).toBe(31);
    expect(daysInCalendarMonth(dayjs("2026-09-01"), "persian")).toBe(31);
    expect(daysInCalendarMonth(dayjs("2026-10-10"), "persian")).toBe(30);
    expect(daysInCalendarMonth(dayjs("2027-02-10"), "persian")).toBe(30);
  });

  it("reports the Jalali day of month", () => {
    expect(calendarDayOfMonth(dayjs("2026-12-09"), "persian")).toBe(18);
    expect(calendarDayOfMonth(dayjs("2026-03-21"), "persian")).toBe(1);
    expect(calendarDayOfMonth(dayjs("2026-03-20"), "persian")).toBe(29);
  });

  describe("addCalendarMonths", () => {
    it("moves one Jalali month from a start-of-month date", () => {
      const azar = startOfCalendarMonth(dayjs("2026-12-09"), "persian");
      expect(ymd(addCalendarMonths(azar, 1, "persian"))).toBe("2026-12-22");
      expect(ymd(addCalendarMonths(azar, -1, "persian"))).toBe("2026-10-23");
    });

    it("crosses the Esfand to Farvardin boundary in both directions", () => {
      const esfand1404 = dayjs("2026-02-20");
      expect(ymd(addCalendarMonths(esfand1404, 1, "persian"))).toBe("2026-03-21");
      expect(ymd(addCalendarMonths(dayjs("2026-03-21"), -1, "persian"))).toBe("2026-02-20");
    });

    it("moves by whole years when adding 12 months", () => {
      expect(ymd(addCalendarMonths(dayjs("2026-03-21"), 12, "persian"))).toBe("2027-03-21");
      expect(ymd(addCalendarMonths(dayjs("2026-03-21"), -12, "persian"))).toBe("2025-03-21");
    });

    it("clamps the day to the length of the target month", () => {
      // 31 Shahrivar 1405 + 1 month = 30 Mehr 1405 (Mehr has 30 days).
      expect(ymd(addCalendarMonths(dayjs("2026-09-22"), 1, "persian"))).toBe("2026-10-22");
    });

    it("keeps the time of day and the timezone of the input", () => {
      const date = dayjs.tz("2026-12-09 15:45", "America/New_York");
      const result = addCalendarMonths(date, 1, "persian");
      expect(result.format("YYYY-MM-DD HH:mm Z")).toBe("2027-01-08 15:45 -05:00");
    });
  });

  describe("isSameCalendarMonth", () => {
    it("separates two dates in the same Gregorian month but different Jalali months", () => {
      const a = dayjs("2026-12-09");
      const b = dayjs("2026-12-25");
      expect(isSameCalendarMonth(a, b, "gregory")).toBe(true);
      expect(isSameCalendarMonth(a, b, "persian")).toBe(false);
    });

    it("joins two dates in different Gregorian months but the same Jalali month", () => {
      const a = dayjs("2026-11-30");
      const b = dayjs("2026-12-09");
      expect(isSameCalendarMonth(a, b, "gregory")).toBe(false);
      expect(isSameCalendarMonth(a, b, "persian")).toBe(true);
    });

    it("does not match the same month number of different years", () => {
      expect(isSameCalendarMonth(dayjs("2026-12-09"), dayjs("2025-12-09"), "persian")).toBe(false);
    });
  });

  it("matches ICU for every day of Jalali years 1390 to 1420", () => {
    const mismatches: string[] = [];
    for (let day = dayjs("2011-03-21"); day.isBefore("2042-03-21"); day = day.add(1, "day")) {
      const expected = icuPersian(ymd(day));
      const monthStart = startOfCalendarMonth(day, "persian");
      const monthStartParts = icuPersian(ymd(monthStart));
      const lastDay = calendarMonthRange(day, "persian").end;
      const nextDayParts = icuPersian(ymd(lastDay.add(1, "day")));
      const ok =
        calendarDayOfMonth(day, "persian") === expected.day &&
        monthStartParts.day === 1 &&
        monthStartParts.month === expected.month &&
        monthStartParts.year === expected.year &&
        daysInCalendarMonth(day, "persian") === lastDay.diff(monthStart, "day") + 1 &&
        nextDayParts.day === 1;
      if (!ok) mismatches.push(ymd(day));
    }
    expect(mismatches).toEqual([]);
  });

  it("returns plain Gregorian instances that keep the timezone of the input", () => {
    const date = dayjs.tz("2026-12-09 23:30", "America/New_York");
    const { start, end } = calendarMonthRange(date, "persian");
    expect(start.format("YYYY-MM-DD HH:mm Z")).toBe("2026-11-22 00:00 -05:00");
    expect(end.format("YYYY-MM-DD HH:mm Z")).toBe("2026-12-21 23:59 -05:00");

    const first = startOfCalendarMonth(dayjs("2026-12-09"), "persian");
    expect(first.format("YYYY-MM-DD MMMM")).toBe("2026-11-22 November");
    expect(first.month()).toBe(10);
    expect(first.date()).toBe(22);
    expect(first.year()).toBe(2026);
  });
});

describe("gregory calendar helpers", () => {
  const date = dayjs("2026-12-09T10:20:30");

  it("behaves exactly like plain dayjs", () => {
    expect(startOfCalendarMonth(date, "gregory").valueOf()).toBe(date.startOf("month").valueOf());
    expect(daysInCalendarMonth(date, "gregory")).toBe(date.daysInMonth());
    expect(addCalendarMonths(date, 3, "gregory").valueOf()).toBe(date.add(3, "month").valueOf());
    expect(addCalendarMonths(date, -13, "gregory").valueOf()).toBe(date.add(-13, "month").valueOf());
    expect(calendarDayOfMonth(date, "gregory")).toBe(9);
    expect(isSameCalendarMonth(date, dayjs("2026-12-31"), "gregory")).toBe(true);
    expect(isSameCalendarMonth(date, dayjs("2025-12-09"), "gregory")).toBe(false);

    const range = calendarMonthRange(date, "gregory");
    expect(range.start.valueOf()).toBe(date.startOf("month").valueOf());
    expect(range.end.valueOf()).toBe(date.endOf("month").valueOf());
  });
});

describe("Gregorian dayjs stays untouched", () => {
  it("keeps Gregorian formatting and fields", () => {
    startOfCalendarMonth(dayjs("2026-12-09"), "persian");
    expect(dayjs("2026-12-09").format("YYYY-MM-DD MMMM")).toBe("2026-12-09 December");
    expect(dayjs("2026-12-09").month()).toBe(11);
    expect(dayjs("2026-12-09").date()).toBe(9);
    expect(dayjs("2026-12-09").year()).toBe(2026);
  });

  it("keeps the timezone when a timezone-aware instance is modified", () => {
    const date = dayjs.tz("2026-12-09 23:30", "America/New_York");
    expect(date.set("hour", 5).format("YYYY-MM-DD HH:mm Z")).toBe("2026-12-09 05:30 -05:00");
    expect(date.add(1, "month").format("YYYY-MM-DD HH:mm Z")).toBe("2027-01-09 23:30 -05:00");
  });
});
