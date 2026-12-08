// TODO: We should find a way to keep App specific email templates within the App itself
import type { TFunction } from "i18next";

import { getReplyToHeader } from "@calcom/lib/getReplyToHeader";
import { TimeFormat } from "@calcom/lib/timeFormat";
import type { CalendarEvent, Person } from "@calcom/types/Calendar";

import { formatEventDateRange } from "../lib/utils/date-formatting";
import renderEmail from "../src/renderEmail";
import BaseEmail from "./_base-email";

export default class AttendeeDailyVideoDownloadRecordingEmail extends BaseEmail {
  calEvent: CalendarEvent;
  attendee: Person;
  downloadLink: string;
  t: TFunction;

  constructor(calEvent: CalendarEvent, attendee: Person, downloadLink: string) {
    super();
    this.name = "SEND_RECORDING_DOWNLOAD_LINK";
    this.calEvent = calEvent;
    this.attendee = attendee;
    this.downloadLink = downloadLink;
    this.t = attendee.language.translate;
  }
  protected async getNodeMailerPayload(): Promise<Record<string, unknown>> {
    return {
      to: `${this.attendee.name} <${this.attendee.email}>`,
      from: `${this.calEvent.organizer.name} <${this.getMailerOptions().from}>`,
      ...getReplyToHeader(
        this.calEvent,
        this.calEvent.attendees.filter(({ email }) => email !== this.attendee.email).map(({ email }) => email)
      ),
      subject: `${this.t("download_recording_subject", {
        title: this.calEvent.title,
        date: this.getFormattedDate(),
      })}`,
      html: await renderEmail("DailyVideoDownloadRecordingEmail", {
        title: this.calEvent.title,
        date: this.getFormattedDate(),
        downloadLink: this.downloadLink,
        language: this.t,
        name: this.attendee.name,
      }),
    };
  }

  protected getTimezone(): string {
    return this.attendee.timeZone;
  }

  protected getLocale(): string {
    return this.attendee.language.locale;
  }

  protected getFormattedDate() {
    return formatEventDateRange({
      startTime: this.calEvent.startTime,
      endTime: this.calEvent.endTime,
      timeZone: this.getTimezone(),
      locale: this.getLocale(),
      timeFormat: this.attendee.timeFormat || TimeFormat.TWELVE_HOUR,
      translate: this.t,
    });
  }
}
