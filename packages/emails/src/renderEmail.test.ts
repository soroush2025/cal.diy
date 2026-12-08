import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { BaseEmailHtml } from "./components/BaseEmailHtml";
import { V2BaseEmailHtml } from "./components/V2BaseEmailHtml";
import renderEmail from "./renderEmail";

vi.mock("./templates", async () => {
  const { BaseEmailHtml } = await import("./components/BaseEmailHtml");
  return {
    ForgotPasswordEmail: (props: { locale?: string }) =>
      BaseEmailHtml({ subject: "Subject", title: "Title", locale: props.locale, children: "Body" }),
  };
});

const XMLNS_HTML_TAG =
  '<html xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"';

const getHtmlTag = (html: string) => html.match(/<html[^>]*>/)?.[0];
const getBodyTag = (html: string) => html.match(/<body[^>]*>/)?.[0];

const layouts = [
  ["BaseEmailHtml", BaseEmailHtml],
  ["V2BaseEmailHtml", V2BaseEmailHtml],
] as const;

describe.each(layouts)("%s direction", (_name, Layout) => {
  const render = (locale?: string) =>
    renderToStaticMarkup(
      Layout({ subject: "Subject", title: "Title", callToAction: "CTA", locale, children: "Body" })
    );

  it("renders rtl lang/dir on html and body for Farsi", () => {
    const html = render("fa");
    expect(getHtmlTag(html)).toBe('<html lang="fa" dir="rtl">');
    expect(getBodyTag(html)).toContain('dir="rtl"');
  });

  it("renders rtl for region variants of RTL languages", () => {
    expect(getHtmlTag(render("fa-IR"))).toBe('<html lang="fa-IR" dir="rtl">');
  });

  it("renders ltr lang/dir for English", () => {
    const html = render("en");
    expect(getHtmlTag(html)).toBe('<html lang="en" dir="ltr">');
    expect(getBodyTag(html)).toContain('dir="ltr"');
    expect(html).not.toContain("direction:rtl");
  });

  it("follows the computed direction in inline styles for rtl", () => {
    const html = render("fa");
    expect(html).toContain("direction:rtl");
    expect(html).not.toContain("direction:ltr");
    expect(html).not.toContain("text-align:left");
  });

  it("keeps the legacy ltr markup when no locale is given", () => {
    const html = render(undefined);
    expect(getHtmlTag(html)).toBe("<html>");
    expect(getBodyTag(html)).not.toContain("dir=");
    expect(html).not.toContain("lang=");
    expect(html).toContain("direction:ltr");
    expect(html).not.toContain("direction:rtl");
    expect(html).toContain("text-align:left");
  });
});

describe("renderEmail", () => {
  const props = {
    language: ((key: string) => key) as never,
    user: { email: "user@example.com" },
    resetLink: "https://example.com/reset",
  };

  it("keeps the xmlns attributes on a bare html tag when no locale is given", async () => {
    const html = await renderEmail("ForgotPasswordEmail", props);
    expect(getHtmlTag(html)).toBe(`${XMLNS_HTML_TAG}>`);
  });

  it("keeps lang and dir when injecting xmlns attributes", async () => {
    const html = await renderEmail("ForgotPasswordEmail", { ...props, locale: "fa" });
    expect(getHtmlTag(html)).toBe(`${XMLNS_HTML_TAG} lang="fa" dir="rtl">`);
  });

  it("renders ltr for English", async () => {
    const html = await renderEmail("ForgotPasswordEmail", { ...props, locale: "en" });
    expect(getHtmlTag(html)).toBe(`${XMLNS_HTML_TAG} lang="en" dir="ltr">`);
  });
});
