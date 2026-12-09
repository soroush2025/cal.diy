import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { Calendar } from "./Calendar";

const mockState = vi.hoisted(() => ({ language: "en" }));

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({ i18n: { language: mockState.language }, t: (key: string) => key }),
}));

const december2026 = new Date(2026, 11, 9);

function inMonthDayButtons() {
  return screen
    .getAllByRole("gridcell")
    .filter((cell) => !cell.hasAttribute("data-outside"))
    .map((cell) => cell.textContent);
}

describe("Calendar", () => {
  beforeEach(() => {
    mockState.language = "en";
  });

  test("labels the month and year in English", () => {
    render(<Calendar mode="single" month={december2026} selected={december2026} />);

    expect(screen.getByRole("grid")).toHaveAccessibleName(/December 2026/);
    expect(screen.getByText("December", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("2026")).toBeInTheDocument();
  });

  test("titles a Gregorian grid with the Gregorian year in th", () => {
    mockState.language = "th";
    render(<Calendar mode="single" month={december2026} />);

    expect(screen.getByText("2026")).toBeInTheDocument();
    expect(screen.queryByText("2569")).toBeNull();
  });

  test("titles the grid with the Jalali month and year in fa", () => {
    mockState.language = "fa";
    render(<Calendar mode="single" month={december2026} />);

    expect(screen.getByText("آذر", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("۱۴۰۵")).toBeInTheDocument();
  });

  test("draws the 31 days of December in the Gregorian grid", () => {
    render(<Calendar mode="single" month={december2026} />);

    expect(inMonthDayButtons()).toHaveLength(31);
  });

  test("draws the Jalali month containing the date in fa", () => {
    mockState.language = "fa";
    render(<Calendar mode="single" month={december2026} />);

    // 9 Dec 2026 falls in Azar 1405, which has 30 days (22 Nov - 21 Dec), unlike Gregorian December's 31.
    expect(inMonthDayButtons()).toHaveLength(30);
  });

  test("mirrors the layout with dir=rtl in fa and keeps ltr in en", () => {
    const { container, rerender } = render(<Calendar mode="single" month={december2026} />);
    expect(container.querySelector("[dir]")).toHaveAttribute("dir", "ltr");

    mockState.language = "fa";
    rerender(<Calendar mode="single" month={december2026} />);
    expect(container.querySelector("[dir]")).toHaveAttribute("dir", "rtl");
  });

  test("disables days before startMonth bounds via the disabled matcher", () => {
    render(<Calendar mode="single" month={december2026} disabled={{ before: new Date(2026, 11, 20) }} />);

    const disabled = screen.getAllByRole("gridcell").filter((cell) => cell.hasAttribute("data-disabled"));
    expect(disabled.filter((cell) => !cell.hasAttribute("data-outside"))).toHaveLength(19);
  });

  describe("weekday names and day digits", () => {
    function weekdayHeaders() {
      return screen.getAllByRole("columnheader", { hidden: true }).map((header) => header.textContent);
    }

    test("keeps the two-letter Latin weekdays and Latin digits in English", () => {
      render(<Calendar mode="single" month={december2026} />);

      expect(weekdayHeaders()).toEqual(["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]);
      expect(inMonthDayButtons()[0]).toBe("1");
    });

    test("uses non-Latin weekdays and Persian digits in the fa Jalali grid", () => {
      mockState.language = "fa";
      render(<Calendar mode="single" month={december2026} />);

      expect(weekdayHeaders().every((name) => name && !/[A-Za-z]/.test(name))).toBe(true);
      expect(inMonthDayButtons()[0]).toBe("۱");
      expect(inMonthDayButtons()[29]).toBe("۳۰");
    });
  });
});
