import { describe, expect, it } from "vitest";

import { formatToLocalizedDate, formatToLocalizedTime } from "./index";

const date = new Date("2026-12-08T10:30:00Z");

describe("formatToLocalizedDate", () => {
  it("renders fa in the Gregorian calendar with Persian digits", () => {
    const result = formatToLocalizedDate(date, "fa", "full", "UTC");

    expect(result).toContain("دسامبر");
    expect(result).toContain("۲۰۲۶");
    expect(result).not.toContain("آذر");
  });

  it("keeps en unchanged", () => {
    expect(formatToLocalizedDate(date, "en", "long", "UTC")).toBe("December 8, 2026");
  });

  it("keeps ar unchanged", () => {
    expect(formatToLocalizedDate(date, "ar", "long", "UTC")).toBe(
      new Intl.DateTimeFormat("ar", { dateStyle: "long", timeZone: "UTC" }).format(date)
    );
  });

  it("falls back to the runtime default when no locale is given", () => {
    expect(formatToLocalizedDate(date, undefined, "long", "UTC")).toBe(
      new Intl.DateTimeFormat(undefined, { dateStyle: "long", timeZone: "UTC" }).format(date)
    );
  });
});

describe("formatToLocalizedTime", () => {
  it("renders fa times with Persian digits", () => {
    expect(formatToLocalizedTime({ date, locale: "fa", timeZone: "UTC" })).toBe("۱۰:۳۰");
  });
});
