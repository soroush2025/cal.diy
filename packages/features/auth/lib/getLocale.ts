import { LOCALE_COOKIE_NAME, URL_LOCALE_HEADER, resolveLocale } from "@calcom/lib/localeDefaults";
import type { GetTokenParams } from "next-auth/jwt";
import { getToken } from "next-auth/jwt";

type ReadonlyHeaders = Awaited<ReturnType<typeof import("next/headers").headers>>;
type ReadonlyRequestCookies = Awaited<ReturnType<typeof import("next/headers").cookies>>;

/**
 * This is a slimmed down version of the `getServerSession` function from
 * `next-auth`.
 *
 * Instead of requiring the entire options object for NextAuth, we create
 * a compatible session using information from the incoming token.
 *
 * The downside to this is that we won't refresh sessions if the users
 * token has expired (30 days). This should be fine as we call `/auth/session`
 * frequently enough on the client-side to keep the session alive.
 */
export const getLocale = async (
  req:
    | GetTokenParams["req"]
    | {
        cookies: ReadonlyRequestCookies;
        headers: ReadonlyHeaders;
      }
): Promise<string> => {
  const token = await getToken({
    req: req as GetTokenParams["req"],
  });

  const readHeader = (name: string) => {
    const value = req.headers instanceof Headers ? req.headers.get(name) : req.headers[name];
    return Array.isArray(value) ? value[0] : value;
  };
  const cookieLocale =
    req.cookies && "get" in req.cookies && typeof req.cookies.get === "function"
      ? req.cookies.get(LOCALE_COOKIE_NAME)?.value
      : (req.cookies as Record<string, string | undefined> | undefined)?.[LOCALE_COOKIE_NAME];

  return resolveLocale(token?.locale, readHeader("accept-language"), {
    urlLocale: readHeader(URL_LOCALE_HEADER),
    cookieLocale,
  });
};
