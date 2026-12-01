import { expect, test } from "@playwright/test";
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
