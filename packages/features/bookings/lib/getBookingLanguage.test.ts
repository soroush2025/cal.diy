import { afterEach, describe, expect, it, vi } from "vitest";
import { getBookingLanguage } from "./getBookingLanguage";

describe("booking recipient language", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("uses the deployment fallback for unknown recipients", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "");
    const { locale, translate } = await getBookingLanguage(null);
    expect(locale).toBe("fa");
    expect(translate("bookings")).toBe("رزروها");
  });

  it("keeps each recipient's translator and locale together", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "en");
    const [guest, host] = await Promise.all([getBookingLanguage(), getBookingLanguage("fa-IR")]);
    expect(guest.locale).toBe("en");
    expect(guest.translate("bookings")).toBe("Bookings");
    expect(host.locale).toBe("fa");
    expect(host.translate("bookings")).toBe("رزروها");
  });
});
