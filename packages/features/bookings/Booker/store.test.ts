import dayjs from "@calcom/dayjs";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createBookerStore, formatMonthParam } from "./store";

describe("formatMonthParam", () => {
  it("keeps the YYYY-MM format for the Gregorian calendar", () => {
    expect(formatMonthParam(dayjs("2026-12-09"), "gregory")).toBe("2026-12");
  });

  it("writes the Gregorian date of the first day of the Jalali month", () => {
    // 2026-12-09 is 18 Azar 1405, and Azar starts on 2026-11-22.
    expect(formatMonthParam(dayjs("2026-12-09"), "persian")).toBe("2026-11-22");
    expect(formatMonthParam(dayjs("2026-12-22"), "persian")).toBe("2026-12-22");
  });
});

describe("Booker store month state", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-09T10:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("initial month", () => {
    it("is the current Gregorian month by default", () => {
      expect(createBookerStore().getState().month).toBe("2026-12");
    });

    it("is the first day of the current Jalali month in the persian calendar", () => {
      expect(createBookerStore("persian").getState().month).toBe("2026-11-22");
    });
  });

  describe("linked month and date", () => {
    const originalUrl = window.location.href;

    afterEach(() => {
      window.history.replaceState(null, "", originalUrl);
    });

    it("opens the selected Jalali month for a legacy Gregorian month link", () => {
      window.history.replaceState(null, "", "?month=2026-12&date=2026-12-25");

      expect(createBookerStore("persian").getState().month).toBe("2026-12-22");
      expect(createBookerStore("gregory").getState().month).toBe("2026-12");
    });

    it("uses the first day of a legacy month link when no date is supplied", () => {
      window.history.replaceState(null, "", "?month=2026-12");

      expect(createBookerStore("persian").getState().month).toBe("2026-11-22");
    });

    it("keeps an explicit Jalali month when both month and date are present", () => {
      window.history.replaceState(null, "", "?month=2026-11-22&date=2026-12-25");

      expect(createBookerStore("persian").getState().month).toBe("2026-11-22");
    });

    it("preserves a date-only link when switching to the Persian calendar", () => {
      window.history.replaceState(null, "", "?date=2026-12-25");
      const store = createBookerStore("gregory");

      store.getState().setCalendarSystem("persian");

      expect(store.getState().month).toBe("2026-12-22");
    });

    it("preserves the selected date's Gregorian month when switching from Persian", () => {
      window.history.replaceState(null, "", "?month=2026-12&date=2026-12-09");
      const store = createBookerStore("persian");
      expect(store.getState().month).toBe("2026-11-22");

      store.getState().setCalendarSystem("gregory");

      expect(store.getState().month).toBe("2026-12");
    });

    it("keeps the linked date's month when the locale changes after initializing the store", () => {
      window.history.replaceState(null, "", "?month=2026-12&date=2026-12-25");
      const store = createBookerStore("gregory");

      store.getState().setCalendarSystem("persian");

      expect(store.getState().month).toBe("2026-12-22");
      expect(new URLSearchParams(window.location.search).get("month")).toBe("2026-12-22");

      store.getState().setCalendarSystem("gregory");

      expect(store.getState().month).toBe("2026-12");
      expect(new URLSearchParams(window.location.search).get("month")).toBe("2026-12");
    });
  });

  describe("setCalendarSystem", () => {
    it("re-normalizes the month when the calendar changes", () => {
      const store = createBookerStore("gregory");
      store.getState().setCalendarSystem("persian");

      expect(store.getState().calendarSystem).toBe("persian");
      expect(store.getState().month).toBe("2026-11-22");

      store.getState().setCalendarSystem("gregory");
      expect(store.getState().calendarSystem).toBe("gregory");
      expect(store.getState().month).toBe("2026-11");
    });

    it("keeps the month the user navigated to", () => {
      const store = createBookerStore("gregory");
      store.setState({ month: "2027-03" });
      store.getState().setCalendarSystem("persian");

      // 2027-03-01 is 10 Esfand 1405, and Esfand starts on 2027-02-20.
      expect(store.getState().month).toBe("2027-02-20");
    });

    it("does nothing when the calendar is unchanged", () => {
      const store = createBookerStore("gregory");
      store.setState({ month: "2027-03" });
      store.getState().setCalendarSystem("gregory");

      expect(store.getState().month).toBe("2027-03");
    });
  });

  describe("setSelectedDate in the persian calendar", () => {
    const setup = ({ selectedDate, month }: { selectedDate: string; month: string }) => {
      const store = createBookerStore("persian");
      store.setState({ selectedDate, month });
      return store;
    };

    it("switches month when the Jalali month changes inside one Gregorian month", () => {
      // 2026-11-20 is 29 Aban and 2026-11-25 is 4 Azar, both in November.
      const store = setup({ selectedDate: "2026-11-20", month: "2026-10-23" });

      store.getState().setSelectedDate({ date: "2026-11-25" });

      expect(store.getState().month).toBe("2026-11-22");
    });

    it("keeps the month when the Jalali month is the same across a Gregorian month change", () => {
      // 2026-11-25 is 4 Azar and 2026-12-10 is 19 Azar.
      const store = setup({ selectedDate: "2026-11-25", month: "2026-11-22" });

      store.getState().setSelectedDate({ date: "2026-12-10" });

      expect(store.getState().month).toBe("2026-11-22");
    });

    it("switches month on the first day of the next Jalali month", () => {
      const store = setup({ selectedDate: "2026-12-21", month: "2026-11-22" });

      store.getState().setSelectedDate({ date: "2026-12-22" });

      expect(store.getState().month).toBe("2026-12-22");
    });

    it("does not switch month when preventMonthSwitching is set", () => {
      const store = setup({ selectedDate: "2026-12-21", month: "2026-11-22" });

      store.getState().setSelectedDate({ date: "2026-12-22", preventMonthSwitching: true });

      expect(store.getState().month).toBe("2026-11-22");
    });

    it("moves the month with addToSelectedDate", () => {
      const store = setup({ selectedDate: "2026-12-21", month: "2026-11-22" });

      store.getState().addToSelectedDate(1);

      expect(store.getState().selectedDate).toBe("2026-12-22");
      expect(store.getState().month).toBe("2026-12-22");
    });
  });

  describe("setSelectedDate in the Gregorian calendar", () => {
    it("switches month when the Gregorian month changes", () => {
      const store = createBookerStore();
      store.setState({ selectedDate: "2026-11-25", month: "2026-11" });

      store.getState().setSelectedDate({ date: "2026-12-10" });

      expect(store.getState().month).toBe("2026-12");
    });

    it("keeps the month inside the same Gregorian month", () => {
      const store = createBookerStore();
      store.setState({ selectedDate: "2026-11-20", month: "2026-11" });

      store.getState().setSelectedDate({ date: "2026-11-25" });

      expect(store.getState().month).toBe("2026-11");
    });
  });
});
