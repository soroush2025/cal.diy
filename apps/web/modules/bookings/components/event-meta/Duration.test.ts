import { createInstance } from "i18next";
import { describe, expect, it } from "vitest";

import en from "@calcom/i18n/locales/en/common.json";
import fa from "@calcom/i18n/locales/fa/common.json";

import { getDurationFormatted } from "./Duration";

const getT = async (lng: "en" | "fa") => {
  const i18n = createInstance();
  await i18n.init({
    lng,
    resources: { en: { common: en }, fa: { common: fa } },
    ns: "common",
    defaultNS: "common",
    fallbackLng: "en",
    interpolation: { escapeValue: false },
  });
  return i18n.getFixedT(lng, "common");
};

describe("getDurationFormatted", () => {
  it("keeps the compact English labels", async () => {
    const t = await getT("en");

    expect(getDurationFormatted(30, t, "en")).toBe("30m");
    expect(getDurationFormatted(60, t, "en")).toBe("1h");
    expect(getDurationFormatted(90, t, "en")).toBe("1h 30m");
  });

  it("separates the number from the unit and uses Persian digits for fa", async () => {
    const t = await getT("fa");

    expect(getDurationFormatted(30, t, "fa")).toBe("۳۰ دقیقه");
    expect(getDurationFormatted(45, t, "fa")).toBe("۴۵ دقیقه");
    expect(getDurationFormatted(120, t, "fa")).toBe("۲ ساعت");
  });

  it("leaves digits alone when no language is given", async () => {
    const t = await getT("fa");

    expect(getDurationFormatted(30, t)).toBe("30 دقیقه");
  });

  it("returns null for a missing duration", async () => {
    const t = await getT("en");

    expect(getDurationFormatted(undefined, t, "en")).toBeNull();
  });
});
