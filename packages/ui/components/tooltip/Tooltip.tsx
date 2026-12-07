"use client";

import classNames from "@calcom/ui/classNames";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import React from "react";

import type { TooltipSide } from "./tooltip-side";
import { getDocumentDirection, resolveTooltipSide } from "./tooltip-side";

function TooltipContent({
  side,
  className,
  children,
  ...props
}: { side: TooltipSide } & Omit<TooltipPrimitive.TooltipContentProps, "side">) {
  const resolvedSide = resolveTooltipSide(side, getDocumentDirection());

  return (
    <TooltipPrimitive.Content
      {...props}
      className={classNames(
        "calcom-tooltip",
        resolvedSide === "top" && "-mt-7",
        resolvedSide === "left" && "mr-2",
        resolvedSide === "right" && "ml-2",
        "bg-inverted text-inverted relative z-50 rounded-sm px-2 py-1 text-xs font-semibold shadow-lg",
        className && `${className}`
      )}
      side={resolvedSide}
      align="center">
      {children}
    </TooltipPrimitive.Content>
  );
}

export function Tooltip({
  children,
  content,
  open,
  defaultOpen,
  onOpenChange,
  delayDuration,
  side = "top",
  ...props
}: {
  children: React.ReactNode;
  content: React.ReactNode;
  delayDuration?: number;
  open?: boolean;
  defaultOpen?: boolean;
  side?: TooltipSide;
  onOpenChange?: (open: boolean) => void;
} & Omit<TooltipPrimitive.TooltipContentProps, "side">) {
  const Content = (
    <TooltipContent side={side} {...props}>
      {content}
    </TooltipContent>
  );

  if (content === undefined || content === null || content === "") return <>{children}</>;

  const trigger = React.isValidElement(children) ? children : <span>{children}</span>;

  return (
    <TooltipPrimitive.Root
      delayDuration={delayDuration || 50}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}>
      <TooltipPrimitive.Trigger asChild>{trigger}</TooltipPrimitive.Trigger>
      <TooltipPrimitive.Portal>{Content}</TooltipPrimitive.Portal>
    </TooltipPrimitive.Root>
  );
}

export default Tooltip;
