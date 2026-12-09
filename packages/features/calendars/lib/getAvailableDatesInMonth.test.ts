import { getAvailableDatesInMonth } from "@calcom/features/calendars/lib/getAvailableDatesInMonth";
import { describe, expect, test } from "vitest";

describe("getAvailableDatesInMonth in the Persian calendar", () => {
  const farInThePast = new Date(2020, 0, 1);

  test("returns the 30 days of Azar 1405 as Gregorian keys", () => {
    const result = getAvailableDatesInMonth({
      browsingDate: new Date(2026, 10, 22),
      minDate: farInThePast,
      system: "persian",
    });

    expect(result).toHaveLength(30);
    expect(result[0]).toBe("2026-11-22");
    expect(result[29]).toBe("2026-12-21");
  });

  test("returns 29 days for Esfand 1404, a common year", () => {
    const result = getAvailableDatesInMonth({
      browsingDate: new Date(2026, 1, 20),
      minDate: farInThePast,
      system: "persian",
    });

    expect(result).toHaveLength(29);
    expect(result[0]).toBe("2026-02-20");
    expect(result[28]).toBe("2026-03-20");
  });

  test("stops at the last day of the Jalali month when browsing mid-month", () => {
    const result = getAvailableDatesInMonth({
      browsingDate: new Date(2026, 11, 1),
      minDate: farInThePast,
      system: "persian",
    });

    expect(result[0]).toBe("2026-12-01");
    expect(result[result.length - 1]).toBe("2026-12-21");
  });

  test("intersects with included dates", () => {
    const result = getAvailableDatesInMonth({
      browsingDate: new Date(2026, 10, 22),
      minDate: farInThePast,
      includedDates: ["2026-11-30", "2026-12-22"],
      system: "persian",
    });

    expect(result).toEqual(["2026-11-30"]);
  });

  test("defaults to the Gregorian month", () => {
    const result = getAvailableDatesInMonth({
      browsingDate: new Date(2026, 11, 1),
      minDate: farInThePast,
    });

    expect(result).toHaveLength(31);
    expect(result[30]).toBe("2026-12-31");
  });
});
