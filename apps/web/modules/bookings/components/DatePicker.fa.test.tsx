import { BookerStoreProvider } from "@calcom/features/bookings/Booker/BookerStoreProvider";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DatePicker } from "./DatePicker";

const mockLocale = vi.hoisted(() => ({ language: "fa" }));

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({
    t: (key: string) => key,
    i18n: { language: mockLocale.language },
    isLocaleReady: true,
  }),
}));

vi.mock("@calcom/embed-core/embed-iframe", () => ({
  useEmbedStyles: () => ({}),
  useSlotsViewOnSmallScreen: () => false,
}));

// Deliberately no mock of getCalendarSystem: this checks that the locale alone selects the Jalali grid.
describe("Booker DatePicker with the real locale-driven calendar system", () => {
  beforeEach(() => {
    vi.setSystemTime(new Date("2026-12-09T10:00:00Z"));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const renderBooker = () =>
    render(
      <BookerStoreProvider>
        <TooltipProvider>
          <DatePicker
            event={{}}
            slots={{ "2026-12-10": [{ time: "2026-12-10T09:00:00Z" }] }}
            isLoading={false}
          />
        </TooltipProvider>
      </BookerStoreProvider>
    );

  it("labels 2026-12-09 as Azar 1405 for fa", () => {
    renderBooker();

    const label = screen.getByTestId("selected-month-label");
    expect(label.textContent).toContain("آذر");
    expect(label.textContent).toContain("۱۴۰۵");
    expect(label.textContent).not.toContain("دسامبر");
  });

  it("draws the 30 days of the Jalali month for fa", () => {
    // Later than the second week of the month the grid also lists next-month days, which would hide the count.
    vi.setSystemTime(new Date("2026-11-25T10:00:00Z"));
    renderBooker();

    expect(screen.getAllByTestId("day")).toHaveLength(30);
  });

  it("keeps the Gregorian December grid for en", () => {
    mockLocale.language = "en";
    renderBooker();
    mockLocale.language = "fa";

    expect(screen.getByTestId("selected-month-label").textContent).toContain("December");
    expect(screen.getAllByTestId("day")).toHaveLength(31);
  });
});
