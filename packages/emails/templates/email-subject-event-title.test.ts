import type { CalendarEvent, Person } from "@calcom/types/Calendar";
import type { TFunction } from "i18next";
import { describe, expect, it, vi } from "vitest";
import AttendeeAddGuestsEmail from "./attendee-add-guests-email";

vi.mock("@calcom/prisma", () => ({ prisma: {} }));
vi.mock("../src/renderEmail", () => ({ default: vi.fn() }));

class ExposedAttendeeAddGuestsEmail extends AttendeeAddGuestsEmail {
  public async getPayload(): Promise<Record<string, unknown>> {
    return await this.getNodeMailerPayload();
  }
}

const translate = ((key: string, vars?: Record<string, unknown>) =>
  `${key}|${String(vars?.eventType ?? "")}`) as unknown as TFunction;

const createPerson = (overrides: Partial<Person> & { locale: string; timeZone: string }): Person => ({
  name: "Test",
  email: "test@example.com",
  timeZone: overrides.timeZone,
  timeFormat: overrides.timeFormat,
  language: { translate, locale: overrides.locale },
});

const createEvent = (organizer: Person, attendee: Person): CalendarEvent =>
  ({
    title: "Intro Call With Team",
    type: "intro-call-slug",
    startTime: "2026-12-09T09:00:00Z",
    endTime: "2026-12-09T09:30:00Z",
    organizer,
    attendees: [attendee],
  }) as CalendarEvent;

describe("email subjects use the event title", () => {
  it("puts the event title, not the event type slug, into the guests-added subject", async () => {
    const attendee = createPerson({ locale: "en", timeZone: "UTC" });
    const organizer = createPerson({ locale: "en", timeZone: "UTC" });
    const email = new ExposedAttendeeAddGuestsEmail(createEvent(organizer, attendee), attendee);

    const payload = await email.getPayload();

    expect(payload.subject).toBe("guests_added_event_type_subject|Intro Call With Team");
    expect(String(payload.subject)).not.toContain("intro-call-slug");
  });
});
