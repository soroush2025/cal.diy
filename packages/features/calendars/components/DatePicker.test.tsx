import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import dayjs from "@calcom/dayjs";
import type { CalendarSystem } from "@calcom/lib/jalali";

import { DatePicker, formatMonthOfDate, getWeekdayHeaderFormat } from "./DatePicker";

let language = "en";
let calendarSystem: CalendarSystem = "gregory";

vi.mock("@calcom/lib/intlLocale", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@calcom/lib/intlLocale")>()),
  getCalendarSystem: () => calendarSystem,
}));

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({
    t: (key: string) => key,
    i18n: { language },
    isLocaleReady: true,
  }),
}));

vi.mock("@calcom/features/bookings/Booker/BookerStoreProvider", () => ({
  useBookerStoreContext: (selector: (state: Record<string, unknown>) => unknown) =>
    selector({ layout: "month_view", bookingData: null, selectedDatesAndTimes: null }),
}));

vi.mock("@calcom/embed-core/embed-iframe", () => ({
  useEmbedStyles: () => ({}),
  useSlotsViewOnSmallScreen: () => false,
}));

vi.mock("./NoAvailabilityDialog", () => ({ default: () => null }));

const renderPicker = () =>
  render(
    <DatePicker
      onChange={vi.fn()}
      isBookingInPast={false}
      periodData={{
        periodStartDate: null,
        periodEndDate: null,
        periodCountCalendarDays: null,
        periodDays: null,
        periodType: "UNLIMITED",
      }}
      browsingDate={dayjs("2026-12-01")}
      minDate={dayjs("2026-12-01").toDate()}
      weekStart={0}
      includedDates={["2026-12-08"]}
    />
  );

describe("DatePicker digits", () => {
  beforeEach(() => {
    vi.setSystemTime(new Date("2026-12-02T10:00:00Z"));
  });

  afterEach(() => {
    language = "en";
    vi.useRealTimers();
  });

  it("shows Persian digits and the Gregorian month for fa", () => {
    language = "fa";
    renderPicker();

    const label = screen.getByTestId("selected-month-label");
    expect(label.textContent).toContain("دسامبر");
    expect(label.textContent).toContain("۲۰۲۶");
    const days = screen.getAllByTestId("day").map((day) => day.textContent);
    expect(days).toContain("۸");
    expect(days).toContain("۳۱");
    expect(days.some((day) => /[0-9]/.test(day ?? ""))).toBe(false);
  });

  it("keeps ASCII digits for en", () => {
    language = "en";
    renderPicker();

    const label = screen.getByTestId("selected-month-label");
    expect(label.textContent).toContain("December");
    expect(label.textContent).toContain("2026");
    expect(screen.getAllByTestId("day").map((day) => day.textContent)).toContain("8");
  });
});

describe("getWeekdayHeaderFormat", () => {
  it("uses narrow names for RTL locales, whose short names are full words", () => {
    expect(getWeekdayHeaderFormat("fa")).toBe("narrow");
    expect(getWeekdayHeaderFormat("ar")).toBe("narrow");
  });

  it("keeps short names for LTR locales", () => {
    expect(getWeekdayHeaderFormat("en")).toBe("short");
    expect(getWeekdayHeaderFormat("de")).toBe("short");
  });
});

describe("DatePicker in the Persian calendar", () => {
  const periodData = {
    periodStartDate: null,
    periodEndDate: null,
    periodCountCalendarDays: null,
    periodDays: null,
    periodType: "UNLIMITED" as const,
  };

  // Azar 1405 runs 2026-11-22 (a Sunday) to 2026-12-21.
  const renderAzar = (props: Partial<React.ComponentProps<typeof DatePicker>> = {}) =>
    render(
      <DatePicker
        onChange={vi.fn()}
        periodData={periodData}
        browsingDate={dayjs("2026-11-22")}
        minDate={dayjs("2026-11-22").toDate()}
        weekStart={0}
        {...props}
      />
    );

  const leadingBlankCells = () => {
    const firstDay = screen.getAllByTestId("day")[0];
    const grid = firstDay.parentElement?.parentElement;
    return Array.from(grid?.children ?? []).indexOf(firstDay.parentElement as Element);
  };

  beforeEach(() => {
    calendarSystem = "persian";
    language = "fa";
    vi.setSystemTime(new Date("2026-11-23T10:00:00Z"));
  });

  afterEach(() => {
    calendarSystem = "gregory";
    language = "en";
    vi.useRealTimers();
  });

  it("draws the 30 days of the Jalali month with Jalali day numbers", () => {
    renderAzar();

    const days = screen.getAllByTestId("day").map((day) => day.textContent);
    expect(days).toHaveLength(30);
    expect(days[0]).toBe("۱");
    expect(days[29]).toBe("۳۰");
  });

  it("pads the first row from the weekday of the Jalali month start", () => {
    renderAzar({ weekStart: 0 });
    expect(leadingBlankCells()).toBe(0);
  });

  it("pads for a Saturday week start", () => {
    renderAzar({ weekStart: 6 });
    expect(leadingBlankCells()).toBe(1);
  });

  it("pads for a Monday week start", () => {
    renderAzar({ weekStart: 1 });
    expect(leadingBlankCells()).toBe(6);
  });

  it("enables only included Gregorian dates inside the Jalali month", () => {
    renderAzar({ includedDates: ["2026-11-22", "2026-12-21", "2026-12-22"] });

    const days = screen.getAllByTestId("day");
    const enabled = days.filter((day) => !(day as HTMLButtonElement).disabled).map((day) => day.textContent);
    expect(enabled).toEqual(["۱", "۳۰"]);
  });

  it("matches the selected Gregorian date to its Jalali cell", () => {
    renderAzar({ selected: dayjs("2026-12-05"), includedDates: ["2026-12-05"] });

    const active = screen.getAllByTestId("day").filter((day) => day.classList.contains("bg-brand-default"));
    expect(active.map((day) => day.textContent)).toEqual(["۱۴"]);
  });

  it("moves to the next Jalali month", () => {
    const onMonthChange = vi.fn();
    renderAzar({ onMonthChange });

    fireEvent.click(screen.getByTestId("incrementMonth"));

    expect(onMonthChange.mock.calls[0][0].format("YYYY-MM-DD")).toBe("2026-12-22");
  });

  it("moves to the previous Jalali month", () => {
    vi.setSystemTime(new Date("2026-10-15T10:00:00Z"));
    const onMonthChange = vi.fn();
    renderAzar({ onMonthChange });

    fireEvent.click(screen.getByTestId("decrementMonth"));

    expect(onMonthChange.mock.calls[0][0].format("YYYY-MM-DD")).toBe("2026-10-23");
  });

  it("disables the previous button in the current Jalali month", () => {
    renderAzar();
    expect(screen.getByTestId("decrementMonth")).toBeDisabled();
  });

  it("keeps the month label datetime attribute", () => {
    renderAzar();
    expect(screen.getByTestId("selected-month-label")).toHaveAttribute("dateTime", "2026-11");
  });

  it("names the month from the middle of the Jalali month", () => {
    // The first of Azar falls in November, but most of the month is in December.
    expect(formatMonthOfDate(dayjs("2026-11-22"), "en", "long")).toBe("December");
  });
});
