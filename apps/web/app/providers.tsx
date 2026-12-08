"use client";

import { NotificationSoundHandler } from "@calcom/web/components/notification-sound-handler";
import { WebPushProvider } from "@calcom/web/modules/notifications/components/WebPushContext";
import { ToastProvider } from "@coss/ui/components/toast";
import useIsBookingPage from "@lib/hooks/useIsBookingPage";
import { TrpcProvider } from "app/_trpc/trpc-provider";
import { SessionProvider } from "next-auth/react";
import CacheProvider from "react-inlinesvg/provider";
import { AppDirectionProvider } from "./AppDirectionProvider";
import { GeoProvider } from "./GeoContext";

type ProvidersProps = {
  isEmbed: boolean;
  children: React.ReactNode;
  nonce: string | undefined;
  country: string;
  dir: "ltr" | "rtl";
};
export function Providers({ isEmbed, children, country, dir }: ProvidersProps) {
  const isBookingPage = useIsBookingPage();

  return (
    <GeoProvider country={country}>
      <SessionProvider>
        <TrpcProvider>
          <AppDirectionProvider dir={dir}>
            <ToastProvider position="bottom-center">
              {!isEmbed && !isBookingPage && <NotificationSoundHandler />}
              {/* @ts-expect-error react-inlinesvg/provider is incompatible with @types/react@18.0.26. Remove when these types are compatible. */}
              <CacheProvider>
                <WebPushProvider>{children}</WebPushProvider>
              </CacheProvider>
            </ToastProvider>
          </AppDirectionProvider>
        </TrpcProvider>
      </SessionProvider>
    </GeoProvider>
  );
}
