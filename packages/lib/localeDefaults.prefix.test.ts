import { describe, expect, it } from "vitest";
import { parseLocalePrefix } from "./localeDefaults";

describe("parseLocalePrefix", () => {
  it.each([
    ["/fa", "fa", "/"],
    ["/en", "en", "/"],
    ["/fa/", "fa", "/"],
    ["/fa/auth/login", "fa", "/auth/login"],
    ["/en/signup", "en", "/signup"],
    ["/en/example/30min", "en", "/example/30min"],
  ])("%s", (path, locale, stripped) => {
    expect(parseLocalePrefix(path)).toEqual({ locale, strippedPath: stripped });
  });

  it.each(["/", "/signup", "/fax", "/english", "/de/signup", "/fa/api/trpc", "/en/_next/static/x", "/fa/api"])(
    "ignores %s",
    (path) => {
      expect(parseLocalePrefix(path)).toBeNull();
    }
  );
});
