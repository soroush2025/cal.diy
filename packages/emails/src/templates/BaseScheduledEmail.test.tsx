import type { TFunction } from "i18next";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { CalendarEvent, Person } from "@calcom/types/Calendar";

import { BaseScheduledEmail } from "./BaseScheduledEmail";
import { OrganizerScheduledEmail } from "./OrganizerScheduledEmail";

const translate = ((key: string, options?: Record<string, unknown>) =>
  key === "confirmed_event_type_subject"
    ? `Confirmed: ${options?.eventType} with ${options?.name}`
    : key) as TFunction;

const createPerson = (name: string): Person => ({
  name,
  email: `${name.toLowerCase()}@example.com`,
  timeZone: "UTC",
  language: { translate, locale: "en" },
});

const organizer = createPerson("Organizer");
const attendee = createPerson("Attendee");
const calEvent = {
  title: "30 min meeting",
  type: "30min",
  startTime: "2026-12-09T10:00:00Z",
  endTime: "2026-12-09T10:30:00Z",
  organizer,
  attendees: [attendee],
} as CalendarEvent;

const getTitle = (html: string) => html.match(/<title>(.*?)<\/title>/)?.[1];

describe("BaseScheduledEmail html title", () => {
  it("interpolates the subject key for the organizer email", () => {
    const html = renderToStaticMarkup(<OrganizerScheduledEmail calEvent={calEvent} attendee={attendee} />);
    expect(getTitle(html)).toBe("Confirmed: 30 min meeting with Organizer");
  });

  it("keeps a subject that is already translated", () => {
    const html = renderToStaticMarkup(
      <BaseScheduledEmail
        calEvent={calEvent}
        attendee={attendee}
        timeZone="UTC"
        t={translate}
        locale="en"
        timeFormat={undefined}
        subject="Booking Submitted: 30 min meeting"
      />
    );
    expect(getTitle(html)).toBe("Booking Submitted: 30 min meeting");
  });
});
