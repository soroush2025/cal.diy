import { describe, expect, it } from "vitest";
import { getCalendarSystem, isFarsi, localizeDigits, resolveIntlLocale } from "./intlLocale";

describe("resolveIntlLocale", () => {
  it("pins the Persian calendar for fa", () => {
    expect(resolveIntlLocale("fa")).toBe("fa-u-ca-persian");
    expect(resolveIntlLocale("fa-IR")).toBe("fa-IR-u-ca-persian");
  });

  it("normalizes underscore locales into a valid BCP 47 tag", () => {
    const resolved = resolveIntlLocale("fa_IR");
    expect(resolved).toBe("fa-IR-u-ca-persian");
    expect(() => new Intl.DateTimeFormat(resolved)).not.toThrow();
  });

  it("keeps an explicit unicode extension untouched", () => {
    expect(resolveIntlLocale("fa-u-ca-persian")).toBe("fa-u-ca-persian");
    expect(resolveIntlLocale("fa-u-ca-gregory")).toBe("fa-u-ca-gregory");
  });

  it("leaves other locales unchanged", () => {
    expect(resolveIntlLocale("en")).toBe("en");
    expect(resolveIntlLocale("ar")).toBe("ar");
    expect(resolveIntlLocale("fr-CA")).toBe("fr-CA");
  });

  it("passes undefined through so the runtime default is used", () => {
    expect(resolveIntlLocale(undefined)).toBeUndefined();
  });

  it("makes Intl render a Jalali date with Persian digits for fa", () => {
    const date = new Date("2026-12-08T10:30:00Z");
    const formatted = new Intl.DateTimeFormat(resolveIntlLocale("fa"), {
      dateStyle: "long",
      timeZone: "UTC",
    }).format(date);
    expect(formatted).toContain("آذر");
    expect(formatted).toContain("۱۴۰۵");
    expect(formatted).not.toContain("دسامبر");
  });

  it("does not change how ar renders", () => {
    const date = new Date("2026-12-08T10:30:00Z");
    const options: Intl.DateTimeFormatOptions = { dateStyle: "long", timeZone: "UTC" };
    expect(new Intl.DateTimeFormat(resolveIntlLocale("ar"), options).format(date)).toBe(
      new Intl.DateTimeFormat("ar", options).format(date)
    );
  });
});

describe("localizeDigits", () => {
  it("maps ASCII digits to Persian digits for fa", () => {
    expect(localizeDigits("09:30", "fa")).toBe("۰۹:۳۰");
    expect(localizeDigits("2026", "fa-IR")).toBe("۲۰۲۶");
    expect(localizeDigits("0123456789", "fa")).toBe("۰۱۲۳۴۵۶۷۸۹");
  });

  it("only touches digits", () => {
    expect(localizeDigits("30 دقیقه am", "fa")).toBe("۳۰ دقیقه am");
  });

  it("returns the text unchanged for other locales", () => {
    expect(localizeDigits("09:30", "en")).toBe("09:30");
    expect(localizeDigits("09:30", "ar")).toBe("09:30");
  });

  it("accepts numbers", () => {
    expect(localizeDigits(30, "fa")).toBe("۳۰");
    expect(localizeDigits(30, "en")).toBe("30");
  });

  it("is a no-op for an empty locale", () => {
    expect(localizeDigits("12", "")).toBe("12");
  });
});

describe("isFarsi", () => {
  it("matches fa with or without a region", () => {
    expect(isFarsi("fa")).toBe(true);
    expect(isFarsi("fa-IR")).toBe(true);
    expect(isFarsi("fa_IR")).toBe(true);
  });

  it("rejects other locales and empty values", () => {
    expect(isFarsi("en")).toBe(false);
    expect(isFarsi("ar")).toBe(false);
    expect(isFarsi(undefined)).toBe(false);
  });
});

describe("getCalendarSystem", () => {
  it("returns the Persian calendar for fa with or without a region", () => {
    expect(getCalendarSystem("fa")).toBe("persian");
    expect(getCalendarSystem("fa-IR")).toBe("persian");
    expect(getCalendarSystem("fa_IR")).toBe("persian");
  });

  it("returns the Gregorian calendar for every other locale", () => {
    expect(getCalendarSystem("en")).toBe("gregory");
    expect(getCalendarSystem("ar")).toBe("gregory");
    expect(getCalendarSystem(undefined)).toBe("gregory");
    expect(getCalendarSystem(null)).toBe("gregory");
  });
});
