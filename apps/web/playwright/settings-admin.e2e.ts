import { expect } from "@playwright/test";
import { test } from "./lib/fixtures";

test.describe.configure({ mode: "parallel" });

test.describe("Settings/admin tests", () => {
  test("should render /settings/admin page", async ({ page, users }) => {
    const user = await users.create({
      role: "ADMIN",
      locale: "en",
    });
    await user.apiLogin();

    await page.goto("/settings/admin");

    await expect(page.getByRole("heading", { name: "Feature flags" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
  });
  test("renders the Persian admin views right-to-left", async ({ page, users }) => {
    const user = await users.create({ role: "ADMIN", locale: "fa" });
    await user.apiLogin();

    await page.goto("/settings/admin");
    await expect(page.getByRole("heading", { name: "پرچم‌های قابلیت" })).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");

    await page.goto("/settings/admin/lockedSMS");
    await expect(page.getByRole("button", { name: "قفل ارسال پیامک کاربر" })).toBeVisible();
    await expect(page.getByRole("textbox", { name: "شناسهٔ تیم" })).toBeVisible();

    await page.goto("/settings/admin/users");
    await expect(page.getByPlaceholder("نام کاربری یا ایمیل")).toBeVisible();
  });
});
