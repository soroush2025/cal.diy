import { getTranslation } from "@calcom/i18n/server";
import { resolveLocale } from "@calcom/lib/localeDefaults";

export async function getBookingLanguage(preference?: string | null) {
  const locale = resolveLocale(preference);
  return { locale, translate: await getTranslation(locale, "common") };
}
