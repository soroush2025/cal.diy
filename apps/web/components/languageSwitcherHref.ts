export type SwitcherLocale = "fa" | "en";

const ALLOWED_PARAMS = new Set([
  "callbackUrl",
  "token",
  "email",
  "invite",
  "invitation",
  "inviteToken",
  "orgSlug",
  "username",
  "date",
  "month",
  "slot",
  "duration",
  "layout",
  "name",
  "guests",
  "rescheduleUid",
  "bookingUid",
  "embed",
  "overlayCalendar",
  "timeFormat",
  "timezone",
]);

const ALLOWED_PREFIXES = ["ui.", "cal.", "flag."];

// Only same-origin absolute paths are allowed, otherwise the switcher could be abused as an open redirect.
const isSafeCallbackUrl = (value: string) =>
  value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") && !/[\r\n\t]/.test(value);

const isAllowedParam = (key: string) => ALLOWED_PARAMS.has(key) || ALLOWED_PREFIXES.some((p) => key.startsWith(p));

export const stripLocalePrefix = (pathname: string): string => {
  const match = /^\/(fa|en)(?=\/|$)/.exec(pathname);
  const stripped = match ? pathname.slice(match[0].length) : pathname;
  return stripped === "" ? "/" : stripped;
};

export function buildLocalizedHref({
  pathname,
  search,
  targetLocale,
}: {
  pathname: string;
  search?: string;
  targetLocale: SwitcherLocale;
}): string {
  const rest = stripLocalePrefix(pathname.startsWith("/") ? pathname : `/${pathname}`);
  const path = rest === "/" ? "" : rest;

  const params = new URLSearchParams(search ?? "");
  const kept = new URLSearchParams();
  params.forEach((value, key) => {
    if (!isAllowedParam(key)) return;
    if (key === "callbackUrl" && !isSafeCallbackUrl(value)) return;
    kept.append(key, value);
  });
  const query = kept.toString();

  return `/${targetLocale}${path}${query ? `?${query}` : ""}`;
}
