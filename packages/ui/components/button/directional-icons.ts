import type { IconName } from "../icon/Icon";

const DIRECTIONAL_ICONS: ReadonlySet<IconName> = new Set<IconName>([
  "arrow-left",
  "arrow-right",
  "chevron-left",
  "chevron-right",
  "chevrons-left",
  "chevrons-right",
]);

export const isDirectionalIcon = (name: IconName): boolean => DIRECTIONAL_ICONS.has(name);

// These icons point at the inline start/end, so they must mirror when the document is RTL.
export const mirrorInRtl = (name: IconName): string | undefined =>
  isDirectionalIcon(name) ? "rtl:rotate-180" : undefined;
