import { describe, expect, it } from "vitest";
import { parseDate, parseDateTimeWithTimeZone } from "./parse-dates";
import { TimeFormat } from "./timeFormat";

const date = "2026-12-08T10:30:00Z";

describe("parseDate", () => {
  it("renders the fa date in the Jalali calendar with Persian digits", () => {
    const result = parseDate(date, "fa", "UTC", { selectedTimeFormat: TimeFormat.TWENTY_FOUR_HOUR });

    expect(result).toContain("آذر");
    expect(result).not.toContain("دسامبر");
    expect(result).not.toMatch(/[0-9]/);
    expect(result).toContain("سه‌شنبه ۱۷ آذر ۱۴۰۵");
  });

  it("keeps the en output unchanged", () => {
    const result = parseDate(date, "en", "UTC", { selectedTimeFormat: TimeFormat.TWENTY_FOUR_HOUR });

    expect(result).toBe("10:30, Tuesday, December 8, 2026");
  });
});

describe("parseDateTimeWithTimeZone", () => {
  it("renders the fa date in the Jalali calendar", () => {
    const result = parseDateTimeWithTimeZone(new Date(date), "fa", "UTC");

    expect(result).toContain("آذر");
    expect(result).not.toContain("دسامبر");
  });

  it("keeps the en output unchanged", () => {
    expect(parseDateTimeWithTimeZone(new Date(date), "en", "UTC")).toBe("10:30am, Tuesday, December 8, 2026");
  });
});
