import dayjs from "@calcom/dayjs";
import { describe, expect, it } from "vitest";
import { getEventSegmentForDay, gridCellToDateTime } from "./index";

const day = dayjs("2024-01-10T00:00:00");
const segment = (start: string, end: string, forDay = day) => {
  const result = getEventSegmentForDay({ start: new Date(start), end: new Date(end) }, forDay);
  return result && [result.start.format("YYYY-MM-DD HH:mm"), result.end.format("YYYY-MM-DD HH:mm")];
};

describe("getEventSegmentForDay", () => {
  it("returns an event within the day as is", () => {
    expect(segment("2024-01-10T09:00:00", "2024-01-10T10:00:00")).toEqual([
      "2024-01-10 09:00",
      "2024-01-10 10:00",
    ]);
  });

  it("returns null for events on other days", () => {
    expect(segment("2024-01-09T09:00:00", "2024-01-09T10:00:00")).toBeNull();
    expect(segment("2024-01-11T09:00:00", "2024-01-11T10:00:00")).toBeNull();
  });

  it("splits a multi-day event into one segment per day it covers", () => {
    const event = ["2024-01-09T14:00:00", "2024-01-11T16:00:00"] as const;

    expect(segment(...event, day.subtract(1, "day"))).toEqual(["2024-01-09 14:00", "2024-01-10 00:00"]);
    expect(segment(...event, day)).toEqual(["2024-01-10 00:00", "2024-01-11 00:00"]);
    expect(segment(...event, day.add(1, "day"))).toEqual(["2024-01-11 00:00", "2024-01-11 16:00"]);
    expect(segment(...event, day.add(2, "day"))).toBeNull();
  });

  it("doesn't spill an all-day event that ends at midnight into the next day", () => {
    const event = ["2024-01-10T00:00:00", "2024-01-11T00:00:00"] as const;

    expect(segment(...event, day)).toEqual(["2024-01-10 00:00", "2024-01-11 00:00"]);
    expect(segment(...event, day.add(1, "day"))).toBeNull();
  });

  it("splits events at midnight in the calendar timezone", () => {
    const event = { start: "2024-01-09T20:00:00Z", end: "2024-01-09T21:00:00Z" };
    const timezone = "Asia/Tehran";
    const yesterday = getEventSegmentForDay(event, day.subtract(1, "day"), timezone);
    const today = getEventSegmentForDay(event, day, timezone);

    expect(yesterday?.start.format("YYYY-MM-DD HH:mm")).toBe("2024-01-09 23:30");
    expect(yesterday?.end.format("YYYY-MM-DD HH:mm")).toBe("2024-01-10 00:00");
    expect(today?.start.format("YYYY-MM-DD HH:mm")).toBe("2024-01-10 00:00");
    expect(today?.end.format("YYYY-MM-DD HH:mm")).toBe("2024-01-10 00:30");
  });

  it("keeps events without a duration on the day they start", () => {
    expect(segment("2024-01-10T00:00:00", "2024-01-10T00:00:00")).toEqual([
      "2024-01-10 00:00",
      "2024-01-10 00:00",
    ]);
    expect(segment("2024-01-10T00:00:00", "2024-01-10T00:00:00", day.subtract(1, "day"))).toBeNull();
  });
});

describe("gridCellToDateTime", () => {
  it("keeps the visible day and resolves the offset at the cell's wall-clock time", () => {
    const cell = gridCellToDateTime({
      day: dayjs.utc("2026-03-08"),
      gridCellIdx: 1,
      totalGridCells: 4,
      selectionLength: 0,
      startHour: 9,
      timezone: "America/Los_Angeles",
    });

    expect(cell.format("YYYY-MM-DD HH:mm Z")).toBe("2026-03-08 09:15 -07:00");
    expect(cell.toISOString()).toBe("2026-03-08T16:15:00.000Z");
  });
});
