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

  it("falls back to fa when DEFAULT_LOCALE is unset and there is no Accept-Language", async () => {
    expect(await getLocale(buildReq())).toBe("fa");
  });

  it("returns the supported Accept-Language when DEFAULT_LOCALE is unset", async () => {
    expect(await getLocale(buildReq("de-DE,de;q=0.9"))).toBe("de");
  });

  it("uses DEFAULT_LOCALE when there is no Accept-Language", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "it");
    expect(await getLocale(buildReq())).toBe("it");
  });

  it("uses DEFAULT_LOCALE when Accept-Language is not a supported locale", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "it");
    expect(await getLocale(buildReq("xx-YY"))).toBe("it");
  });

  it("falls back to fa when DEFAULT_LOCALE is unset and Accept-Language is not supported", async () => {
    expect(await getLocale(buildReq("xx-YY"))).toBe("fa");
  });

  it("prefers the user's saved locale over DEFAULT_LOCALE", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "it");
    getTokenMock.mockResolvedValue({ locale: "fr" });
    expect(await getLocale(buildReq("de"))).toBe("fr");
  });

  it("prefers a supported Accept-Language over DEFAULT_LOCALE", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "it");
    expect(await getLocale(buildReq("de-DE,de;q=0.9"))).toBe("de");
  });

  it("ignores an invalid DEFAULT_LOCALE", async () => {
    vi.stubEnv("DEFAULT_LOCALE", "xx");
    expect(await getLocale(buildReq())).toBe("fa");
  });

  it.each([
    ["xx, fr;q=0.4, de-DE;q=0.8", "de"],
    ["en;q=0, *", "fa"],
    ["en; q=0, de;q=0.2", "de"],
    ["es-419, en;q=0.9", "es-419"],
    ["zh, en;q=0.9", "zh-CN"],
    ["zh-TW", "zh-TW"],
    ["zh-Hant", "zh-TW"],
    ["sk", "sk-SK"],
    ["pt", "pt"],
    ["pt-BR", "pt-BR"],
    ["fa-IR, en;q=0.9", "fa"],
  ])("negotiates %s as %s", async (header, expected) => {
    expect(await getLocale(buildReq(header))).toBe(expected);
  });
});

describe("getLocale with URL and cookie", () => {
  const build = (init: { accept?: string; urlLocale?: string; cookie?: string; token?: string }) => {
    getTokenMock.mockResolvedValue(init.token ? { locale: init.token } : null);
    const headers = new Headers();
    if (init.accept) headers.set("accept-language", init.accept);
    if (init.urlLocale) headers.set("x-cal-url-locale", init.urlLocale);
    return {
      headers,
      cookies: init.cookie ? { calNewLocale: init.cookie } : {},
    } as unknown as Parameters<typeof getLocale>[0];
  };

  it("URL locale beats saved preference, cookie and browser", async () => {
    expect(await getLocale(build({ urlLocale: "fa", token: "en", cookie: "en", accept: "en" }))).toBe("fa");
  });

  it("ignores unsupported URL locale values", async () => {
    expect(await getLocale(build({ urlLocale: "de", accept: "en" }))).toBe("en");
  });

  it("saved preference beats cookie", async () => {
    expect(await getLocale(build({ token: "fa", cookie: "en" }))).toBe("fa");
  });

  it("signed-out cookie beats Accept-Language", async () => {
    expect(await getLocale(build({ cookie: "en", accept: "fa" }))).toBe("en");
  });

  it("invalid cookie falls back to Accept-Language", async () => {
    expect(await getLocale(build({ cookie: "zz", accept: "en" }))).toBe("en");
  });

  it("reads cookies from a Next cookie store", async () => {
    getTokenMock.mockResolvedValue(null);
    const req = {
      headers: new Headers(),
      cookies: { get: (n: string) => (n === "calNewLocale" ? { value: "en" } : undefined) },
    } as unknown as Parameters<typeof getLocale>[0];
    expect(await getLocale(req)).toBe("en");
  });
});
