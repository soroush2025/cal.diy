import { describe, expect, it } from "vitest";
import { weekdayToWeekIndex } from "./index";

describe("weekdayToWeekIndex", () => {
  it("returns numbers from 0 to 6 as they are", () => {
    for (const weekday of [0, 1, 2, 3, 4, 5, 6]) {
      expect(weekdayToWeekIndex(weekday)).toBe(weekday);
    }
  });

  it("falls back to 0 for numbers outside the week", () => {
    expect(weekdayToWeekIndex(7)).toBe(0);
    expect(weekdayToWeekIndex(-1)).toBe(0);
  });

  it("maps weekday names to their index", () => {
    expect(weekdayToWeekIndex("Sunday")).toBe(0);
    expect(weekdayToWeekIndex("Monday")).toBe(1);
    expect(weekdayToWeekIndex("Saturday")).toBe(6);
  });

  it("falls back to 0 for unknown names and undefined", () => {
    expect(weekdayToWeekIndex("Someday")).toBe(0);
    expect(weekdayToWeekIndex(undefined)).toBe(0);
  });
});
