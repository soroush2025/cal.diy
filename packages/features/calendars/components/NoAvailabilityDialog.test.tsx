import dayjs from "@calcom/dayjs";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import NoAvailabilityDialog from "./NoAvailabilityDialog";

const mockLocale = vi.hoisted(() => ({ language: "en" }));

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({
    t: (key: string) => key,
    i18n: { language: mockLocale.language },
    isLocaleReady: true,
  }),
}));

const periodEndingOn = (date: string) => ({
  periodType: "RANGE" as const,
  periodStartDate: new Date("2026-01-01T00:00:00Z"),
  periodEndDate: new Date(`${date}T00:00:00Z`),
  periodDays: null,
  periodCountCalendarDays: null,
});

const renderDialog = (browsingDate: string, periodEndDate: string) =>
  render(
    <NoAvailabilityDialog
      month="month"
      nextMonthButton={vi.fn()}
      browsingDate={dayjs(browsingDate)}
      periodData={periodEndingOn(periodEndDate)}
    />
  );

describe("NoAvailabilityDialog next month check", () => {
  afterEach(() => {
    mockLocale.language = "en";
  });

  it("offers the next Jalali month only when the period reaches it", () => {
    mockLocale.language = "fa";
    // Azar 1405 starts on 2026-11-22 and Dey on 2026-12-22, which is after the end of the range.
    renderDialog("2026-11-22", "2026-12-15");

    expect(screen.queryByTestId("view_next_month")).toBeNull();
  });

  it("offers the next Jalali month when the range extends into it", () => {
    mockLocale.language = "fa";
    renderDialog("2026-11-22", "2026-12-23");

    expect(screen.getByTestId("view_next_month")).toBeTruthy();
  });

  it("keeps the Gregorian check for en", () => {
    renderDialog("2026-11-01", "2026-12-15");

    expect(screen.getByTestId("view_next_month")).toBeTruthy();
  });
});
