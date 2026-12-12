import { afterEach, describe, expect, it, vi } from "vitest";
import FeedbackEmail from "./feedback-email";

class TestFeedbackEmail extends FeedbackEmail {
  getPayload() {
    return this.getNodeMailerPayload();
  }
}

const feedback = {
  username: "test-user",
  email: "sender@example.com",
  rating: "5",
  comment: "<strong>Example feedback</strong>",
};

describe("FeedbackEmail", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it.each([
    "fa",
    "fa-IR",
    "",
    "unsupported",
  ])("renders Persian feedback for DEFAULT_LOCALE=%j", async (locale) => {
    vi.stubEnv("DEFAULT_LOCALE", locale);
    vi.stubEnv("SEND_FEEDBACK_EMAIL", "feedback@example.com");

    const payload = await new TestFeedbackEmail(feedback).getPayload();

    expect(payload).toMatchObject({
      to: "feedback@example.com",
      subject: "بازخورد کاربر",
      html: expect.stringContaining('lang="fa" dir="rtl"'),
      text: expect.stringContaining(`نظر: ${feedback.comment}`),
    });
    expect(payload.html).toContain(">نام کاربری<");
    expect(payload.html).toContain(">نظر<");
    expect(payload.html).toContain('<bdi dir="ltr">sender@example.com</bdi>');
    expect(payload.html).toContain("&lt;strong&gt;Example feedback&lt;/strong&gt;");
  });

  it("uses the explicitly configured English locale for the feedback mailbox", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "en");

    const payload = await new TestFeedbackEmail(feedback).getPayload();

    expect(payload).toMatchObject({
      subject: "User Feedback",
      html: expect.stringContaining('lang="en" dir="ltr"'),
      text: expect.stringContaining(`Comment: ${feedback.comment}`),
    });
  });
});
