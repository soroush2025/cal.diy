import { afterEach, describe, expect, it } from "vitest";

import { getDocumentDirection, resolveTooltipSide } from "./tooltip-side";

describe("resolveTooltipSide", () => {
  it.each([
    "top",
    "right",
    "bottom",
    "left",
  ] as const)("keeps the physical side %s in both directions", (side) => {
    expect(resolveTooltipSide(side, "ltr")).toBe(side);
    expect(resolveTooltipSide(side, "rtl")).toBe(side);
  });

  it("maps inline-start to left in LTR and right in RTL", () => {
    expect(resolveTooltipSide("inline-start", "ltr")).toBe("left");
    expect(resolveTooltipSide("inline-start", "rtl")).toBe("right");
  });

  it("maps inline-end to right in LTR and left in RTL", () => {
    expect(resolveTooltipSide("inline-end", "ltr")).toBe("right");
    expect(resolveTooltipSide("inline-end", "rtl")).toBe("left");
  });
});

describe("getDocumentDirection", () => {
  afterEach(() => {
    document.documentElement.removeAttribute("dir");
  });

  it("defaults to ltr when the document has no dir", () => {
    expect(getDocumentDirection()).toBe("ltr");
  });

  it("reads rtl from the html element", () => {
    document.documentElement.dir = "rtl";
    expect(getDocumentDirection()).toBe("rtl");
  });
});
