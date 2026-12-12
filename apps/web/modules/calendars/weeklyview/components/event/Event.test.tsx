import { Provider as TooltipProvider } from "@radix-ui/react-tooltip";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Event } from "./Event";

const locale = vi.hoisted(() => ({ language: "fa" }));

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({ i18n: locale }),
}));

describe("weekly calendar event times", () => {
  const start = "2026-12-21T20:00:00Z";
  const title = "15 minute meeting";

  it("uses Persian digits and the Jalali month for a range crossing midnight", () => {
    locale.language = "fa";
    render(
      <Event
        event={{ id: 1, title, start, end: new Date("2026-12-21T20:45:00Z") }}
        timezone="Asia/Tehran"
        eventDuration={60}
        tooltipSide="inline-end"
      />,
      { wrapper: TooltipProvider }
    );

    expect(screen.getByText(/۳۰ آذر/)).toHaveTextContent(/۲۳:۳۰.*۱ دی.*۰:۱۵/);
    expect(screen.getByText(title).tagName).toBe("BDI");
  });

  it("preserves the English 24-hour time label", () => {
    locale.language = "en";
    render(
      <Event
        event={{ id: 1, title, start, end: new Date("2026-12-21T20:15:00Z") }}
        timezone="Asia/Tehran"
        eventDuration={30}
        tooltipSide="inline-start"
      />,
      { wrapper: TooltipProvider }
    );

    expect(screen.getByText("23:30 - 23:45")).toBeInTheDocument();
  });
});
