import type { TFunction } from "i18next";

import { EMAIL_FROM_NAME } from "@calcom/lib/constants";
import { getReplyToHeader } from "@calcom/lib/getReplyToHeader";
import { TimeFormat } from "@calcom/lib/timeFormat";
import type { CalendarEvent } from "@calcom/types/Calendar";

import { formatEventDateRange } from "../lib/utils/date-formatting";
import renderEmail from "../src/renderEmail";
import BaseEmail from "./_base-email";

export default class OrganizerDailyVideoDownloadRecordingEmail extends BaseEmail {
  calEvent: CalendarEvent;
  downloadLink: string;
  t: TFunction;

  constructor(calEvent: CalendarEvent, downloadLink: string) {
    super();
    this.name = "SEND_RECORDING_DOWNLOAD_LINK";
    this.calEvent = calEvent;
    this.downloadLink = downloadLink;
    this.t = this.calEvent.organizer.language.translate;
  }
  protected async getNodeMailerPayload(): Promise<Record<string, unknown>> {
    return {
      to: `${this.calEvent.organizer.email}>`,
      from: `${EMAIL_FROM_NAME} <${this.getMailerOptions().from}>`,
      ...getReplyToHeader(
        this.calEvent,
        this.calEvent.attendees.map(({ email }) => email),
        true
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
        name: this.calEvent.organizer.name,
      }),
    };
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
