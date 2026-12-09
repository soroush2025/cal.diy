import type { TFunction } from "i18next";

import { getRichDescription } from "@calcom/lib/CalEventParser";
import { EMAIL_FROM_NAME } from "@calcom/lib/constants";
import { TimeFormat } from "@calcom/lib/timeFormat";
import type { CalendarEvent } from "@calcom/types/Calendar";

import { formatEventDateRange } from "../lib/utils/date-formatting";
import renderEmail from "../src/renderEmail";
import BaseEmail from "./_base-email";

export default class BrokenIntegrationEmail extends BaseEmail {
  type: "calendar" | "video";
  calEvent: CalendarEvent;
  t: TFunction;

  constructor(calEvent: CalendarEvent, type: "calendar" | "video") {
    super();
    this.name = "SEND_BROKEN_INTEGRATION";
    this.calEvent = calEvent;
    this.t = this.calEvent.organizer.language.translate;
    this.type = type;
  }

  protected async getNodeMailerPayload(): Promise<Record<string, unknown>> {
    const toAddresses = [this.calEvent.organizer.email];

    return {
      from: `${EMAIL_FROM_NAME} <${this.getMailerOptions().from}>`,
      to: toAddresses.join(","),
      subject: this.t("action_required_subject", {
        subject: this.t("confirmed_event_type_subject", {
          eventType: this.calEvent.title,
          name: this.calEvent.attendees[0].name,
          date: this.getFormattedDate(),
          interpolation: { escapeValue: false },
        }),
        interpolation: { escapeValue: false },
      }),
      html: await renderEmail("BrokenIntegrationEmail", {
        calEvent: this.calEvent,
        attendee: this.calEvent.organizer,
        type: this.type,
      }),
      text: this.getTextBody(),
    };
  }

  protected getTextBody(
    title = "",
    subtitle = "emailed_you_and_any_other_attendees",
    extraInfo = "",
    callToAction = ""
  ): string {
    return `
${this.t(
  title || this.calEvent.recurringEvent?.count ? "new_event_scheduled_recurring" : "new_event_scheduled"
)}
${this.t(subtitle)}
${extraInfo}
${getRichDescription(this.calEvent, this.t, true)}
${callToAction}
`.trim();
  }

  protected getTimezone(): string {
    return this.calEvent.organizer.timeZone;
  }

  protected getLocale(): string {
    return this.calEvent.organizer.language.locale;
  }

  protected getFormattedDate() {
    return formatEventDateRange({
      startTime: this.calEvent.startTime,
      endTime: this.calEvent.endTime,
      timeZone: this.getTimezone(),
      locale: this.getLocale(),
      timeFormat: this.calEvent.organizer.timeFormat || TimeFormat.TWELVE_HOUR,
      translate: this.t,
    });
  }
}
