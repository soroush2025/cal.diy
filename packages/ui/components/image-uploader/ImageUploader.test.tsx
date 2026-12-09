import { fireEvent, render, screen } from "@testing-library/react";
import { vi } from "vitest";

import BannerUploader from "./BannerUploader";
import ImageUploader from "./ImageUploader";

const translations: Record<string, string> = {
  avatar: "آواتار",
  upload_target: "بارگذاری {{target}}",
  no_target: "شما در حال حاضر {{target}} ندارید",
};

vi.mock("@calcom/lib/hooks/useLocale", () => ({
  useLocale: () => ({
    t: (key: string, options?: { defaultValue?: string; target?: string }) =>
      (translations[key] ?? options?.defaultValue ?? key).replace("{{target}}", options?.target ?? ""),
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
