import dayjs from "@calcom/dayjs";
import { describe, expect, it } from "vitest";

import { formatInLocaleCalendar } from "./calendarDateFormat";

describe("formatInLocaleCalendar", () => {
  const date = dayjs.utc("2026-12-09T22:30:00Z");

  it("keeps the dayjs output for gregorian locales", () => {
    expect(
      formatInLocaleCalendar(date, "en", "MMMM D, YYYY", { month: "long", day: "numeric", year: "numeric" })
    ).toBe("December 9, 2026");
    expect(formatInLocaleCalendar(date, "en", "MMM", { month: "short" })).toBe("Dec");
  });

  it("uses the Jalali calendar for fa", () => {
    const formatted = formatInLocaleCalendar(date, "fa", "MMMM D, YYYY", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
    expect(formatted).toContain("آذر");
    expect(formatted).toContain("۱۴۰۵");
    expect(formatted).not.toContain("دسامبر");
  });

  it("reads the wall-clock day of a timezone-aware date", () => {
    const tehran = dayjs.utc("2026-12-09T22:30:00Z").tz("Asia/Tehran");
    expect(formatInLocaleCalendar(tehran, "fa", "D", { day: "numeric" })).toBe("۱۹");
  });
});
