import { describe, expect, it } from "vitest";

import { validateLocale } from "./validateLocale";

const kinds = (issues: { kind: string }[]) => issues.map((issue) => issue.kind);
const keysOfKind = (issues: { key: string; kind: string }[], kind: string) =>
  issues.filter((issue) => issue.kind === kind).map((issue) => issue.key);

describe("validateLocale", () => {
  it("reports no issues for a clean translation", () => {
    const result = validateLocale({ greeting: "Hello {{name}}" }, { greeting: "سلام {{name}}" });

    expect(result.errors).toEqual([]);
    expect(result.warnings).toEqual([]);
    expect(result.coverage).toEqual({ total: 1, translated: 1, percent: 100 });
  });

  describe("input shape", () => {
    it("throws a descriptive error when a locale file is not a JSON object", () => {
      expect(() => validateLocale({ a: "A" }, ["not", "an", "object"])).toThrow(/target/);
      expect(() => validateLocale(null, { a: "A" })).toThrow(/en/);
    });
  });

  describe("missing keys", () => {
    const en = { a: "A", b: "B" };
    const target = { a: "الف" };

    it("reports missing keys as errors in strict mode, which is the default", () => {
      const result = validateLocale(en, target);

      expect(keysOfKind(result.errors, "missing")).toEqual(["b"]);
    });

    it("does not report missing keys as issues in non-strict mode", () => {
      const result = validateLocale(en, target, { strict: false });

      expect(result.errors).toEqual([]);
      expect(result.warnings).toEqual([]);
      expect(result.coverage).toEqual({ total: 2, translated: 1, percent: 50 });
    });
  });

  describe("extra keys", () => {
    it("reports keys that are absent from English as errors even in non-strict mode", () => {
      const result = validateLocale({ a: "A" }, { a: "الف", stray: "اضافی" }, { strict: false });

      expect(result.errors).toEqual([expect.objectContaining({ key: "stray", kind: "extra" })]);
    });
  });

  describe("value types", () => {
    it("reports non-string values where English has a string", () => {
      const result = validateLocale({ a: "A", b: "B", c: "C" }, { a: 5, b: null, c: ["x"] });

      expect(keysOfKind(result.errors, "type").sort()).toEqual(["a", "b", "c"]);
      expect(result.coverage.translated).toBe(0);
    });
  });

  describe("empty values", () => {
    it("reports empty and whitespace-only values and excludes them from coverage", () => {
      const result = validateLocale({ a: "A", b: "B", c: "C" }, { a: "", b: "  \n", c: "ث" });

      expect(keysOfKind(result.errors, "empty").sort()).toEqual(["a", "b"]);
      expect(result.coverage).toEqual({ total: 3, translated: 1, percent: 33.33 });
    });
  });

  describe("nested keys", () => {
    const en = { audit: { created: "Booked with {{host}}", cancelled: "Cancelled" }, top: "Top" };

    it("flattens nested objects into dotted paths", () => {
      const result = validateLocale(en, { audit: { created: "رزرو با {{host}}" }, top: "بالا" });

      expect(keysOfKind(result.errors, "missing")).toEqual(["audit.cancelled"]);
      expect(result.coverage).toEqual({ total: 3, translated: 2, percent: 66.67 });
    });

    it("applies value checks using the dotted path as the key", () => {
      const result = validateLocale(en, {
        audit: { created: "رزرو با {{guest}}", cancelled: "لغو شد" },
        top: "بالا",
        extra: { deep: "x" },
      });

      expect(result.errors).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ key: "audit.created", kind: "placeholder" }),
          expect.objectContaining({ key: "extra.deep", kind: "extra" }),
        ])
      );
    });
  });

  describe("placeholders", () => {
    it("accepts reordered placeholders", () => {
      const result = validateLocale(
        { a: "{{count}} bookings for {{name}}" },
        { a: "{{name}} دارای {{count}} رزرو است" }
      );

      expect(result.errors).toEqual([]);
    });

    it("reports a missing placeholder", () => {
      const result = validateLocale({ a: "Hi {{name}}" }, { a: "سلام" });

      expect(result.errors).toEqual([expect.objectContaining({ key: "a", kind: "placeholder" })]);
    });

    it("reports a renamed or translated placeholder", () => {
      const result = validateLocale({ a: "Hi {{name}}" }, { a: "سلام {{نام}}" });

      expect(kinds(result.errors)).toEqual(["placeholder"]);
    });

    it("compares placeholders as a multiset", () => {
      const result = validateLocale({ a: "{{x}} and {{x}}" }, { a: "{{x}}" });

      expect(kinds(result.errors)).toEqual(["placeholder"]);
    });

    it("treats the unescaped {{- var}} form as a placeholder and normalizes whitespace", () => {
      const ok = validateLocale({ a: "Link {{- url}}" }, { a: "پیوند {{-url}}" });
      const missing = validateLocale({ a: "Link {{- url}}" }, { a: "پیوند" });

      expect(ok.errors).toEqual([]);
      expect(kinds(missing.errors)).toEqual(["placeholder"]);
    });

    it("distinguishes {{- var}} from {{var}}", () => {
      const result = validateLocale({ a: "Link {{- url}}" }, { a: "پیوند {{url}}" });

      expect(kinds(result.errors)).toEqual(["placeholder"]);
    });

    it("handles {{var, format}} placeholders", () => {
      const ok = validateLocale(
        { a: "{{amount, currency}} fee" },
        { a: "کارمزد {{ amount , currency }}" }
      );
      const changed = validateLocale({ a: "{{amount, currency}} fee" }, { a: "کارمزد {{amount}}" });

      expect(ok.errors).toEqual([]);
      expect(kinds(changed.errors)).toEqual(["placeholder"]);
    });
  });

  describe("tags", () => {
    it("accepts numbered Trans tags that are moved around", () => {
      const result = validateLocale(
        { a: "Click <0>here</0> or <1>there</1>" },
        { a: "<1>آنجا</1> یا <0>اینجا</0> را بزنید" }
      );

      expect(result.errors).toEqual([]);
    });

    it("reports a missing closing Trans tag", () => {
      const result = validateLocale({ a: "Click <0>here</0>" }, { a: "<0>اینجا را بزنید" });

      expect(result.errors).toEqual([expect.objectContaining({ key: "a", kind: "tag" })]);
    });

    it("reports a missing html tag", () => {
      const result = validateLocale({ a: "This is <strong>bold</strong>" }, { a: "این پررنگ است" });

      expect(kinds(result.errors)).toEqual(["tag"]);
    });

    it("treats self-closing variants as the same tag", () => {
      const spaced = validateLocale({ a: "Line<br/>break" }, { a: "خط<br />شکست" });
      const numbered = validateLocale({ a: "A <0/> B" }, { a: "ب <0 /> الف" });

      expect(spaced.errors).toEqual([]);
      expect(numbered.errors).toEqual([]);
    });

    it("compares anchor tags by name only", () => {
      const result = validateLocale(
        { a: '<a href="https://cal.com">Docs</a>' },
        { a: '<a href="https://cal.com/fa" target="_blank">مستندات</a>' }
      );

      expect(result.errors).toEqual([]);
    });

    it("does not mistake angle-bracketed text for a tag", () => {
      const result = validateLocale({ a: "Mail <john@example.com>" }, { a: "ایمیل <john@example.com>" });

      expect(result.errors).toEqual([]);
    });
  });

  describe("nesting tokens", () => {
    it("accepts preserved $t(key) tokens in a different position", () => {
      const result = validateLocale(
        { a: "$t(hey_there) {{name}}, welcome" },
        { a: "{{name}}، خوش آمدید $t(hey_there)" }
      );

      expect(result.errors).toEqual([]);
    });

    it("reports a dropped nesting token", () => {
      const result = validateLocale({ a: "$t(hey_there) {{name}}" }, { a: "سلام {{name}}" });

      expect(result.errors).toEqual([expect.objectContaining({ key: "a", kind: "nesting" })]);
    });

    it("reports a translated or altered nesting key", () => {
      const result = validateLocale({ a: "$t(hey_there) Bob" }, { a: "$t(سلام) باب" });

      expect(kinds(result.errors)).toEqual(["nesting"]);
    });

    it("compares nesting tokens with options exactly, ignoring only whitespace runs", () => {
      const en = { a: "$t(key, {\"count\": 2}) x" };

      expect(validateLocale(en, { a: "$t(key,  {\"count\": 2}) ایکس" }).errors).toEqual([]);
      expect(kinds(validateLocale(en, { a: "$t(key, {\"count\": 3}) ایکس" }).errors)).toEqual(["nesting"]);
    });

    it("compares nesting tokens as a multiset", () => {
      const result = validateLocale({ a: "$t(k) and $t(k)" }, { a: "$t(k)" });

      expect(kinds(result.errors)).toEqual(["nesting"]);
    });
  });

  describe("single-brace variables", () => {
    it("accepts preserved variables in a different order", () => {
      const result = validateLocale(
        { a: "{Event type title} between {Organiser} and {Scheduler}" },
        { a: "{Scheduler} و {Organiser}: {Event type title}" }
      );

      expect(result.errors).toEqual([]);
    });

    it("reports a translated variable name", () => {
      const result = validateLocale({ a: "{Scheduler}" }, { a: "{برنامه‌ریز}" });

      expect(result.errors).toEqual([expect.objectContaining({ key: "a", kind: "variable" })]);
    });

    it("reports a dropped variable", () => {
      const result = validateLocale({ a: "{Organiser} meeting" }, { a: "جلسه" });

      expect(kinds(result.errors)).toEqual(["variable"]);
    });

    it("does not treat {{double}} placeholders or lowercase braces as variables", () => {
      const result = validateLocale({ a: "{{Name}} {lower}" }, { a: "{{Name}} {other}" });

      expect(result.errors).toEqual([]);
    });

    it("does not report preserved variables or nesting tokens as untranslated words", () => {
      const result = validateLocale(
        { a: "{Event type title}", b: "$t(hey_there)" },
        { a: "{Event type title}", b: "$t(hey_there)" }
      );

      expect(result.warnings).toEqual([]);
    });
  });

  describe("plural forms", () => {
    const en = { day_one: "{{count}} day", day_other: "{{count}} days" };

    it("reports a target that has only one of the plural pair", () => {
      const result = validateLocale(en, { day_other: "{{count}} روز" }, { strict: false });

      expect(result.errors).toEqual([expect.objectContaining({ key: "day_one", kind: "plural" })]);
    });

    it("does not also report the missing half as missing in strict mode", () => {
      const result = validateLocale(en, { day_one: "{{count}} روز" });

      expect(kinds(result.errors)).toEqual(["plural"]);
    });

    it("accepts a complete pair", () => {
      const result = validateLocale(en, { day_one: "{{count}} روز", day_other: "{{count}} روز" });

      expect(result.errors).toEqual([]);
    });

    it("is silent about a pair that is absent in non-strict mode", () => {
      expect(validateLocale(en, {}, { strict: false }).errors).toEqual([]);
    });

    it("reports both halves as missing in strict mode when the pair is absent", () => {
      expect(keysOfKind(validateLocale(en, {}).errors, "missing")).toEqual(["day_one", "day_other"]);
    });
  });

  describe("untranslated warnings", () => {
    it("warns when a value is identical to English and contains Latin words", () => {
      const result = validateLocale({ a: "Save changes" }, { a: "Save changes" });

      expect(result.warnings).toEqual([expect.objectContaining({ key: "a", kind: "untranslated" })]);
      expect(result.errors).toEqual([]);
    });

    it("ignores text that is only placeholders, tags or short tokens", () => {
      const result = validateLocale(
        { a: "{{count}}", b: "<0>{{name}}</0>", c: "OK", d: "1:1" },
        { a: "{{count}}", b: "<0>{{name}}</0>", c: "OK", d: "1:1" }
      );

      expect(result.warnings).toEqual([]);
    });

    it("ignores values made only of allowlisted brand terms", () => {
      const brands = ["Cal.diy", "Google", "Zoom", "Office 365", "Microsoft Teams", "API", "iCloud"];
      const en = Object.fromEntries(brands.map((brand, index) => [`k${index}`, brand]));

      expect(validateLocale(en, en).warnings).toEqual([]);
    });

    it("still warns when brand terms are mixed with untranslated words", () => {
      const result = validateLocale({ a: "Connect Google" }, { a: "Connect Google" });

      expect(kinds(result.warnings)).toEqual(["untranslated"]);
    });

    it("does not warn when the value differs from English", () => {
      const result = validateLocale({ a: "Save changes" }, { a: "ذخیره تغییرات" });

      expect(result.warnings).toEqual([]);
    });
  });

  describe("Arabic characters in Persian", () => {
    it("warns about Arabic yeh and kaf when the locale is fa", () => {
      const result = validateLocale(
        { a: "Books", b: "Keys" },
        { a: "كتاب", b: "کلید ي" },
        { locale: "fa" }
      );

      expect(keysOfKind(result.warnings, "arabic-chars").sort()).toEqual(["a", "b"]);
      expect(result.errors).toEqual([]);
    });

    it("accepts the Persian forms", () => {
      const result = validateLocale({ a: "Books" }, { a: "کتاب" }, { locale: "fa" });

      expect(result.warnings).toEqual([]);
    });

    it("does not apply to other locales", () => {
      const result = validateLocale({ a: "Books" }, { a: "كتاب" }, { locale: "ar" });

      expect(result.warnings).toEqual([]);
    });
  });

  describe("coverage", () => {
    it("rounds the percentage to two decimals and handles an empty English file", () => {
      expect(validateLocale({}, {}).coverage).toEqual({ total: 0, translated: 0, percent: 0 });
      expect(validateLocale({ a: "A", b: "B", c: "C" }, { a: "ا" }, { strict: false }).coverage).toEqual({
        total: 3,
        translated: 1,
        percent: 33.33,
      });
    });
  });
});
