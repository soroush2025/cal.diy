import { headers } from "next/headers";

import PageWrapper from "@components/PageWrapperAppDir";
import { LanguageSwitcher } from "@components/LanguageSwitcher";

export default async function BookingPageWrapperLayout({ children }: { children: React.ReactNode }) {
  const h = await headers();
  const nonce = h.get("x-csp-nonce") ?? undefined;
  const isEmbed = h.get("x-isEmbed") === "true";

  return (
    <>
      <PageWrapper isBookingPage={true} requiresLicense={false} nonce={nonce}>
        {children}
        {/* In flow on phones so it never covers the last time slot; floating from sm up. */}
        {!isEmbed && (
          <LanguageSwitcher className="justify-center py-3 sm:fixed sm:bottom-3 sm:end-3 sm:z-40 sm:rounded-md sm:border sm:border-subtle sm:bg-default sm:px-3 sm:py-1.5 sm:shadow-sm" />
        )}
      </PageWrapper>
    </>
  );
}
