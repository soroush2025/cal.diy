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
        {!isEmbed && <LanguageSwitcher className="fixed end-3 bottom-3 z-40 rounded-md border border-subtle bg-default px-3 py-1.5 shadow-sm" />}
        {children}
      </PageWrapper>
    </>
  );
}
