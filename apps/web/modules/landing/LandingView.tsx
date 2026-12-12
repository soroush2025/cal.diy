import type { TFunction } from "i18next";

import { Logo } from "@calcom/ui/components/logo";
import { Icon, type IconName } from "@calcom/ui/components/icon";

import { LanguageSwitcher } from "@components/LanguageSwitcher";

import { LandingMobileNav } from "./LandingMobileNav";

type Props = {
  t: TFunction;
  locale: "fa" | "en" | null;
  showSignUp: boolean;
};

const FEATURES: { icon: IconName; titleKey: string; bodyKey: string }[] = [
  { icon: "calendar", titleKey: "landing_feature_availability_title", bodyKey: "landing_feature_availability_body" },
  { icon: "link", titleKey: "landing_feature_link_title", bodyKey: "landing_feature_link_body" },
  { icon: "globe", titleKey: "landing_feature_timezone_title", bodyKey: "landing_feature_timezone_body" },
  { icon: "bell", titleKey: "landing_feature_reminders_title", bodyKey: "landing_feature_reminders_body" },
];

const STEPS = [1, 2, 3] as const;

export function LandingView({ t, locale, showSignUp }: Props) {
  const prefix = locale ? `/${locale}` : "";
  const signInHref = `${prefix}/auth/login`;
  const signUpHref = showSignUp ? `${prefix}/signup` : null;
  const year = new Date().getFullYear();

  return (
    <div className="bg-default text-default min-h-screen">
      <header className="border-subtle bg-default relative border-b">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <a href={prefix || "/"} aria-label={t("landing_home_link")}>
            <Logo />
          </a>
          <div className="hidden items-center gap-4 md:flex">
            <LanguageSwitcher />
            <a href={signInHref} className="text-emphasis text-sm font-medium hover:underline">
              {t("sign_in")}
            </a>
            {signUpHref ? (
              <a
                href={signUpHref}
                className="bg-brand-default text-brand hover:bg-brand-emphasis inline-flex h-9 items-center rounded-md px-4 text-sm font-medium">
                {t("create_account")}
              </a>
            ) : null}
          </div>
          <LandingMobileNav
            signInHref={signInHref}
            signUpHref={signUpHref}
            signInLabel={t("sign_in")}
            signUpLabel={t("create_account")}
            openLabel={t("landing_menu_open")}
            closeLabel={t("landing_menu_close")}
          />
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-4xl px-4 py-16 text-center md:py-24">
          <h1 className="text-emphasis font-cal text-4xl leading-tight md:text-5xl">{t("landing_hero_title")}</h1>
          <p className="text-subtle mx-auto mt-6 max-w-2xl text-lg leading-relaxed">{t("landing_hero_body")}</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {signUpHref ? (
              <a
                href={signUpHref}
                className="bg-brand-default text-brand hover:bg-brand-emphasis inline-flex h-11 items-center gap-2 rounded-md px-6 text-base font-medium">
                {t("landing_cta_primary")}
                <Icon name="arrow-right" className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
              </a>
            ) : null}
            <a
              href={signInHref}
              className="border-default text-emphasis hover:bg-subtle inline-flex h-11 items-center rounded-md border px-6 text-base font-medium">
              {t("landing_cta_secondary")}
            </a>
          </div>
        </section>

        <section aria-labelledby="landing-features" className="bg-muted border-subtle border-y">
          <div className="mx-auto max-w-6xl px-4 py-16">
            <h2 id="landing-features" className="text-emphasis font-cal text-center text-2xl md:text-3xl">
              {t("landing_features_title")}
            </h2>
            <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {FEATURES.map(({ icon, titleKey, bodyKey }) => (
                <li key={titleKey} className="bg-default border-subtle rounded-xl border p-6">
                  <span className="bg-subtle text-emphasis inline-flex h-10 w-10 items-center justify-center rounded-lg">
                    <Icon name={icon} className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="text-emphasis mt-4 text-base font-semibold">{t(titleKey)}</h3>
                  <p className="text-subtle mt-2 text-sm leading-relaxed">{t(bodyKey)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section aria-labelledby="landing-steps" className="mx-auto max-w-4xl px-4 py-16">
          <h2 id="landing-steps" className="text-emphasis font-cal text-center text-2xl md:text-3xl">
            {t("landing_steps_title")}
          </h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map((step) => (
              <li key={step} className="text-center">
                <span className="bg-emphasis text-inverted mx-auto inline-flex h-10 w-10 items-center justify-center rounded-full font-semibold">
                  {new Intl.NumberFormat(locale ?? "en").format(step)}
                </span>
                <h3 className="text-emphasis mt-4 text-base font-semibold">{t(`landing_step_${step}_title`)}</h3>
                <p className="text-subtle mt-2 text-sm leading-relaxed">{t(`landing_step_${step}_body`)}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>

      <footer className="border-subtle border-t">
        <div className="text-subtle mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm sm:flex-row">
          <p>{t("landing_footer_copyright", { year })}</p>
          <LanguageSwitcher />
        </div>
      </footer>
    </div>
  );
}
