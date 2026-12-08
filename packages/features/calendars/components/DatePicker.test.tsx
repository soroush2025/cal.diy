import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import dayjs from "@calcom/dayjs";

import { DatePicker, getWeekdayHeaderFormat } from "./DatePicker";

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
