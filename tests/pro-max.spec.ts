import { test, expect } from "@playwright/test";
test.use({
  baseURL: "http://127.0.0.1:5173",
  viewport: { width: 375, height: 844 },
});
test("клавиатурный выбор остаётся видимым; выбранную услугу можно убрать", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator("#hero")
    .getByRole("link", { name: "Рассчитать стоимость" })
    .click();
  const input = page
    .locator("#booking")
    .getByRole("combobox", { name: "Марка автомобиля" });
  await input.focus();
  for (let i = 0; i < 12; i++) await page.keyboard.press("ArrowDown");
  expect(
    await input.evaluate((e) => {
      const a = document
        .getElementById(e.getAttribute("aria-activedescendant")!)!
        .getBoundingClientRect();
      const l = document
        .getElementById(e.getAttribute("aria-controls")!)!
        .getBoundingClientRect();
      return a.top >= l.top && a.bottom <= l.bottom;
    }),
  ).toBe(true);
  await page.keyboard.press("Escape");
  const calc = page.locator("#booking");
  await calc.getByRole("checkbox", { name: /Замена моторного масла/ }).check();
  await calc
    .getByRole("button", {
      name: "Убрать: Замена моторного масла",
      exact: true,
    })
    .click();
  await expect(
    calc.getByRole("checkbox", { name: /Замена моторного масла/ }),
  ).not.toBeChecked();
});
test("крупный текст и отказ загрузки фотографии", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.addStyleTag({ content: ":root{font-size:200% !important}" });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto("/");
  await page.route("**/images/equipment-2.webp", (r) => r.abort());
  await page.locator("#about .equipment-photo").first().click();
  await expect(page.locator(".photo-viewer")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByText("Не удалось загрузить фотографию", { exact: true }),
  ).toBeVisible();
  await page.unroute("**/images/equipment-2.webp");
  await page.getByRole("button", { name: "Повторить загрузку фото" }).click();
  await expect(page.locator(".photo-viewer img")).toHaveAttribute(
    "src",
    "/images/equipment-2.webp",
  );
});
