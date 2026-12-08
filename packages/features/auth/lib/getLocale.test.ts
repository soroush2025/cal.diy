import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const getTokenMock = vi.fn();
vi.mock("next-auth/jwt", () => ({ getToken: (...args: unknown[]) => getTokenMock(...args) }));

import { getLocale } from "./getLocale";

const buildReq = (acceptLanguage?: string) => {
  const headers = new Headers();
  if (acceptLanguage) headers.set("accept-language", acceptLanguage);
  return { headers, cookies: {} } as unknown as Parameters<typeof getLocale>[0];
};

describe("getLocale", () => {
  beforeEach(() => {
    getTokenMock.mockResolvedValue(null);
    vi.stubEnv("DEFAULT_LOCALE", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("falls back to en when DEFAULT_LOCALE is unset and there is no Accept-Language", async () => {
    expect(await getLocale(buildReq())).toBe("en");
  });

  it("returns the supported Accept-Language when DEFAULT_LOCALE is unset", async () => {
    expect(await getLocale(buildReq("de-DE,de;q=0.9"))).toBe("de");
  });

  it("uses DEFAULT_LOCALE when there is no Accept-Language", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "fa");
    expect(await getLocale(buildReq())).toBe("fa");
  });

  it("uses DEFAULT_LOCALE when Accept-Language is not a supported locale", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "fa");
    expect(await getLocale(buildReq("xx-YY"))).toBe("fa");
  });

  it("falls back to en when DEFAULT_LOCALE is unset and Accept-Language is not supported", async () => {
    expect(await getLocale(buildReq("xx-YY"))).toBe("en");
  });

  it("prefers the user's saved locale over DEFAULT_LOCALE", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "fa");
    getTokenMock.mockResolvedValue({ locale: "fr" });
    expect(await getLocale(buildReq())).toBe("fr");
  });

  it("prefers a supported Accept-Language over DEFAULT_LOCALE", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "fa");
    expect(await getLocale(buildReq("de-DE,de;q=0.9"))).toBe("de");
  });

  it("ignores an invalid DEFAULT_LOCALE", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "xx");
    expect(await getLocale(buildReq())).toBe("en");
  });
});
