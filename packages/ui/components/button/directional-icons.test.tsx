import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Button } from "./Button";
import { isDirectionalIcon, mirrorInRtl } from "./directional-icons";

describe("directional icons", () => {
  it.each([
    "arrow-left",
    "arrow-right",
    "chevron-left",
    "chevron-right",
    "chevrons-left",
    "chevrons-right",
  ] as const)("treats %s as directional", (name) => {
    expect(isDirectionalIcon(name)).toBe(true);
    expect(mirrorInRtl(name)).toBe("rtl:rotate-180");
  });

  it.each([
    "plus",
    "arrow-up-right",
    "external-link",
    "arrow-down",
  ] as const)("does not mirror %s", (name) => {
    expect(isDirectionalIcon(name)).toBe(false);
    expect(mirrorInRtl(name)).toBeUndefined();
  });
});

describe("Button icon mirroring", () => {
  it("mirrors a directional StartIcon in RTL", () => {
    const { container } = render(<Button StartIcon="arrow-left">Back</Button>);
    expect(container.querySelector("svg")).toHaveClass("rtl:rotate-180");
  });

  it("mirrors a directional EndIcon in RTL", () => {
    const { container } = render(<Button EndIcon="chevron-right">Next</Button>);
    expect(container.querySelector("svg")).toHaveClass("rtl:rotate-180");
  });

  it("leaves non-directional icons alone", () => {
    const { container } = render(<Button StartIcon="plus">Add</Button>);
    expect(container.querySelector("svg")).not.toHaveClass("rtl:rotate-180");
  });
});
