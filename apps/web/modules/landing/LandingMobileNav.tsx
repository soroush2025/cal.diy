"use client";

import { Icon } from "@calcom/ui/components/icon";
import { useId, useState } from "react";

import { LanguageSwitcher } from "@components/LanguageSwitcher";

type Props = {
  signInHref: string;
  signUpHref: string | null;
  signInLabel: string;
  signUpLabel: string;
  openLabel: string;
  closeLabel: string;
};

export function LandingMobileNav({ signInHref, signUpHref, signInLabel, signUpLabel, openLabel, closeLabel }: Props) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label={open ? closeLabel : openLabel}
        onClick={() => setOpen((value) => !value)}
        className="text-default hover:bg-subtle focus-visible:ring-emphasis inline-flex h-9 w-9 items-center justify-center rounded-md focus-visible:outline-none focus-visible:ring-2">
        <Icon name={open ? "x" : "menu"} className="h-5 w-5" aria-hidden="true" />
      </button>
      <div
        id={panelId}
        hidden={!open}
        className="bg-default border-subtle absolute inset-x-0 top-full flex flex-col gap-4 border-b px-4 py-4 shadow-sm">
        <LanguageSwitcher />
        <a href={signInHref} className="text-emphasis text-sm font-medium">
          {signInLabel}
        </a>
        {signUpHref ? (
          <a
            href={signUpHref}
            className="bg-brand-default text-brand inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium">
            {signUpLabel}
          </a>
        ) : null}
      </div>
    </div>
  );
}
