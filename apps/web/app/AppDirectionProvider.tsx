"use client";

import { DirectionProvider as BaseUiDirectionProvider } from "@coss/ui/components/direction-provider";
import { DirectionProvider as RadixDirectionProvider } from "@radix-ui/react-direction";
import type { ReactNode } from "react";

type AppDirectionProviderProps = {
  dir: "ltr" | "rtl";
  children: ReactNode;
};

// Radix and Base UI primitives read direction from their own React context and ignore <html dir>,
// so without these providers menus, tabs and sliders stay LTR in an RTL locale.
export function AppDirectionProvider({ dir, children }: AppDirectionProviderProps) {
  return (
    <RadixDirectionProvider dir={dir}>
      <BaseUiDirectionProvider direction={dir}>{children}</BaseUiDirectionProvider>
    </RadixDirectionProvider>
  );
}
