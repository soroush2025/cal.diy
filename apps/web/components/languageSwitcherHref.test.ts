import { describe, expect, it } from "vitest";

import { buildLocalizedHref } from "./languageSwitcherHref";

const build = (pathname: string, search: string, targetLocale: "fa" | "en") =>
  buildLocalizedHref({ pathname, search, targetLocale });

describe("buildLocalizedHref", () => {
  it("replaces an existing prefix", () => {
    expect(build("/en/signup", "", "fa")).toBe("/fa/signup");
    expect(build("/fa/signup", "", "en")).toBe("/en/signup");
  });
  it("adds a prefix to unprefixed paths", () => {
    expect(build("/signup", "", "fa")).toBe("/fa/signup");
  });
  it("handles root and bare locale paths", () => {
    expect(build("/", "", "fa")).toBe("/fa");
    expect(build("/en", "", "fa")).toBe("/fa");
    expect(build("/en/", "", "fa")).toBe("/fa");
  });
  it("never double-prefixes", () => {
    expect(build("/fa/fa/x", "", "en")).toBe("/en/fa/x");
    expect(build("/english", "", "fa")).toBe("/fa/english");
  });
  it("preserves trailing slash", () => {
    expect(build("/auth/login/", "", "fa")).toBe("/fa/auth/login/");
  });
  it("preserves allow-listed params including token", () => {
    expect(build("/auth/verify", "?token=abc%20d&email=a%40b.com", "fa")).toBe(
      "/fa/auth/verify?token=abc+d&email=a%40b.com"
    );
    expect(build("/x", "ui.color=red&cal.embed=1&flag.x=1", "en")).toBe(
      "/en/x?ui.color=red&cal.embed=1&flag.x=1"
    );
  });
  it("drops unknown params", () => {
    expect(build("/x", "?foo=1&date=2026-01-01", "fa")).toBe("/fa/x?date=2026-01-01");
  });
  it("keeps safe callbackUrl", () => {
    expect(build("/auth/login", "?callbackUrl=%2Fevent-types", "fa")).toBe(
      "/fa/auth/login?callbackUrl=%2Fevent-types"
    );
  });
  it.each([
    "https://evil.com",
    "//evil.com",
    "/\\evil.com",
    "javascript:alert(1)",
    "evil.com",
    "",
  ])("drops unsafe callbackUrl %j", (cb) => {
    expect(build("/auth/login", `?callbackUrl=${encodeURIComponent(cb)}`, "fa")).toBe("/fa/auth/login");
  });
});
