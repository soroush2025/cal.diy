import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

import BannerUploader from "./BannerUploader";
import ImageUploader from "./ImageUploader";

const translations: Record<string, Record<string, string>> = {
  fa: {
    avatar: "آواتار",
    upload_target: "بارگذاری {{target}}",
    no_target: "شما در حال حاضر {{target}} ندارید",
  },
  en: {
    avatar: "Avatar",
    upload_target: "Upload {{target}}",
    no_target: "You don't currently have a {{target}}",
  },
};

const mockLocale = vi.hoisted(() => ({ language: "fa" }));

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({
    i18n: { language: mockLocale.language },
    t: (key: string, options?: { defaultValue?: string; target?: string }) =>
      (translations[mockLocale.language][key] ?? options?.defaultValue ?? key).replace(
        "{{target}}",
        options?.target ?? ""
      ),
  }),
}));

const uploaders = [
  {
    name: "ImageUploader",
    renderWithTarget: (target: string) =>
      render(<ImageUploader id="x" buttonMsg="open" handleAvatarChange={vi.fn()} target={target} />),
  },
  {
    name: "BannerUploader",
    renderWithTarget: (target: string) =>
      render(
        <BannerUploader
          id="x"
          buttonMsg="open"
          handleAvatarChange={vi.fn()}
          target={target}
          height={100}
          width={100}
        />
      ),
  },
];

describe.each(uploaders)("$name dialog target", ({ renderWithTarget }) => {
  beforeEach(() => {
    mockLocale.language = "fa";
  });

  test("keeps the English text unchanged", () => {
    mockLocale.language = "en";
    renderWithTarget("avatar");
    fireEvent.click(screen.getByText("open"));

    expect(screen.getByText("Upload avatar")).toBeInTheDocument();
    expect(screen.getByText("You don't currently have a avatar")).toBeInTheDocument();
  });

  test("translates a known target in the dialog title", () => {
    renderWithTarget("avatar");
    fireEvent.click(screen.getByText("open"));

    expect(screen.getByText("بارگذاری آواتار")).toBeInTheDocument();
    expect(screen.getByText("شما در حال حاضر آواتار ندارید")).toBeInTheDocument();
  });

  test("falls back to the raw target when no translation exists", () => {
    renderWithTarget("mascot");
    fireEvent.click(screen.getByText("open"));

    expect(screen.getByText("بارگذاری mascot")).toBeInTheDocument();
  });
});
