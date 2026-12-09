import { describe, expect, it, vi } from "vitest";

import "@calcom/dayjs/locales";

import {
  formatDateTime,
  formatDateTimeRange,
  formatTimeOfDay,
  formatWeekday,
  getWeekdayNames,
} from "./dateTimeFormatter";

describe("dateTimeFormatter", () => {
  describe("formatDateTime", () => {
    describe("supported locales (Intl path)", () => {
      it("formats full date style in English", () => {
        const date = new Date("2025-12-01T10:30:00Z");

        const result = formatDateTime(date, {
          locale: "en-US",
          timeZone: "UTC",
          dateStyle: "full",
        });

        // Validate actual content
        expect(result).toContain("Monday");
        expect(result).toContain("December");
        expect(result).toContain("1");
        expect(result).toContain("2025");
      });

      it("formats time with 12h format", () => {
        const date = new Date("2025-12-01T14:30:00Z");

        const result = formatDateTime(date, {
          locale: "en-US",
          timeZone: "UTC",
          timeStyle: "short",
          hour12: true,
        });

        expect(result).toMatch(/2:30\s*PM/);
      });

      it("formats month only", () => {
        const date = new Date("2025-12-01T10:30:00Z");

        const result = formatDateTime(date, {
          locale: "en-US",
          month: "long",
        });

        expect(result).toBe("December");
      });
    });

    describe("unsupported locales (dayjs fallback)", () => {
      it("formats Icelandic date correctly", () => {
        const date = new Date("2025-12-01T10:30:00Z");

        const result = formatDateTime(date, {
          locale: "is",
          dateStyle: "long",
        });

        // Validate Icelandic content
        expect(result).toMatch(/desember/i); // December in Icelandic
        expect(result).toContain("1");
        expect(result).toContain("2025");
      });

      it("formats Lithuanian date correctly", () => {
        const date = new Date("2025-12-01T10:30:00Z");

        const result = formatDateTime(date, {
          locale: "lt",
          dateStyle: "long",
        });

        // Validate Lithuanian content
        expect(result).toMatch(/gruod/i); // December in Lithuanian
        expect(result).toContain("1");
        expect(result).toContain("2025");
      });

      it("formats Norwegian Bokmål date correctly", () => {
        const date = new Date("2025-12-01T10:30:00Z");

        const result = formatDateTime(date, {
          locale: "nb",
          dateStyle: "long",
        });

        // Validate Norwegian content
        expect(result).toMatch(/desember/i); // December in Norwegian
        expect(result).toContain("1");
        expect(result).toContain("2025");
      });

      it("formats month-only in Icelandic", () => {
        const date = new Date("2025-12-01T10:30:00Z");

        const result = formatDateTime(date, {
          locale: "is",
          month: "long",
        });

        expect(result).toMatch(/desember/i);
      });

      it("formats narrow month (first character)", () => {
        const date = new Date("2025-12-01T10:30:00Z");

        const result = formatDateTime(date, {
          locale: "is",
          month: "narrow",
        });

        expect(result).toHaveLength(1);
      });

      it("formats time with 12h format in Icelandic", () => {
        const date = new Date("2025-12-01T14:30:00Z");

        const result = formatDateTime(date, {
          locale: "is",
          timeStyle: "short",
          hour12: true,
        });

        expect(result).toMatch(/2:30/);
        expect(result).toMatch(/(PM|e\.h\.)/i); // English PM or Icelandic "eftir hádegi"
      });

      it("formats combined date and time", () => {
        const date = new Date("2025-12-01T14:30:00Z");

        const result = formatDateTime(date, {
          locale: "is",
          dateStyle: "medium",
          timeStyle: "short",
          hour12: false,
        });

        expect(result).toContain("1");
        expect(result).toMatch(/14:30/);
      });
    });
  });

  describe("formatDateTimeRange", () => {
    describe("supported locales", () => {
      it("formats time range on same day", () => {
        const startDate = new Date("2025-12-01T10:30:00Z");
        const endDate = new Date("2025-12-01T11:30:00Z");

        const result = formatDateTimeRange(startDate, endDate, {
          locale: "en-US",
          timeZone: "UTC",
          timeStyle: "short",
        });

        expect(result).toMatch(/10:30/);
        expect(result).toMatch(/11:30/);
      });

      it("formats date range across different days", () => {
        const startDate = new Date("2025-12-01T10:30:00Z");
        const endDate = new Date("2025-12-02T11:30:00Z");

        const result = formatDateTimeRange(startDate, endDate, {
          locale: "en-US",
          timeZone: "UTC",
          dateStyle: "short",
        });

        expect(result).toContain("12/1");
        expect(result).toContain("12/2");
      });
    });

    describe("unsupported locales (dayjs fallback)", () => {
      it("formats time range in Icelandic", () => {
        const startDate = new Date("2025-12-01T10:30:00Z");
        const endDate = new Date("2025-12-01T11:30:00Z");

        const result = formatDateTimeRange(startDate, endDate, {
          locale: "is",
          timeZone: "UTC",
          timeStyle: "short",
          hour12: false,
        });

        expect(result).toContain("10:30");
        expect(result).toContain("11:30");
        expect(result).toContain("–"); // En dash separator
      });

      it("formats date range in Lithuanian", () => {
        const startDate = new Date("2025-12-01T10:30:00Z");
        const endDate = new Date("2025-12-02T10:30:00Z");

        const result = formatDateTimeRange(startDate, endDate, {
          locale: "lt",
          dateStyle: "medium",
        });

        expect(result).toContain("–");
        expect(result).toContain("1");
        expect(result).toContain("2");
      });
    });
  });

  describe("formatWeekday", () => {
    describe("supported locales", () => {
      it("formats long weekday names in English", () => {
        expect(formatWeekday("en-US", 0, "long")).toBe("Sunday");
        expect(formatWeekday("en-US", 1, "long")).toBe("Monday");
        expect(formatWeekday("en-US", 6, "long")).toBe("Saturday");
      });

      it("formats short weekday names in English", () => {
        expect(formatWeekday("en-US", 0, "short")).toBe("Sun");
        expect(formatWeekday("en-US", 1, "short")).toBe("Mon");
      });
    });

    describe("unsupported locales (dayjs fallback)", () => {
      it("formats long weekday names in Icelandic", () => {
        const monday = formatWeekday("is", 1, "long");
        expect(monday).toMatch(/mánudagur/i);
      });

      it("formats short weekday names in Icelandic", () => {
        const monday = formatWeekday("is", 1, "short");
        expect(monday).toMatch(/mán/i);
      });

      it("formats weekdays in Lithuanian", () => {
        const monday = formatWeekday("lt", 1, "long");
        expect(monday).toMatch(/pirmadienis/i); // Monday in Lithuanian
      });

      it("formats weekdays in Norwegian Bokmål", () => {
        const monday = formatWeekday("nb", 1, "long");
        expect(monday).toMatch(/mandag/i); // Monday in Norwegian
      });
    });
  });

  describe("getWeekdayNames", () => {
    it("returns 7 weekday names starting Sunday by default", () => {
      const result = getWeekdayNames("en-US");

      expect(result).toHaveLength(7);
      expect(result[0]).toBe("Sunday");
      expect(result[1]).toBe("Monday");
      expect(result[6]).toBe("Saturday");
    });

    it("supports narrow names, which Persian calendars use as column headers", () => {
      const result = getWeekdayNames("fa", 6, "narrow");

      expect(result).toEqual(["ش", "ی", "د", "س", "چ", "پ", "ج"]);
    });

    it("supports custom week start (Monday)", () => {
      const result = getWeekdayNames("en-US", 1);

      expect(result).toHaveLength(7);
      expect(result[0]).toBe("Monday");
      expect(result[6]).toBe("Sunday");
    });

    it("supports short format", () => {
      const result = getWeekdayNames("en-US", 0, "short");

      expect(result).toHaveLength(7);
      expect(result[0]).toBe("Sun");
      expect(result[1]).toBe("Mon");
    });

    it("returns Icelandic weekday names", () => {
      const result = getWeekdayNames("is", 0, "long");

      expect(result).toHaveLength(7);
      // Validate at least one Icelandic weekday
      expect(result.some((day) => day.match(/dagur$/i))).toBe(true);
    });
  });

  describe("timezone handling", () => {
    it("formats in UTC correctly for both Intl and dayjs paths", () => {
      const date = new Date("2025-12-01T10:30:00Z");

      // Intl path (supported locale)
      const intlResult = formatDateTime(date, {
        locale: "en",
        timeZone: "UTC",
        timeStyle: "short",
        hour12: false,
      });
      expect(intlResult).toContain("10:30");

      // Dayjs path (unsupported locale)
      const dayjsResult = formatDateTime(date, {
        locale: "is",
        timeZone: "UTC",
        timeStyle: "short",
        hour12: false,
      });
      expect(dayjsResult).toContain("10:30");
    });

    it("applies Tokyo timezone offset correctly", () => {
      const date = new Date("2025-12-01T10:30:00Z");

      // Intl path
      const intlResult = formatDateTime(date, {
        locale: "en",
        timeZone: "Asia/Tokyo",
        timeStyle: "short",
        hour12: false,
      });
      expect(intlResult).toContain("19:30"); // UTC+9

      // Test timezone respect in dayjs fallback
      const dayjsResult = formatDateTime(date, {
        locale: "is",
        timeZone: "Asia/Tokyo",
        timeStyle: "short",
        hour12: false,
      });
      expect(dayjsResult).toContain("19:30"); // UTC+9
    });

    it("handles day boundary crossing with timezone offset", () => {
      const date = new Date("2025-12-01T20:30:00Z");

      const result = formatDateTime(date, {
        locale: "is",
        timeZone: "Asia/Tokyo",
        dateStyle: "short",
        timeStyle: "short",
        hour12: false,
      });
      // 20:30 UTC + 9h = 05:30 next day
      expect(result).toContain("05:30");
      expect(result).toContain("2"); // December 2nd
    });
  });
  describe("calendar option", () => {
    const date = new Date("2026-12-08T12:00:00Z");

    it("renders fa in the Jalali calendar by default", () => {
      const defaultMonth = formatDateTime(date, { locale: "fa", month: "long" });

      expect(defaultMonth).toBe("آذر");
      expect(defaultMonth).toBe(
        new Intl.DateTimeFormat("fa", { month: "long", calendar: "persian" }).format(date)
      );
    });

    it("lets an explicit calendar win over the fa default", () => {
      expect(formatDateTime(date, { locale: "fa", month: "long", calendar: "gregory" })).toBe("دسامبر");
    });

    it("does not change the output for Gregorian locales", () => {
      expect(formatDateTime(date, { locale: "en", month: "long", calendar: "gregory" })).toBe(
        formatDateTime(date, { locale: "en", month: "long" })
      );
    });
  });

  describe("fa locale", () => {
    const date = new Date("2026-12-08T10:30:00Z");

    it("formats full dates in the Jalali calendar with Persian digits", () => {
      const result = formatDateTime(date, { locale: "fa", timeZone: "UTC", dateStyle: "full" });

      expect(result).toContain("آذر");
      expect(result).toContain("۱۷");
      expect(result).toContain("۱۴۰۵");
      expect(result).not.toContain("دسامبر");
      expect(result).not.toMatch(/[0-9]/);
    });

    it("formats fa-IR the same way", () => {
      expect(formatDateTime(date, { locale: "fa-IR", timeZone: "UTC", dateStyle: "long" })).toBe(
        formatDateTime(date, { locale: "fa", timeZone: "UTC", dateStyle: "long" })
      );
    });

    it("formats times with Persian digits", () => {
      expect(formatDateTime(date, { locale: "fa", timeZone: "UTC", timeStyle: "short" })).toBe("۱۰:۳۰");
    });

    it("formats date ranges in the Jalali calendar", () => {
      const end = new Date("2026-12-08T11:00:00Z");
      const result = formatDateTimeRange(date, end, { locale: "fa", timeZone: "UTC", dateStyle: "full" });

      expect(result).toContain("آذر");
      expect(result).not.toContain("دسامبر");
    });

    it("keeps ar output unchanged", () => {
      const options = { timeZone: "UTC", dateStyle: "full" } as const;

      expect(formatDateTime(date, { locale: "ar", ...options })).toBe(
        new Intl.DateTimeFormat("ar", options).format(date)
      );
    });

    it("keeps en output unchanged", () => {
      expect(formatDateTime(date, { locale: "en", timeZone: "UTC", dateStyle: "long" })).toBe(
        "December 8, 2026"
      );
    });
  });

  describe("year option", () => {
    it("formats only the year", () => {
      expect(formatDateTime(new Date(2026, 11, 6), { locale: "en", year: "numeric" })).toBe("2026");
    });

    it("formats the year in the Persian calendar when the locale asks for it", () => {
      expect(formatDateTime(new Date(2026, 11, 6), { locale: "fa-u-ca-persian", year: "numeric" })).toBe(
        "۱۴۰۵"
      );
    });
  });

  describe("formatTimeOfDay", () => {
    it("formats 12h time in English", () => {
      expect(formatTimeOfDay(9, 0, { locale: "en", hour12: true })).toMatch(/^9:00\s?AM$/);
      expect(formatTimeOfDay(15, 30, { locale: "en", hour12: true })).toMatch(/^3:30\s?PM$/);
    });

    it("formats 24h time in English", () => {
      expect(formatTimeOfDay(9, 5, { locale: "en", hour12: false })).toBe("09:05");
    });

    it("uses Persian digits and a Persian day period in fa", () => {
      const result = formatTimeOfDay(15, 0, { locale: "fa", hour12: true });
      expect(result).toContain("۳:۰۰");
      expect(result).not.toMatch(/[A-Za-z0-9]/);
    });

    it("uses Persian digits for 24h time in fa", () => {
      expect(formatTimeOfDay(21, 30, { locale: "fa", hour12: false })).toBe("۲۱:۳۰");
    });
  });
});

