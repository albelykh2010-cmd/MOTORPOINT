import { expect, test } from "@playwright/test";
test("Рассчитать открывает запись; шаги проверяют поля и показывают прогресс", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:5173/");
  await page
    .locator("#hero")
    .getByRole("link", { name: "Рассчитать стоимость" })
    .click();
  const booking = page.locator("#booking");
  await expect(page.locator("#calculator,.workspace-tabs")).toHaveCount(0);
  await expect(booking.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "1",
  );
  await booking
    .locator(".multi-step-markers")
    .getByRole("button", { name: "Дата и время" })
    .click();
  await expect(
    booking.getByRole("combobox", { name: "Марка автомобиля" }),
  ).toBeFocused();
  await expect(booking.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "1",
  );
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
  await expect(booking.locator(".estimate-total")).toContainText("1 200");
  await booking.getByRole("button", { name: "Далее: дата и время" }).click();
  await expect(booking.getByRole("progressbar")).toHaveAttribute(
    "aria-valuenow",
    "2",
  );
  await booking.getByRole("button", { name: "Назад", exact: true }).click();
  await expect(booking.locator(".booking-selection")).toContainText(
    "Toyota Camry 2020",
  );
  await expect(page.locator("#reviews")).not.toContainText(
    "Примеры отзывов — вымышленные персонажи",
  );
});
