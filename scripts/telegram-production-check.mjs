import { chromium, expect } from "@playwright/test";
import { mkdir } from "node:fs/promises";
const browser = await chromium.launch({ channel: "msedge" });
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  reducedMotion: "reduce",
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await mkdir("output/qa", { recursive: true });
await page.goto("https://motorpoint.vercel.app");
await page
  .getByRole("button", { name: "Задать вопрос администратору" })
  .click();
const inquiry = page.getByRole("dialog");
await inquiry.getByLabel("Имя", { exact: true }).fill("ТЕСТ · проверка сайта");
await inquiry.getByLabel("Телефон", { exact: true }).fill("+79990000000");
await inquiry
  .getByLabel("Ваш вопрос")
  .fill(
    "ТЕСТ интеграции: вопрос с опубликованного сайта. Это проверка, связываться ни с кем не нужно.",
  );
await inquiry.getByRole("checkbox").check();
await inquiry
  .getByRole("button", { name: "Отправить вопрос", exact: true })
  .click();
await expect(
  inquiry.getByRole("heading", { name: "Вопрос отправлен" }),
).toBeVisible({ timeout: 25000 });
await inquiry.getByRole("button", { name: "Готово", exact: true }).click();
await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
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
  await booking.getByRole("combobox", { name: label, exact: true }).fill(value);
  await booking.getByRole("option", { name: value, exact: true }).click();
}
await booking.getByRole("checkbox", { name: /Замена моторного масла/ }).check();
await booking.getByRole("button", { name: "Далее: дата и время" }).click();
await booking.locator(".day:not([disabled])").last().click();
await booking.locator(".time-slot:not([disabled])").first().click();
await booking.getByRole("button", { name: "Далее: контакты" }).click();
await booking.getByLabel("Имя", { exact: true }).fill("ТЕСТ · проверка записи");
await booking.getByLabel("Телефон", { exact: true }).fill("+79990000000");
await booking.getByLabel("Telegram (необязательно)").fill("@example_user");
await booking
  .getByLabel("Комментарий (необязательно)")
  .fill(
    "ТЕСТ: проверка записи с сайта. Это не реальный визит. Клиенту писать не нужно.",
  );
await booking.getByRole("checkbox").check();
await page.screenshot({ path: "output/qa/telegram-booking-production.png" });
await booking
  .getByRole("button", { name: "Отправить заявку", exact: true })
  .click();
await expect(
  booking.getByRole("heading", { name: "Заявка отправлена" }),
).toBeVisible({ timeout: 25000 });
await expect(booking.getByText(/Администратор получил заявку/)).toBeVisible();
expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain(
  "79990000000",
);
await page.screenshot({ path: "output/qa/telegram-success-production.png" });
await booking.getByRole("button", { name: "Вернуться на главную" }).click();
await expect(page.locator("dialog[open]")).toHaveCount(0);
expect(errors).toEqual([]);
console.log(
  "Production inquiry and booking delivered; contacts absent from localStorage; home action works.",
);
await browser.close();
