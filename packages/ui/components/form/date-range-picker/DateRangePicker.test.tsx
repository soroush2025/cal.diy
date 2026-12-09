import { fireEvent, render, screen, within } from "@testing-library/react";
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

describe("DatePickerWithRange calendar", () => {
  beforeEach(() => {
    mockLocale.language = "en";
  });

  function dayButton(day: number) {
    const cell = screen
      .getAllByRole("gridcell")
      .find((candidate) => !candidate.hasAttribute("data-outside") && candidate.textContent === String(day));
    if (!cell) throw new Error(`No in-month cell for day ${day}`);
    return within(cell).getByRole("button");
  }

  test("completes the range when the end day is clicked after a start day", () => {
    const onDatesChange = vi.fn();
    render(
      <DatePickerWithRange
        withoutPopover
        minDate={null}
        allowPastDates
        dates={{ startDate }}
        onDatesChange={onDatesChange}
      />
    );

    fireEvent.click(dayButton(15));

    expect(onDatesChange).toHaveBeenCalledWith({ startDate, endDate: new Date(2026, 11, 15) });
  });

  test("starts a fresh range when a day is clicked with both ends already picked", () => {
    const onDatesChange = vi.fn();
    render(
      <DatePickerWithRange
        withoutPopover
        minDate={null}
        allowPastDates
        dates={{ startDate, endDate }}
        onDatesChange={onDatesChange}
      />
    );

    fireEvent.click(dayButton(20));

    expect(onDatesChange).toHaveBeenCalledWith({ startDate: new Date(2026, 11, 20), endDate: undefined });
  });

  test("keeps the highlighted range in sync with the dates prop rather than with clicks", () => {
    render(
      <DatePickerWithRange
        withoutPopover
        minDate={null}
        allowPastDates
        dates={{ startDate, endDate }}
        onDatesChange={vi.fn()}
      />
    );

    fireEvent.click(dayButton(20));

    expect(dayButton(20).closest("td")).not.toHaveAttribute("data-selected");
    expect(dayButton(10).closest("td")).toHaveAttribute("data-selected");
  });

  test("disables days before minDate and after maxDate", () => {
    render(
      <DatePickerWithRange
        withoutPopover
        dates={{ startDate }}
        minDate={new Date(2026, 11, 5)}
        maxDate={new Date(2026, 11, 25)}
        onDatesChange={vi.fn()}
      />
    );

    expect(dayButton(4)).toBeDisabled();
    expect(dayButton(5)).toBeEnabled();
    expect(dayButton(25)).toBeEnabled();
    expect(dayButton(26)).toBeDisabled();
  });

  test("marks the picked range with the start, middle and end modifiers", () => {
    render(
      <DatePickerWithRange
        withoutPopover
        minDate={null}
        dates={{ startDate, endDate }}
        onDatesChange={vi.fn()}
      />
    );

    const cellOf = (day: number) => dayButton(day).closest("td");
    expect(cellOf(9)).toHaveClass("[&>button]:text-inverted!");
    expect(cellOf(10)).toHaveClass("[&>button]:bg-emphasis!");
    expect(cellOf(11)).toHaveClass("[&>button]:text-inverted!");
  });
});
