const RTL_LANGUAGES = new Set(["ar", "fa", "he", "iw", "ur", "ps", "sd", "ug", "yi", "ckb", "dv"]);

// A constant list is used because Intl.Locale text-info support differs across runtimes.
export function isRtlLocale(locale: string | undefined | null): boolean {
  if (!locale) return false;
  const language = locale.toLowerCase().split(/[-_]/)[0];
  return RTL_LANGUAGES.has(language);
}
