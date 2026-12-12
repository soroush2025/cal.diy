import { getTranslation } from "@calcom/i18n/server";
import { EMAIL_FROM_NAME } from "@calcom/lib/constants";
import { getConfiguredDefaultLocale } from "@calcom/lib/localeDefaults";
import type { TFunction } from "i18next";
import renderEmail from "../src/renderEmail";
import type { Feedback } from "../src/templates/FeedbackEmail";
import BaseEmail from "./_base-email";

export type { Feedback };

export default class FeedbackEmail extends BaseEmail {
  feedback: Feedback;

  constructor(feedback: Feedback) {
    super();
    this.feedback = feedback;
  }

  protected async getNodeMailerPayload(): Promise<Record<string, unknown>> {
    const t = await getTranslation(getConfiguredDefaultLocale(), "common");

    return {
      from: `${EMAIL_FROM_NAME} <${this.getMailerOptions().from}>`,
      to: process.env.SEND_FEEDBACK_EMAIL,
      subject: t("feedback_email_subject"),
      html: await renderEmail("FeedbackEmail", { ...this.feedback, t }),
      text: this.getTextBody(t),
    };
  }

  protected getTextBody(t: TFunction): string {
    return `
${t("user")}: ${this.feedback.username}
${t("email")}: ${this.feedback.email}
${t("rating")}: ${this.feedback.rating}
${t("feedback_email_comment")}: ${this.feedback.comment}
    `;
  }
}
