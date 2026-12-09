import { render, screen } from "@testing-library/react";
import { useState } from "react";
import type { ValueContainerProps } from "react-select";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LimitedChipsContainer } from "./MultiDropdownSelect";

const { useLocaleSpy } = vi.hoisted(() => ({ useLocaleSpy: vi.fn() }));

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => {
    useLocaleSpy();
    useState(0);
    return { t: (key: string, vars?: { count?: number }) => `${key}:${vars?.count ?? ""}` };
  },
}));

vi.mock("react-select", () => ({
  components: {
    ValueContainer: ({ children }: { children: React.ReactNode }) => (
      <div data-testid="container">{children}</div>
    ),
  },
}));

vi.mock("@calcom/ui/components/icon", () => ({ Icon: () => null }));
vi.mock("@calcom/ui/components/form", () => ({ Select: () => null }));

const renderContainer = (hasValue: boolean, chipCount: number) => {
  const chips = Array.from({ length: chipCount }, (_, index) => <span key={index}>{`chip-${index}`}</span>);
  const props = { hasValue, children: [chips, <input key="input" />] } as unknown as ValueContainerProps;
  return <LimitedChipsContainer {...props} />;
};

describe("LimitedChipsContainer", () => {
  beforeEach(() => {
    useLocaleSpy.mockClear();
  });

  // React does not always throw when a hook sits behind an early return, so assert the call itself.
  it("calls useLocale even when there is no value yet", () => {
    render(renderContainer(false, 0));

    expect(useLocaleSpy).toHaveBeenCalledTimes(1);
  });

  it("keeps the hook order stable when the first option gets picked", () => {
    const { rerender } = render(renderContainer(false, 0));

    expect(() => rerender(renderContainer(true, 1))).not.toThrow();
    expect(screen.getByText("chip-0")).toBeInTheDocument();
  });

  it("keeps the hook order stable when the last option gets cleared", () => {
    const { rerender } = render(renderContainer(true, 1));

    expect(() => rerender(renderContainer(false, 0))).not.toThrow();
  });

  it("shows the translated overflow counter once more than two chips are selected", () => {
    render(renderContainer(true, 4));

    expect(screen.getByText("plus_more:2")).toBeInTheDocument();
  });
});
