import i18next from "i18next";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import type { TFunction } from "i18next";

import { ForgotPasswordEmail } from "../templates/ForgotPasswordEmail";
import { getTranslatorLocale } from "./emailDirection";

const createFixedT = async (lng: string) => {
  const instance = i18next.createInstance();
  await instance.init({ lng: "en", resources: {}, initImmediate: false });
  return instance.getFixedT(lng);
};

describe("getTranslatorLocale", () => {
  it("returns the language of a fixed translator", async () => {
    const t = await createFixedT("fa");
    expect(getTranslatorLocale(t)).toBe("fa");
  });

  it("returns undefined for a plain function without a language", () => {
    const plain = ((key: string) => key) as unknown as TFunction;
    expect(getTranslatorLocale(plain)).toBeUndefined();
  });
});

describe("ForgotPasswordEmail direction from translator", () => {
  it("renders dir=rtl when the translator is Farsi", async () => {
    const language = await createFixedT("fa");
    const html = renderToStaticMarkup(
      <ForgotPasswordEmail
        language={language}
        user={{ email: "user@example.com" }}
        resetLink="https://example.com/reset"
      />
    );
    expect(html).toContain('<html lang="fa" dir="rtl">');
  });
});
