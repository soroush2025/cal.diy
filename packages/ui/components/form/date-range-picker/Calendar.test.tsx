import { render, screen } from "@testing-library/react";
import { vi } from "vitest";
import { Calendar } from "./Calendar";

const mockState = vi.hoisted(() => ({ language: "en", system: "gregory" }));

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({ i18n: { language: mockState.language }, t: (key: string) => key }),
}));

vi.mock("@calcom/lib/intlLocale", async (importOriginal) => {
  const original = await importOriginal<typeof import("@calcom/lib/intlLocale")>();
  return { ...original, getCalendarSystem: () => mockState.system };
});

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
    mockState.system = "gregory";
  });

  test("labels the month and year in English", () => {
    render(<Calendar mode="single" month={december2026} selected={december2026} />);

    expect(screen.getByRole("grid")).toHaveAccessibleName(/December 2026/);
    expect(screen.getByText("December", { exact: false })).toBeInTheDocument();
    expect(screen.getByText("2026")).toBeInTheDocument();
  });

  test("draws the 31 days of December in the Gregorian grid", () => {
    render(<Calendar mode="single" month={december2026} />);

    expect(inMonthDayButtons()).toHaveLength(31);
  });

  test("draws the Jalali month containing the date when the system is persian", () => {
    mockState.language = "fa";
    mockState.system = "persian";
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

    test("uses non-Latin weekdays and Persian digits in fa with the Gregorian grid", () => {
      mockState.language = "fa";
      render(<Calendar mode="single" month={december2026} />);

      expect(weekdayHeaders().every((name) => name && !/[A-Za-z]/.test(name))).toBe(true);
      expect(inMonthDayButtons()[0]).toBe("۱");
      expect(inMonthDayButtons()[30]).toBe("۳۱");
    });

    test("uses non-Latin weekdays and Persian digits in fa with the Persian grid", () => {
      mockState.language = "fa";
      mockState.system = "persian";
      render(<Calendar mode="single" month={december2026} />);

      expect(weekdayHeaders().every((name) => name && !/[A-Za-z]/.test(name))).toBe(true);
      expect(inMonthDayButtons()[0]).toBe("۱");
      expect(inMonthDayButtons()[29]).toBe("۳۰");
    });
  });
});
