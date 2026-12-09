import { render } from "@testing-library/react";
import { useContext } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { StoreApi } from "zustand";
import { BookerStoreContext, BookerStoreProvider } from "./BookerStoreProvider";
import type { BookerStore } from "./store";

const mockLocale = vi.hoisted(() => ({ language: "en" }));

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({ t: (key: string) => key, i18n: { language: mockLocale.language } }),
}));

describe("BookerStoreProvider calendar system", () => {
  beforeEach(() => {
    vi.setSystemTime(new Date("2026-12-09T10:00:00Z"));
  });

  afterEach(() => {
    mockLocale.language = "en";
    vi.useRealTimers();
  });

  it("moves the store to the Jalali calendar when the language becomes fa", () => {
    let store: StoreApi<BookerStore> | null = null;
    const Probe = () => {
      store = useContext(BookerStoreContext);
      return null;
    };
    // A new element each time, because React skips re-rendering an element it has already rendered.
    const tree = () => (
      <BookerStoreProvider>
        <Probe />
      </BookerStoreProvider>
    );

    const { rerender } = render(tree());
    expect(store?.getState().calendarSystem).toBe("gregory");
    expect(store?.getState().month).toBe("2026-12");

    mockLocale.language = "fa";
    rerender(tree());

    expect(store?.getState().calendarSystem).toBe("persian");
    expect(store?.getState().month).toBe("2026-11-22");
  });
});
