import { expect } from "@playwright/test";
import { test } from "./lib/fixtures";
import { bookTimeSlot, selectFirstAvailableTimeSlotNextMonth } from "./lib/testUtils";

test.describe("Persian booking", () => {
  test.use({ locale: "fa-IR" });

  for (const width of [390, 1280]) {
    test(`shows Persian calendar digits and durations at ${width}px`, async ({ page, users }) => {
      const host = await users.create({ locale: "en" });
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/${host.username}/multiple-duration`);
      await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
      const day = page.locator('[data-testid="day"][data-disabled="false"]').first();
      await expect(day).toHaveText(/[۰-۹]/);
      await expect(page.getByTestId("selected-month-label").first()).toHaveText(/[۰-۹]{4}/);
      const duration = page.getByTestId("multiple-choice-60mins").first();
      await expect(duration).toBeVisible();
      await duration.click();
      await expect(duration).toHaveAttribute("data-active", "true");
      await expect(day).toHaveText(/[۰-۹]/);
      await expect(page.getByTestId("day").filter({ hasText: /[0-9]/ })).toHaveCount(0);
      for (const minutes of [30, 60, 90]) {
        await expect(page.getByTestId(`multiple-choice-${minutes}mins`).first()).toBeInViewport({
          ratio: 0.99,
        });
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
    });
  }

  test("books a slot across a Jalali month boundary", async ({ page, users }) => {
    const host = await users.create({ locale: "fa" });
    await page.goto(`/${host.username}/30-min`);
    await selectFirstAvailableTimeSlotNextMonth(page);
    await bookTimeSlot(page, {
      email: users.trackEmail({ username: "persian-guest", domain: "example.com" }),
      name: "علی احمدی",
    });
    await expect(page.getByTestId("success-page")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("lang", "fa");
    await expect(page.getByTestId("success-page")).toContainText(/[۰-۹]{4}/);
  });
});