describe("natural Persian full date", () => {
  const start = new Date("2026-12-09T10:00:00Z");
  const end = new Date("2026-12-09T10:30:00Z");
  const nextDay = new Date("2026-12-10T11:00:00Z");
  const base = { locale: "fa", timeZone: "UTC" } as const;

  it("puts the weekday first and the year last", () => {
    expect(formatDateTime(start, { ...base, dateStyle: "full" })).toBe("چهارشنبه ۱۸ آذر ۱۴۰۵");
  });

  it("keeps the ICU joiner when a time style is added", () => {
    expect(formatDateTime(start, { ...base, dateStyle: "full", timeStyle: "short", hour12: false })).toBe(
      "چهارشنبه ۱۸ آذر ۱۴۰۵ ساعت ۱۰:۰۰"
    );
  });

  it("starts a same-day range with the natural date", () => {
    const range = formatDateTimeRange(start, end, { ...base, dateStyle: "full", timeStyle: "short" });
    expect(range.startsWith("چهارشنبه ۱۸ آذر ۱۴۰۵")).toBe(true);
    expect(range).toContain("تا");
  });

  it("formats each end of a cross-day range with its own weekday", () => {
    expect(
      formatDateTimeRange(start, nextDay, { ...base, dateStyle: "full", timeStyle: "short", hour12: false })
    ).toBe("چهارشنبه ۱۸ آذر ۱۴۰۵ ساعت ۱۰:۰۰ تا پنجشنبه ۱۹ آذر ۱۴۰۵ ساعت ۱۱:۰۰");
  });

  it("joins the ends with the literal ICU puts between two days", () => {
    const joiner = new Intl.DateTimeFormat("fa-u-ca-persian", { day: "numeric", timeZone: "UTC" })
      .formatRangeToParts(start, nextDay)
      .find((part) => part.type === "literal" && part.source === "shared")?.value;
    const options = { ...base, dateStyle: "full", timeStyle: "short", hour12: false } as const;

    expect(joiner).toBe(" تا ");
    expect(formatDateTimeRange(start, nextDay, options)).toBe(
      `${formatDateTime(start, options)}${joiner}${formatDateTime(nextDay, options)}`
    );
  });

  it("falls back to an en dash when ICU reports no shared literal", () => {
    const spy = vi
      .spyOn(Intl.DateTimeFormat.prototype, "formatRangeToParts")
      .mockReturnValue([{ type: "day", value: "1", source: "startRange" }]);
    // A locale spelling no other test uses, because the joiner is cached per locale string.
    const options = { locale: "fa-IR", timeZone: "UTC", dateStyle: "full" } as const;

    expect(formatDateTimeRange(start, nextDay, options)).toContain(" – ");
    spy.mockRestore();
  });

  it("never emits an ASCII comma", () => {
    const outputs = [
      formatDateTime(start, { ...base, dateStyle: "full", timeStyle: "short" }),
      formatDateTimeRange(start, end, { ...base, dateStyle: "full", timeStyle: "short" }),
      formatDateTimeRange(start, nextDay, { ...base, dateStyle: "full", timeStyle: "short" }),
    ];
    for (const output of outputs) expect(output).not.toContain(", ");
  });

  it("leaves fa with an explicit Gregorian calendar and en untouched", () => {
    expect(formatDateTime(start, { ...base, dateStyle: "full", calendar: "gregory" })).toBe(
      new Intl.DateTimeFormat("fa-u-ca-gregory", { dateStyle: "full", timeZone: "UTC" }).format(start)
    );
    expect(formatDateTime(start, { locale: "en", timeZone: "UTC", dateStyle: "full" })).toBe(
      "Wednesday, December 9, 2026"
    );
  });
});
