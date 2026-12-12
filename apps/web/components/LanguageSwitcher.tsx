"use client";

import { useLocale } from "@calcom/lib/hooks/useLocale";
import classNames from "@calcom/ui/classNames";
import { usePathname, useSearchParams } from "next/navigation";

import { buildLocalizedHref, type SwitcherLocale } from "./languageSwitcherHref";

const LOCALES: { code: SwitcherLocale; label: string }[] = [
  { code: "fa", label: "فارسی" },
  { code: "en", label: "English" },
];

export function LanguageSwitcher({ className }: { className?: string }) {
  const { t, i18n } = useLocale();
  const pathname = usePathname() ?? "/";
  const searchParams = useSearchParams();
  const search = searchParams?.toString() ?? "";
  const activeLocale = i18n.language?.startsWith("fa") ? "fa" : "en";

  return (
    <nav
      aria-label={t("language_switcher_label")}
      dir="ltr"
      className={classNames("flex items-center gap-2", className)}>
      {LOCALES.map(({ code, label }, index) => {
        const isActive = code === activeLocale;
        return (
          <span key={code} className="flex items-center gap-2">
            {index > 0 && (
              <span aria-hidden="true" className="text-muted">
                |
              </span>
            )}
            <a
              href={buildLocalizedHref({ pathname, search, targetLocale: code })}
              lang={code}
              hrefLang={code}
              aria-current={isActive ? "true" : undefined}
              onClick={() => {
                document.cookie = `calNewLocale=${code}; path=/; max-age=31536000; samesite=lax`;
              }}
              className={classNames(
                "text-sm hover:underline",
                isActive ? "text-emphasis font-semibold" : "text-subtle"
              )}>
              {label}
            </a>
          </span>
        );
      })}
    </nav>
  );
}
