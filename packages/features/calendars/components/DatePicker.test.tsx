import dayjs from "@calcom/dayjs";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DatePicker, formatMonthOfDate, getWeekdayHeaderFormat } from "./DatePicker";

let language = "en";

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

describe("DatePicker without a browsing date", () => {
  afterEach(() => {
    language = "en";
    vi.useRealTimers();
  });

  it("opens the current Jalali month for fa even when the Gregorian 1st is in the previous one", () => {
    // 2026-12-25 is 4 Dey 1405, but 2026-12-01 is still in Azar.
    vi.setSystemTime(new Date("2026-12-25T10:00:00Z"));
    language = "fa";
    render(<DatePicker onChange={vi.fn()} locale="fa" weekStart={0} includedDates={["2026-12-28"]} />);

    const label = screen.getByTestId("selected-month-label");
    expect(label.textContent).toContain("دی");
    expect(label.textContent).toContain("۱۴۰۵");
  });

  it("opens the current Gregorian month for en", () => {
    vi.setSystemTime(new Date("2026-12-25T10:00:00Z"));
    render(<DatePicker onChange={vi.fn()} locale="en" weekStart={0} includedDates={["2026-12-28"]} />);

    expect(screen.getByTestId("selected-month-label").textContent).toContain("December");
  });
});

describe("DatePicker digits", () => {
  beforeEach(() => {
    vi.setSystemTime(new Date("2026-12-02T10:00:00Z"));
  });

  afterEach(() => {
    language = "en";
    vi.useRealTimers();
  });

  it("shows Persian digits and the Jalali month for fa", () => {
    language = "fa";
    renderPicker();

    const label = screen.getByTestId("selected-month-label");
    expect(label.textContent).toContain("آذر");
    expect(label.textContent).toContain("۱۴۰۵");
    expect(label.textContent).not.toContain("دسامبر");
    const days = screen.getAllByTestId("day").map((day) => day.textContent);
    expect(days).toHaveLength(30);
    expect(days).toContain("۸");
    expect(days).toContain("۳۰");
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
    language = "fa";
    vi.setSystemTime(new Date("2026-11-23T10:00:00Z"));
  });

  afterEach(() => {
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

  it("names the month from the Jalali month for its first and last day", () => {
    expect(formatMonthOfDate(dayjs("2026-11-22"), "fa", "long")).toBe("آذر");
    expect(formatMonthOfDate(dayjs("2026-12-21"), "fa", "long")).toBe("آذر");
    expect(formatMonthOfDate(dayjs("2026-11-21"), "fa", "long")).toBe("آبان");
  });
});
