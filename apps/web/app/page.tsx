import { getTranslate, _generateMetadata } from "app/_utils";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";

import { getLocale } from "@calcom/features/auth/lib/getLocale";
import { checkOnboardingRedirect } from "@calcom/features/auth/lib/onboardingUtils";
import { getServerSession } from "@calcom/features/auth/lib/getServerSession";

import { buildLegacyRequest } from "@lib/buildLegacyCtx";

import { LandingView } from "~/landing/LandingView";

export const generateMetadata = async () => {
  return await _generateMetadata(
    (t) => t("landing_meta_title"),
    (t) => t("landing_meta_description"),
    undefined,
    undefined,
    "/"
  );
};

const RedirectPage = async () => {
  const req = buildLegacyRequest(await headers(), await cookies());
  const session = await getServerSession({ req });

  if (!session?.user?.id) {
    const resolved = await getLocale(req);
    const locale = resolved === "fa" || resolved === "en" ? resolved : null;
    const t = await getTranslate();
    return <LandingView t={t} locale={locale} showSignUp={process.env.NEXT_PUBLIC_DISABLE_SIGNUP !== "true"} />;
  }

  // Check if user needs onboarding and redirect before going to event-types
  const organizationId = session.user.profile?.organizationId ?? null;
  const onboardingPath = await checkOnboardingRedirect(session.user.id, {
    checkEmailVerification: true,
    organizationId,
  });
  if (onboardingPath) {
    redirect(onboardingPath);
  }

  redirect("/event-types");
};

export default RedirectPage;
