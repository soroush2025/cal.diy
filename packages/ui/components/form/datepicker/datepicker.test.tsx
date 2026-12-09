import { render, fireEvent } from "@testing-library/react";
import { format } from "date-fns";
import { vi } from "vitest";

import DatePicker from "./DatePicker";

const onChangeMock = vi.fn();

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({ i18n: { language: "en" }, t: (key: string) => key }),
}));

describe("Tests for DatePicker Component", () => {
  const testDate = new Date("2024-02-20");

  test("Should render correctly with default date", () => {
    const testDate = new Date("2024-02-20");
    const { getByTestId } = render(<DatePicker date={testDate} />);

    const dateButton = getByTestId("pick-date");
    expect(dateButton).toHaveTextContent(format(testDate, "LLL dd, y"));
  });

  test("Should show placeholder when no date is provided", () => {
    const { getByTestId } = render(<DatePicker date={null as unknown as Date} />);

    const dateButton = getByTestId("pick-date");
    expect(dateButton).toHaveTextContent("pick_a_date");
  });

  test("Should handle date selection correctly", async () => {
    const testDate = new Date("2024-02-20");
    const { getByTestId, getAllByRole } = render(<DatePicker date={testDate} onDatesChange={onChangeMock} />);

    const dateButton = getByTestId("pick-date");
    fireEvent.click(dateButton);
    const gridCells = getAllByRole("gridcell");
    const focusTarget = gridCells.find((cell) => cell.querySelector('button[tabindex="0"]'));

    expect(focusTarget).toBeTruthy();
    await expect(focusTarget).not.toHaveClass("opacity-50");
  });
  test("Should keep the highlighted day in sync with the date prop rather than with clicks", () => {
    const onChange = vi.fn();
    const { getByTestId, getAllByRole } = render(
      <DatePicker date={testDate} minDate={null} onDatesChange={onChange} />
    );

    fireEvent.click(getByTestId("pick-date"));
    const cellOf = (day: string) =>
      getAllByRole("gridcell").find((cell) => !cell.hasAttribute("data-outside") && cell.textContent === day);
    const target = cellOf("25")?.querySelector("button");
    if (!target) throw new Error("Day 25 not rendered");
    fireEvent.click(target);

    expect(onChange).toHaveBeenCalledTimes(1);
    expect(onChange.mock.calls[0][0].getDate()).toBe(25);
    expect(cellOf("20")).toHaveAttribute("data-selected");
    expect(cellOf("25")).not.toHaveAttribute("data-selected");
  });

  test("Should respect minDate prop", async () => {
    const testDate = new Date("2024-02-20");
    const minDate = new Date("2024-02-19");
    const { getByTestId, getAllByRole } = render(
      <DatePicker date={testDate} minDate={minDate} onDatesChange={onChangeMock} />
    );

    const dateButton = getByTestId("pick-date");
    fireEvent.click(dateButton);

    const disabledButtons = getAllByRole("gridcell")
      .filter((cell) => cell.classList.contains("opacity-50"))
      .flatMap((cell) => Array.from(cell.querySelectorAll("button")));
    expect(disabledButtons.length).toBeGreaterThan(0);
    await expect(disabledButtons[0]).toHaveAttribute("disabled");
  });

  test("Should respect disabled prop", () => {
    const { getByTestId } = render(<DatePicker date={testDate} disabled={true} />);

    const dateButton = getByTestId("pick-date");
    expect(dateButton.classList.toString()).toContain("disabled:cursor-not-allowed");
    expect(dateButton.classList.toString()).toContain("disabled:opacity-30");
  });
});
