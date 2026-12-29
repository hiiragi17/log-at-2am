import { expect, test } from "@playwright/test";

test("トップが開く", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("ログは2時に鳴く");
});
