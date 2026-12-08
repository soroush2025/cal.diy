import type { TFunction } from "i18next";

import { EMAIL_FROM_NAME } from "@calcom/lib/constants";
import { getReplyToHeader } from "@calcom/lib/getReplyToHeader";
import { TimeFormat } from "@calcom/lib/timeFormat";
import type { CalendarEvent } from "@calcom/types/Calendar";

import { formatEventDateRange } from "../lib/utils/date-formatting";
import renderEmail from "../src/renderEmail";
import BaseEmail from "./_base-email";

export default class OrganizerDailyVideoDownloadTranscriptEmail extends BaseEmail {
  calEvent: CalendarEvent;
  transcriptDownloadLinks: Array<string>;
  t: TFunction;

  constructor(calEvent: CalendarEvent, transcriptDownloadLinks: string[]) {
    super();
    this.name = "SEND_TRANSCRIPT_DOWNLOAD_LINK";
    this.calEvent = calEvent;
    this.transcriptDownloadLinks = transcriptDownloadLinks;
    this.t = this.calEvent.organizer.language.translate;
  }
  protected async getNodeMailerPayload(): Promise<Record<string, unknown>> {
    const attachments = await Promise.all(
      this.transcriptDownloadLinks.map(async (url, index) => {
        const response = await fetch(url);
        const buffer = await response.arrayBuffer();
        return {
          filename: `transcript-${index + 1}.vtt`,
          content: Buffer.from(buffer),
          contentType: "text/vtt",
        };
      })
    );

    return {
      to: `${this.calEvent.organizer.email}>`,
      from: `${EMAIL_FROM_NAME} <${this.getMailerOptions().from}>`,
      ...getReplyToHeader(
        this.calEvent,
        this.calEvent.attendees.map(({ email }) => email),
        true
      ),
      subject: `${this.t("download_transcript_email_subject", {
        title: this.calEvent.title,
        date: this.getFormattedDate(),
      })}`,
      html: await renderEmail("DailyVideoDownloadTranscriptEmail", {
        title: this.calEvent.title,
        date: this.getFormattedDate(),
        transcriptDownloadLinks: this.transcriptDownloadLinks,
        language: this.t,
        name: this.calEvent.organizer.name,
      }),
      attachments,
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
