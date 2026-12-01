import { expect, test } from "@playwright/test";

test("Forge: вступление завершается и не повторяется в сессии", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("http://127.0.0.1:5173/");
  await expect(page.locator(".forge-splash")).toHaveCount(1);
  await expect(page.locator(".forge-splash")).toHaveCount(0, { timeout: 5000 });
  await expect(page.locator("#hero h1")).toHaveAccessibleName(
    "Обслуживание с понятной стоимостью.",
  );
  await page.reload();
  await expect(page.locator(".forge-splash")).toHaveCount(0);
  await page
    .locator("#hero")
    .getByRole("button", { name: "Записаться в сервис" })
    .click();
  await expect(page.locator("#booking")).toBeInViewport();
  expect(errors).toEqual([]);
});
