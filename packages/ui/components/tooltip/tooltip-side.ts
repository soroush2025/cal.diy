export type PhysicalTooltipSide = "top" | "right" | "bottom" | "left";
export type TooltipSide = PhysicalTooltipSide | "inline-start" | "inline-end";

export function resolveTooltipSide(side: TooltipSide, dir: "ltr" | "rtl"): PhysicalTooltipSide {
  if (side === "inline-start") return dir === "rtl" ? "right" : "left";
  if (side === "inline-end") return dir === "rtl" ? "left" : "right";
  return side;
}

// The tooltip content only mounts client-side (inside a portal), so reading the DOM cannot cause a hydration mismatch.
export function getDocumentDirection(): "ltr" | "rtl" {
  if (typeof document === "undefined") return "ltr";
  return document.documentElement.dir === "rtl" ? "rtl" : "ltr";
}
