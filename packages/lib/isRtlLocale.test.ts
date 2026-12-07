import { describe, expect, it } from "vitest";

import { isRtlLocale } from "./isRtlLocale";

describe("isRtlLocale", () => {
  it.each(["fa", "fa-IR", "ar", "he", "iw", "ur", "ar_EG"])("returns true for %s", (locale) => {
    expect(isRtlLocale(locale)).toBe(true);
  });

  it.each(["en", "en-US", "de", "zh-CN"])("returns false for %s", (locale) => {
    expect(isRtlLocale(locale)).toBe(false);
  });

  it.each([undefined, null, ""])("returns false for %j", (locale) => {
    expect(isRtlLocale(locale)).toBe(false);
  });

  it("is case-insensitive", () => {
    expect(isRtlLocale("FA-ir")).toBe(true);
  });
});
