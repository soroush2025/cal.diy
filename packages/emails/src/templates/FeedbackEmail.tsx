import type { TFunction } from "i18next";
import { BaseEmailHtml } from "../components/BaseEmailHtml";
import { getTranslatorLocale } from "../components/emailDirection";
import { Info } from "../components/Info";

export interface Feedback {
  username: string;
  email: string;
  rating: string;
  comment: string;
}

export const FeedbackEmail = ({ t, username, email, rating, comment }: Feedback & { t: TFunction }) => {
  return (
    <BaseEmailHtml
      subject={t("feedback_email_subject")}
      title={t("feedback")}
      locale={getTranslatorLocale(t)}>
      <Info label={t("username")} description={username} withSpacer />
      <Info label={t("email")} description={email && <bdi dir="ltr">{email}</bdi>} withSpacer />
      <Info label={t("rating")} description={rating} withSpacer />
      <Info label={t("feedback_email_comment")} description={comment} withSpacer />
    </BaseEmailHtml>
  );
};
