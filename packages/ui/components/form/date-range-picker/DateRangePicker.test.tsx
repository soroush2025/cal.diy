import { render, screen } from "@testing-library/react";
import { vi } from "vitest";

import { DatePickerWithRange } from "./DateRangePicker";

const mockLocale = vi.hoisted(() => ({ language: "en" }));

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({
    i18n: { language: mockLocale.language },
    t: (key: string) => ({ end: "End label", pick_a_date: "Pick label" })[key] ?? key,
  }),
}));

const startDate = new Date(2026, 11, 9);
const endDate = new Date(2026, 11, 11);

describe("DatePickerWithRange trigger label", () => {
  beforeEach(() => {
    mockLocale.language = "en";
  });

  test("formats the range in English", () => {
    render(<DatePickerWithRange dates={{ startDate, endDate }} onDatesChange={vi.fn()} />);

    expect(screen.getByTestId("date-range")).toHaveTextContent("Dec 9 – 11, 2026");
  });

  test("formats the range with Persian digits and isolates it from the surrounding direction in fa", () => {
    mockLocale.language = "fa";
    render(<DatePickerWithRange dates={{ startDate, endDate }} onDatesChange={vi.fn()} />);

    const trigger = screen.getByTestId("date-range");
    expect(trigger).toHaveTextContent("۹ تا ۱۱ دسامبر ۲۰۲۶");
    expect(trigger.querySelector("bdi")).not.toBeNull();
  });

  test("shows a translated end placeholder while only the start is picked", () => {
    render(<DatePickerWithRange dates={{ startDate }} onDatesChange={vi.fn()} />);

    expect(screen.getByTestId("date-range")).toHaveTextContent("Dec 9, 2026 - End label");
  });

  test("shows the translated placeholder when nothing is picked", () => {
    render(<DatePickerWithRange dates={{}} onDatesChange={vi.fn()} />);

    expect(screen.getByTestId("date-range")).toHaveTextContent("Pick label");
  });
});
