import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { Tooltip } from "./Tooltip";

const renderOpenTooltip = (side: "inline-start" | "inline-end" | "top" | "left") =>
  render(
    <TooltipPrimitive.Provider>
      <Tooltip defaultOpen side={side} content="Hello tooltip">
        <button type="button">trigger</button>
      </Tooltip>
    </TooltipPrimitive.Provider>
  );

const getSide = () =>
  screen.getAllByText("Hello tooltip")[0].closest("[data-side]")?.getAttribute("data-side");

describe("Tooltip side resolution", () => {
  afterEach(() => {
    document.documentElement.removeAttribute("dir");
  });

  it("places inline-end on the right in LTR", () => {
    renderOpenTooltip("inline-end");
    expect(getSide()).toBe("right");
  });

  it("places inline-end on the left in RTL", () => {
    document.documentElement.dir = "rtl";
    renderOpenTooltip("inline-end");
    expect(getSide()).toBe("left");
  });

  it("places inline-start on the right in RTL", () => {
    document.documentElement.dir = "rtl";
    renderOpenTooltip("inline-start");
    expect(getSide()).toBe("right");
  });

  it("keeps physical sides untouched in RTL", () => {
    document.documentElement.dir = "rtl";
    renderOpenTooltip("left");
    expect(getSide()).toBe("left");
  });
});
