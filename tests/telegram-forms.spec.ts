import { expect, test } from "@playwright/test";
test("запись: ошибка сервера видна и сфокусирована, успех содержит квитанцию", async ({
  page,
}) => {
  let fail = true;
  await page.route("**/api/requests", (route) =>
    route.fulfill({
      status: route.request().method() === "GET" ? 200 : fail ? 502 : 200,
      json:
        route.request().method() === "GET"
          ? { enabled: true }
          : fail
            ? { error: "Тестовая ошибка доставки" }
            : { ok: true, id: "receipt-123456" },
    }),
  );
  await page.goto("http://127.0.0.1:5173");
  await page
    .locator("#hero")
    .getByRole("link", { name: "Рассчитать стоимость" })
    .click();
  const booking = page.locator("#booking");
  for (const [label, value] of [
    ["Марка автомобиля", "Toyota"],
    ["Модель", "Camry"],
    ["Год выпуска", "2020"],
  ]) {
    await booking
      .getByRole("combobox", { name: label, exact: true })
      .fill(value);
    await booking.getByRole("option", { name: value, exact: true }).click();
  }
  await booking
    .getByRole("checkbox", { name: /Замена моторного масла/ })
    .check();
  await booking.getByRole("button", { name: "Далее: дата и время" }).click();
  await booking.locator(".day:not([disabled])").last().click();
  await booking.locator(".time-slot:not([disabled])").first().click();
  await booking.getByRole("button", { name: "Далее: контакты" }).click();
  await booking.getByLabel("Имя", { exact: true }).fill("Тестовый клиент");
  await booking.getByLabel("Телефон", { exact: true }).fill("+79990000000");
  await booking.getByRole("checkbox").check();
  await booking
    .getByRole("button", { name: "Отправить заявку", exact: true })
    .click();
  await expect(booking.getByRole("alert")).toBeFocused();
  await expect(booking.getByRole("alert")).toContainText(
    "Тестовая ошибка доставки",
  );
  await expect(booking.getByLabel("Имя", { exact: true })).toHaveValue(
    "Тестовый клиент",
  );
  fail = false;
  await booking
    .getByRole("button", { name: "Отправить заявку", exact: true })
    .click();
  await expect(
    booking.getByRole("heading", { name: "Заявка отправлена" }),
  ).toBeVisible();
  await expect(booking.getByText("Номер заявки: receipt-")).toBeVisible();
});
test("вопрос: ошибка доставки не стирает данные, успех не сохраняет контакты", async ({
  page,
}) => {
  let sent: Record<string, unknown> = {},
    fail = true;
  await page.route("**/api/requests", async (route) => {
    if (route.request().method() === "GET")
      return route.fulfill({ json: { enabled: true } });
    sent = route.request().postDataJSON();
    return route.fulfill({
      status: fail ? 502 : 200,
      json: fail
        ? { error: "Не удалось доставить заявку" }
        : { ok: true, id: "test-request" },
    });
  });
  await page.goto("http://127.0.0.1:5173");
  await page
    .getByRole("button", { name: "Задать вопрос администратору" })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Имя", { exact: true }).fill("Тестовый клиент");
  await dialog.getByLabel("Телефон", { exact: true }).fill("+79991234567");
  await dialog.getByLabel("Telegram (необязательно)").fill("@example_user");
  await dialog.getByLabel("Ваш вопрос").fill("Можно приехать на диагностику?");
  await dialog.getByRole("checkbox").check();
  await dialog
    .getByRole("button", { name: "Отправить вопрос", exact: true })
    .click();
  await expect(dialog.getByRole("alert")).toContainText("Не удалось доставить");
  await expect(dialog.getByLabel("Имя", { exact: true })).toHaveValue(
    "Тестовый клиент",
  );
  fail = false;
  await dialog
    .getByRole("button", { name: "Отправить вопрос", exact: true })
    .click();
  await expect(
    dialog.getByRole("heading", { name: "Вопрос отправлен" }),
  ).toBeVisible();
  expect(sent.kind).toBe("inquiry");
  expect(sent.telegram).toBe("@example_user");
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
    "79991234567",
  );
});
