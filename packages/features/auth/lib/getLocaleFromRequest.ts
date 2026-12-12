import { getServerSession } from "@calcom/features/auth/lib/getServerSession";
import { LOCALE_COOKIE_NAME, URL_LOCALE_HEADER, resolveLocale } from "@calcom/lib/localeDefaults";
import type { GetServerSidePropsContext, NextApiRequest } from "next";

export async function getLocaleFromRequest(
  req: NextApiRequest | GetServerSidePropsContext["req"]
): Promise<string> {
  const session = await getServerSession({ req });
  const urlLocale = req.headers[URL_LOCALE_HEADER];
  return resolveLocale(session?.user?.locale, req.headers["accept-language"], {
    urlLocale: Array.isArray(urlLocale) ? urlLocale[0] : urlLocale,
    cookieLocale: req.cookies?.[LOCALE_COOKIE_NAME],
  });
}
