import { test, expect, type Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ baseURL: "http://127.0.0.1:5173" });

async function chooseCar(section: Locator) {
  for (const [label, query, option] of [
    ["Марка автомобиля", "Toy", "Toyota"],
    ["Модель", "Cam", "Camry"],
    ["Год выпуска", "2020", "2020"],
  ]) {
    await section
      .getByRole("combobox", { name: label, exact: true })
      .fill(query);
    await section.getByRole("option", { name: option, exact: true }).click();
  }
}

test("расчёт открывается отдельно и сохраняет выбор после закрытия", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page
    .locator("#hero")
    .getByRole("link", { name: "Рассчитать стоимость" })
    .click();
  const calculator = page.locator("#booking");
  await chooseCar(calculator);
  await calculator
    .getByRole("checkbox", { name: /Замена моторного масла/ })
    .check();
  await expect(calculator.locator(".estimate-total")).toContainText("1 200");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page
    .locator("#hero")
    .getByRole("link", { name: "Рассчитать стоимость" })
    .click();
  await page.getByRole("button", { name: "Изменить выбор" }).click();
  await expect(
    calculator.getByRole("combobox", { name: "Марка автомобиля" }),
  ).toHaveValue("Toyota");
  await expect(
    calculator.getByRole("checkbox", { name: /Замена моторного масла/ }),
  ).toBeChecked();
});
test("прямая запись позволяет выбрать несколько работ и вернуться к резюме", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .locator("header")
    .getByRole("button", { name: "Записаться", exact: true })
    .click();
  const booking = page.locator("#booking");
  await expect(
    booking.getByRole("button", { name: "Далее: дата и время" }),
  ).toBeDisabled();
  await chooseCar(booking);
  await booking
    .getByRole("checkbox", { name: /Замена моторного масла/ })
    .check();
  await booking
    .getByRole("checkbox", { name: /Замена масляного фильтра/ })
    .check();
  await expect(
    booking.getByRole("checkbox", { name: /Замена моторного масла/ }),
  ).toBeChecked();
  await booking.getByRole("button", { name: "Далее: дата и время" }).click();
  await expect(
    booking.getByRole("button", { name: "Далее: контакты" }),
  ).toBeDisabled();
  await booking.locator(".day:not([disabled])").first().click();
  await booking.locator(".time-slot:not([disabled])").first().click();
  await expect(
    booking.getByRole("button", { name: "Далее: контакты" }),
  ).toBeEnabled();
  await booking.getByRole("button", { name: "Назад", exact: true }).click();
  await expect(booking.locator(".booking-selection")).toContainText(
    "Замена моторного масла",
  );
  await expect(booking.locator(".booking-selection")).toContainText(
    "Замена масляного фильтра",
  );
  await expect(booking.getByRole("combobox")).toHaveCount(0);
});

test("галерея доступна, а вкладки гаража помещаются на телефоне", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 844 });
  await page.goto("/");
  await page.locator("#about .equipment-photo").first().click();
  const result = await new AxeBuilder({ page })
    .options({ iframes: false })
    .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(result.violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Открыть меню" }).click();
  await page
    .locator("#mobile-menu")
    .getByRole("button", { name: "Мой гараж", exact: true })
    .click();
  for (const tab of await page.getByRole("tab").all()) {
    const box = await tab.boundingBox();
    expect(box!.x + box!.width).toBeLessThanOrEqual(375);
  }
  await page.getByRole("tab", { name: "История", exact: true }).click();
  await expect(
    page.getByRole("tab", { name: "История", exact: true }),
  ).toHaveAttribute("aria-selected", "true");
});

test("при долгой загрузке карты остаются повтор и внешний переход", async ({
  page,
}) => {
  await page.route("https://yandex.ru/map-widget/**", () => {});
  await page.goto("/");
  await page.locator("#contacts").scrollIntoViewIfNeeded();
  await expect(
    page.getByText("Карта загружается дольше обычного", { exact: true }),
  ).toBeVisible({ timeout: 15000 });
  await expect(
    page.getByRole("button", { name: "Повторить загрузку" }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Открыть Яндекс Карты", exact: true })
    .click();
  await expect(page.getByRole("dialog").getByRole("link")).toHaveAttribute(
    "href",
    /^https:\/\/yandex.ru\/maps\//,
  );
});
