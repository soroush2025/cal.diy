import { isRtlLocale } from "@calcom/lib/isRtlLocale";

import { useLocale } from "./useLocale";

// Radix primitives default to dir="ltr" unless told otherwise, even inside an RTL document.
export const useTextDirection = (): "ltr" | "rtl" => {
  const { i18n } = useLocale();
  return isRtlLocale(i18n.language) ? "rtl" : "ltr";
};
