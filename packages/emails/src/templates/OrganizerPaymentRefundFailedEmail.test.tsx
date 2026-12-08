import type { TFunction } from "i18next";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { CalendarEvent, Person } from "@calcom/types/Calendar";

import { OrganizerPaymentRefundFailedEmail } from "./OrganizerPaymentRefundFailedEmail";

const createPerson = (name: string, locale: string): Person => ({
  name,
  email: `${name.toLowerCase()}@example.com`,
  timeZone: "Asia/Tehran",
  language: {
    translate: ((key: string) => key) as TFunction,
    locale,
  },
});

describe("OrganizerPaymentRefundFailedEmail", () => {
  it("renders the layout right-to-left for the organizer locale", () => {
    const organizer = createPerson("Organizer", "fa");
    const attendee = createPerson("Attendee", "en");
    const calEvent = {
      title: "Test Event",
      type: "Test Event Type",
      startTime: "2024-01-01T10:00:00Z",
      endTime: "2024-01-01T11:00:00Z",
      organizer,
      attendees: [attendee],
    } as CalendarEvent;

    const html = renderToStaticMarkup(
      <OrganizerPaymentRefundFailedEmail calEvent={calEvent} attendee={attendee} />
    );

    expect(html).toContain('<html lang="fa" dir="rtl">');
  });
});
