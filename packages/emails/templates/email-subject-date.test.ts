import type { CalendarEvent, Person } from "@calcom/types/Calendar";
import { describe, expect, it, vi } from "vitest";
import AttendeeScheduledEmail from "./attendee-scheduled-email";
import OrganizerScheduledEmail from "./organizer-scheduled-email";

vi.mock("@calcom/prisma", () => ({ prisma: {} }));
vi.mock("../src/renderEmail", () => ({ default: vi.fn() }));

class ExposedOrganizerEmail extends OrganizerScheduledEmail {
  format() {
    return this.getFormattedDate();
  }
}

const identity = (key: string) => key.charAt(0).toUpperCase() + key.slice(1);

const createPerson = (overrides: Partial<Person> & { locale: string; timeZone: string }): Person => ({
  name: "Test",
  email: "test@example.com",
  timeZone: overrides.timeZone,
  timeFormat: overrides.timeFormat,
  language: { translate: identity as Person["language"]["translate"], locale: overrides.locale },
});

const createEvent = (organizer: Person, attendee: Person): CalendarEvent =>
  ({
    title: "Test Event",
    type: "Test Event Type",
    startTime: "2026-12-09T09:00:00Z",
    endTime: "2026-12-09T09:30:00Z",
    organizer,
    attendees: [attendee],
  }) as CalendarEvent;

const PERSIAN_DIGITS = /[۰-۹]/;

describe("getFormattedDate on scheduled emails", () => {
  it("keeps the English layout unchanged", () => {
    const attendee = createPerson({ locale: "en", timeZone: "America/New_York" });
    const organizer = createPerson({ locale: "en", timeZone: "UTC" });
    const email = new AttendeeScheduledEmail(createEvent(organizer, attendee), attendee);

    expect(email.getFormattedDate()).toBe("4:00am - 4:30am, Wednesday, December 9, 2026");
  });

  it("keeps the English layout for 24h organizers", () => {
    const attendee = createPerson({ locale: "en", timeZone: "America/New_York" });
    const organizer = createPerson({ locale: "en", timeZone: "UTC", timeFormat: "HH:mm" });
    const email = new AttendeeScheduledEmail(createEvent(organizer, attendee), attendee);

    expect(email.getFormattedDate()).toBe("04:00 - 04:30, Wednesday, December 9, 2026");
  });

  it("formats Farsi subjects with Persian digits in the recipient timezone", () => {
    const attendee = createPerson({ locale: "fa", timeZone: "Asia/Tehran" });
    const organizer = createPerson({ locale: "en", timeZone: "UTC" });
    const result = new AttendeeScheduledEmail(createEvent(organizer, attendee), attendee).getFormattedDate();

    expect(result).toMatch(PERSIAN_DIGITS);
    expect(result).not.toMatch(/[0-9]/);
    expect(result).not.toMatch(/am|pm/i);
    expect(result).toContain("۱۲:۳۰ تا ۱:۰۰ ب.ظ.");
    expect(result).toContain("چهارشنبه ۱۸ آذر ۱۴۰۵");
    expect(result).not.toContain(", ");
    expect(result).not.toContain("دسامبر");
  });

  it("uses a 24h clock for Farsi when the organizer prefers it", () => {
    const attendee = createPerson({ locale: "fa", timeZone: "Asia/Tehran" });
    const organizer = createPerson({ locale: "en", timeZone: "UTC", timeFormat: "HH:mm" });
    const result = new AttendeeScheduledEmail(createEvent(organizer, attendee), attendee).getFormattedDate();

    expect(result).toContain("۱۲:۳۰ تا ۱۳:۰۰");
    expect(result).not.toMatch(/ق\.ظ|ب\.ظ/);
  });

  it("formats organizer emails with the organizer locale and timezone", () => {
    const organizer = createPerson({ locale: "fa", timeZone: "Asia/Tehran" });
    const attendee = createPerson({ locale: "en", timeZone: "UTC" });
    const result = new ExposedOrganizerEmail({ calEvent: createEvent(organizer, attendee) }).format();

    expect(result).toMatch(PERSIAN_DIGITS);
    expect(result).not.toMatch(/am|pm/i);
  });

  it("formats other locales with Intl instead of the English layout", () => {
    const attendee = createPerson({ locale: "de", timeZone: "Europe/Berlin", timeFormat: "HH:mm" });
    const organizer = createPerson({ locale: "en", timeZone: "UTC", timeFormat: "HH:mm" });
    const result = new AttendeeScheduledEmail(createEvent(organizer, attendee), attendee).getFormattedDate();

    expect(result).toBe("10:00–10:30 Uhr, Mittwoch, 9. Dezember 2026");
  });

  it("spells out both dates for events that cross midnight in the recipient timezone", () => {
    const attendee = createPerson({ locale: "de", timeZone: "Europe/Berlin", timeFormat: "HH:mm" });
    const organizer = createPerson({ locale: "en", timeZone: "UTC", timeFormat: "HH:mm" });
    const calEvent = {
      ...createEvent(organizer, attendee),
      startTime: "2026-12-09T22:00:00Z",
      endTime: "2026-12-10T00:00:00Z",
    };
    const result = new AttendeeScheduledEmail(calEvent, attendee).getFormattedDate();

    expect(result).toBe("23:00, Mittwoch, 9. Dezember 2026 – 01:00, Donnerstag, 10. Dezember 2026");
  });
});
