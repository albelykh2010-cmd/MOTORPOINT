import { expect, test } from "@playwright/test";

test("вложенное фото сохраняет блокировку фона и возвращает фокус в прайс работ", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:5173/");
  await page
    .locator("#about")
    .getByRole("button", { name: "Примеры работ", exact: true })
    .click();
  const opener = page.locator(".case-image").first();
  await opener.click();
  await expect(page.locator(".photo-viewer")).toBeVisible();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe(
    "hidden",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator(".photo-viewer")).toHaveCount(0);
  await expect(opener).toBeFocused();
  expect(await page.evaluate(() => document.body.style.overflow)).toBe(
    "hidden",
  );
  await page.keyboard.press("Escape");
  await expect(page.locator("dialog[open]")).toHaveCount(0);
  expect(await page.evaluate(() => document.body.style.overflow)).not.toBe(
    "hidden",
  );
});

test("добавленные отзывы получают появление и активное меню сбрасывается наверху", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("http://127.0.0.1:5173/");
  await page.locator(".reviews-more").click();
  await expect(page.locator(".review")).toHaveCount(6);
  await page.locator(".review").last().scrollIntoViewIfNeeded();
  await expect(page.locator(".review").last()).toHaveClass(/is-revealed/);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
  await expect(page.locator(".desktop-nav [aria-current]")).toHaveCount(0);
});
