import { getServerSession } from "@calcom/features/auth/lib/getServerSession";
import { resolveLocale } from "@calcom/lib/localeDefaults";
import type { GetServerSidePropsContext, NextApiRequest } from "next";

export async function getLocaleFromRequest(
  req: NextApiRequest | GetServerSidePropsContext["req"]
): Promise<string> {
  const session = await getServerSession({ req });
  return resolveLocale(session?.user?.locale, req.headers["accept-language"]);
}
