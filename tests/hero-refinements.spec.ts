import { expect, test } from "@playwright/test";

test("подсветка цен сбрасывается при возврате на главный экран", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.goto("http://127.0.0.1:5173/");
  const prices = page
    .locator(".desktop-nav")
    .getByRole("link", { name: "Услуги", exact: true });
  await prices.click();
  await expect(prices).toHaveAttribute("aria-current", "location");
  await page.getByRole("link", { name: "MOTORPOINT — на главную" }).click();
  await expect(prices).not.toHaveAttribute("aria-current", "location");
  await expect(page.locator(".desktop-nav [aria-current]")).toHaveCount(0);
  await expect(page.locator("#hero canvas, #hero .forge-light")).toHaveCount(0);
  const book = page
    .locator("#hero")
    .getByRole("button", { name: "Записаться в сервис" });
  await expect(book).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await book.hover();
  await expect(book).not.toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
});
