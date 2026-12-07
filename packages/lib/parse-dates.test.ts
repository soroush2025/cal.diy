import { describe, expect, it } from "vitest";

import { TimeFormat } from "./timeFormat";
import { parseDate, parseDateTimeWithTimeZone } from "./parse-dates";

const date = "2026-12-08T10:30:00Z";

describe("parseDate", () => {
  it("renders the fa date in the Gregorian calendar with Persian digits", () => {
    const result = parseDate(date, "fa", "UTC", { selectedTimeFormat: TimeFormat.TWENTY_FOUR_HOUR });

    expect(result).toContain("دسامبر");
    expect(result).not.toContain("آذر");
    expect(result).not.toMatch(/[0-9]/);
  });

  it("keeps the en output unchanged", () => {
    const result = parseDate(date, "en", "UTC", { selectedTimeFormat: TimeFormat.TWENTY_FOUR_HOUR });

    expect(result).toBe("10:30, Tuesday, December 8, 2026");
  });
});

describe("parseDateTimeWithTimeZone", () => {
  it("renders the fa date in the Gregorian calendar", () => {
    const result = parseDateTimeWithTimeZone(new Date(date), "fa", "UTC");

    expect(result).toContain("دسامبر");
    expect(result).not.toContain("آذر");
  });

  it("keeps the en output unchanged", () => {
    expect(parseDateTimeWithTimeZone(new Date(date), "en", "UTC")).toBe("10:30am, Tuesday, December 8, 2026");
  });
});
