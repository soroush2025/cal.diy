import { TimeFormat } from "@calcom/lib/timeFormat";
import type { CalendarEvent } from "@calcom/types/Calendar";
import type { TFunction } from "i18next";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BaseEmail from "../../templates/_base-email";
import { WhenInfo } from "./WhenInfo";

const t = ((key: string) => key) as unknown as TFunction;

const calEvent = {
  startTime: "2026-12-09T10:00:00.000Z",
  endTime: "2026-12-09T11:00:00.000Z",
  attendees: [{ language: { translate: t, locale: "en" } }],
} as unknown as CalendarEvent;

const renderWhen = (locale: string, timeFormat: TimeFormat) => {
  const html = renderToStaticMarkup(
    <WhenInfo calEvent={calEvent} timeZone="UTC" t={t} locale={locale} timeFormat={timeFormat} />
  );
  return html.match(/data-testid="when">(.*?)<span/)?.[1] ?? "";
};

class TestEmail extends BaseEmail {
  constructor(private locale: string) {
    super();
  }
  protected getTimezone() {
    return "UTC";
  }
  protected getLocale() {
    return this.locale;
  }
  format(format: string) {
    return this.getFormattedRecipientTime({ time: calEvent.startTime, format });
  }
}

describe("WhenInfo", () => {
  it("keeps the Gregorian dayjs output for en", () => {
    expect(renderWhen("en", TimeFormat.TWELVE_HOUR)).toContain(
      "Wednesday, December 9, 2026 | 10:00am - 11:00am"
    );
  });

  it("renders the Jalali date for fa", () => {
    const text = renderWhen("fa", TimeFormat.TWENTY_FOUR_HOUR);
    expect(text).toContain("آذر");
    expect(text).toContain("۱۴۰۵");
    expect(text).not.toContain("دسامبر");
    expect(text).not.toContain("2026");
  });
});

describe("BaseEmail.getFormattedRecipientTime", () => {
  it("keeps dayjs output for en date and time formats", () => {
    const email = new TestEmail("en");
    expect(email.format("MMMM")).toBe("December");
    expect(email.format("D")).toBe("9");
    expect(email.format("YYYY")).toBe("2026");
    expect(email.format("h:mma")).toBe("10:00am");
  });

  it("returns Jalali date parts for fa and leaves time formats alone", () => {
    const email = new TestEmail("fa");
    expect(email.format("MMMM")).toBe("آذر");
    expect(email.format("D")).toBe("۱۸");
    expect(email.format("YYYY")).toBe("۱۴۰۵");
    expect(email.format("h:mma")).toBe("10:00am");
  });
});
