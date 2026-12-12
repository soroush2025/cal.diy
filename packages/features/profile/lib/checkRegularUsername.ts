import { ProfileRepository } from "@calcom/features/profile/repositories/ProfileRepository";
import { isUsernameReservedDueToMigration } from "@calcom/lib/server/username";
import { isUrlLocale } from "@calcom/lib/localeDefaults";
import slugify from "@calcom/lib/slugify";

export async function checkRegularUsername(_username: string, currentOrgDomain?: string | null) {
  const isCheckingUsernameInGlobalNamespace = !currentOrgDomain;
  const username = slugify(_username);

  // /fa and /en are the localized landing routes and would shadow a profile with this username.
  if (isCheckingUsernameInGlobalNamespace && isUrlLocale(username)) {
    return { available: false as const, premium: false, message: "This username is reserved" };
  }

  const premium = !!process.env.NEXT_PUBLIC_IS_E2E && username.length < 5;

  const profiles = currentOrgDomain
    ? await ProfileRepository.findManyByOrgSlugOrRequestedSlug({
        orgSlug: currentOrgDomain,
        usernames: [username],
      })
    : null;

  const user = profiles?.length ? profiles[0].user : null;

  if (user) {
    return {
      available: false as const,
      premium,
      message: "A user exists with that username",
    };
  }

  const isUsernameAvailable = isCheckingUsernameInGlobalNamespace
    ? !(await isUsernameReservedDueToMigration(username))
    : true;

  return {
    available: isUsernameAvailable,
    premium,
  };
}
