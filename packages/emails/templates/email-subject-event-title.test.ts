import { APP_NAME } from "@calcom/lib/constants";
import type { CalendarEvent, Person } from "@calcom/types/Calendar";
import { createInstance } from "i18next";
import type { TFunction } from "i18next";
import { describe, expect, it, vi } from "vitest";
import enTranslations from "../../i18n/locales/en/common.json";
import AttendeeAddGuestsEmail from "./attendee-add-guests-email";
import BrokenIntegrationEmail from "./broken-integration-email";
import MonthlyDigestEmail from "./monthly-digest-email";

vi.mock("@calcom/prisma", () => ({ prisma: {} }));
vi.mock("../src/renderEmail", () => ({ default: vi.fn() }));

class ExposedBrokenIntegrationEmail extends BrokenIntegrationEmail {
  public async getPayload(): Promise<Record<string, unknown>> {
    return await this.getNodeMailerPayload();
  }
}

class ExposedMonthlyDigestEmail extends MonthlyDigestEmail {
  public async getPayload(): Promise<Record<string, unknown>> {
    return await this.getNodeMailerPayload();
  }
}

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

describe("hard-coded subjects go through the translator", () => {
  it("wraps the broken integration subject with the translated action_required_subject key", async () => {
    const brokenTranslate = ((key: string, vars?: Record<string, unknown>) => {
      if (key !== "action_required_subject") return key;
      return `TRANSLATED[${String(vars?.subject)}]`;
    }) as unknown as TFunction;
    const organizer: Person = {
      ...createPerson({ locale: "en", timeZone: "UTC" }),
      language: { translate: brokenTranslate, locale: "en" },
    };
    const attendee = createPerson({ locale: "en", timeZone: "UTC" });
    const email = new ExposedBrokenIntegrationEmail(createEvent(organizer, attendee), "calendar");

    const payload = await email.getPayload();

    expect(payload.subject).toBe("TRANSLATED[confirmed_event_type_subject]");
  });

  it("translates the monthly digest subject with the digest translator", async () => {
    const digestTranslate = ((key: string, vars?: Record<string, unknown>) =>
      `${key}|${String(vars?.appName)}`) as unknown as TFunction;
    const email = new ExposedMonthlyDigestEmail({
      language: digestTranslate,
      admin: { email: "admin@example.com" },
    } as unknown as ConstructorParameters<typeof MonthlyDigestEmail>[0]);

    const payload = await email.getPayload();

    expect(payload.subject).toBe(`monthly_digest_subject|${APP_NAME}`);
  });
});

describe("subjects stay plain text with the server i18next defaults", () => {
  // Same init options as getTranslation in packages/i18n/server.ts, which leaves escapeValue at its default.
  const createServerTranslate = async (): Promise<TFunction> => {
    const instance = createInstance();
    await instance.init({
      lng: "en",
      fallbackLng: "en",
      resources: { en: { common: enTranslations } },
    });
    return instance.getFixedT("en", "common");
  };

  const createEventWithSpecialChars = async () => {
    const realTranslate = await createServerTranslate();
    const organizer: Person = {
      ...createPerson({ locale: "en", timeZone: "UTC" }),
      language: { translate: realTranslate, locale: "en" },
    };
    const attendee: Person = {
      ...createPerson({ locale: "en", timeZone: "UTC" }),
      name: "O'Neil",
      language: { translate: realTranslate, locale: "en" },
    };
    return { organizer, attendee, calEvent: { ...createEvent(organizer, attendee), title: "Q&A" } };
  };

  it("does not escape the title or attendee name in the broken integration subject", async () => {
    const { calEvent } = await createEventWithSpecialChars();
    const email = new ExposedBrokenIntegrationEmail(calEvent, "calendar");

    const payload = await email.getPayload();

    expect(payload.subject).toContain("Q&A");
    expect(payload.subject).toContain("O'Neil");
    expect(String(payload.subject)).not.toContain("&amp;");
    expect(String(payload.subject)).not.toContain("&#39;");
  });

  it("does not escape the title or attendee name in the guests-added subject", async () => {
    const { attendee, calEvent } = await createEventWithSpecialChars();
    const email = new ExposedAttendeeAddGuestsEmail(calEvent, attendee);

    const payload = await email.getPayload();

    expect(payload.subject).toContain("Q&A");
    expect(String(payload.subject)).not.toContain("&amp;");
  });
});
