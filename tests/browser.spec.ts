import { test, expect } from "@playwright/test";

test.use({ baseURL: "http://127.0.0.1:5173" });

for (const viewport of [
  { width: 1440, height: 960 },
  { width: 390, height: 844 },
]) {
  test.describe(`${viewport.width}px`, () => {
    test.use({ viewport });
    test("расчёт → запись → гараж → перенос → отмена", async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto("/");
      await page
        .locator("#hero")
        .getByRole("link", { name: "Рассчитать стоимость" })
        .click();
      const calculator = page.locator("#booking");
      await calculator
        .getByRole("combobox", { name: "Марка автомобиля" })
        .fill("Toy");
      await calculator
        .getByRole("option", { name: "Toyota", exact: true })
        .click();
      await calculator
        .getByRole("combobox", { name: "Модель", exact: true })
        .fill("Cam");
      await calculator
        .getByRole("option", { name: "Camry", exact: true })
        .click();
      await calculator
        .getByRole("combobox", { name: "Год выпуска" })
        .fill("2020");
      await calculator
        .getByRole("option", { name: "2020", exact: true })
        .click();
      await calculator
        .getByRole("checkbox", { name: /Замена моторного масла/ })
        .check();
      await expect(calculator.locator(".estimate-total")).toContainText(
        "1 200",
      );
      await calculator
        .getByRole("button", { name: "Далее: дата и время" })
        .click();
      const booking = page.locator("#booking");
      await booking.getByRole("button", { name: "Назад", exact: true }).click();
      await expect(booking.locator(".booking-selection")).toContainText(
        "Toyota Camry 2020",
      );
      await expect(
        booking.getByRole("combobox", { name: "Марка автомобиля" }),
      ).toHaveCount(0);
      await booking.getByRole("button", { name: "Изменить выбор" }).click();
      await expect(
        booking.getByRole("combobox", { name: "Марка автомобиля" }),
      ).toHaveValue("Toyota");
      await booking
        .getByRole("button", { name: "Далее: дата и время" })
        .click();
      await booking.locator(".day:not([disabled])").last().click();
      await booking.locator(".time-slot:not([disabled])").first().click();
      await booking.getByRole("button", { name: "Далее: контакты" }).click();
      await booking
        .getByRole("button", { name: "Сохранить запись", exact: true })
        .last()
        .click();
      await expect(booking.locator("#name-error")).toBeVisible();
      await expect(booking.locator("#booking-errors")).toBeFocused();
      await booking
        .locator("#booking-errors")
        .getByRole("link", { name: "Введите имя", exact: true })
        .click();
      await expect(booking.getByLabel("Имя", { exact: true })).toBeFocused();
      await booking.getByLabel("Имя", { exact: true }).fill("Тестовый Клиент");
      await expect(booking.locator("#name-error")).toHaveCount(0);
      await booking.getByLabel("Телефон", { exact: true }).fill("+79991234567");
      await booking
        .getByLabel("Комментарий (необязательно)")
        .fill("Текст не должен сохраниться");
      await booking.getByRole("checkbox").check();
      await booking
        .getByRole("button", { name: "Сохранить запись", exact: true })
        .last()
        .click();
      await expect(
        booking.getByRole("heading", { name: "Запись сохранена" }),
      ).toBeVisible();
      const stored = await page.evaluate(
        () => localStorage.getItem("motorpoint:v1") || "",
      );
      expect(stored).not.toMatch(/Тестовый Клиент|79991234567|Текст не должен/);
      const first = JSON.parse(stored).bookings[0];
      await booking
        .getByRole("button", { name: "Вернуться на главную" })
        .click();
      await expect(page.locator("dialog[open]")).toHaveCount(0);
      await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(3);
      if (viewport.width < 768) {
        await page
          .getByRole("button", { name: "Открыть меню", exact: true })
          .click();
        await page
          .locator("#mobile-menu")
          .getByRole("button", { name: "Мой гараж", exact: true })
          .click();
      } else {
        await page
          .locator("header")
          .getByRole("button", { name: "Мой гараж", exact: true })
          .click();
      }
      const dialog = page.getByRole("dialog");
      await dialog.getByRole("tab", { name: "Записи", exact: true }).click();
      await expect(dialog.getByText("Сохранено на устройстве")).toBeVisible();
      await dialog
        .getByRole("button", { name: "Перенести", exact: true })
        .click();
      await booking
        .getByRole("button", { name: "Далее: дата и время" })
        .click();
      const available = booking.locator(".time-slot:not([disabled])");
      await available.nth(1).click();
      await booking.getByRole("button", { name: "Далее: контакты" }).click();
      await booking.getByLabel("Имя", { exact: true }).fill("Тестовый Клиент");
      await booking.getByLabel("Телефон", { exact: true }).fill("+79991234567");
      await booking.getByRole("checkbox").check();
      await booking
        .getByRole("button", { name: "Сохранить изменения", exact: true })
        .click();
      await expect(
        booking.getByRole("heading", { name: "Запись сохранена" }),
      ).toBeVisible();
      const changed = await page.evaluate(
        () => JSON.parse(localStorage.getItem("motorpoint:v1")!).bookings,
      );
      expect(changed).toHaveLength(1);
      expect(changed[0].id).toBe(first.id);
      expect(changed[0].time).not.toBe(first.time);
      await booking.getByRole("button", { name: "Открыть мой гараж" }).click();
      await dialog.getByRole("tab", { name: "Записи", exact: true }).click();
      await dialog
        .getByRole("button", { name: "Отменить", exact: true })
        .click();
      await dialog
        .getByRole("button", { name: "Отменить запись", exact: true })
        .click();
      await expect(
        dialog.getByText("Вы ещё не записаны на обслуживание"),
      ).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).not.toBeVisible();
      expect(errors).toEqual([]);
    });
    test("поиск, пустое состояние, бренд, FAQ и меню", async ({ page }) => {
      await page.goto("/");
      await page
        .getByRole("button", { name: "Все услуги и цены", exact: true })
        .click();
      const prices = page.locator("#prices");
      await prices
        .getByRole("textbox", { name: "Найти услугу, например замену масла" })
        .fill("Несуществующая услуга");
      await expect(
        prices.getByText("По вашему запросу ничего не найдено"),
      ).toBeVisible();
      await prices.getByRole("button", { name: "Сбросить фильтры" }).click();
      await expect(prices.locator(".price-row")).toHaveCount(4);
      await page
        .getByRole("button", { name: "Закрыть диалог", exact: true })
        .click();
      await page
        .locator("#hero")
        .getByRole("link", { name: "Рассчитать стоимость" })
        .click();
      await page
        .locator("#booking")
        .getByRole("combobox", { name: "Марка автомобиля" })
        .fill("Toy");
      await page.getByRole("option", { name: "Toyota", exact: true }).click();
      await expect(
        page
          .locator("#booking")
          .getByRole("combobox", { name: "Марка автомобиля" }),
      ).toHaveValue("Toyota");
      await page
        .getByRole("button", { name: "Закрыть диалог", exact: true })
        .click();
      const question = page
        .locator("#faq")
        .getByRole("button", { name: "Входят ли запчасти в стоимость?" });
      await question.click();
      await expect(question).toHaveAttribute("aria-expanded", "true");
      const faq = page.locator("#faq");
      await expect(faq.locator(".faq-pro-row")).toHaveCount(5);
      await faq
        .getByRole("searchbox", { name: "Найти ответ на вопрос" })
        .fill("запчасти");
      await expect(faq.locator(".faq-pro-row")).toHaveCount(2);
      await expect(faq.locator("mark").first()).toBeVisible();
      await faq
        .getByRole("button", { name: "Очистить поиск вопросов" })
        .click();
      await expect(faq.locator(".faq-pro-row")).toHaveCount(5);
      if (viewport.width < 1025) {
        await page.getByRole("button", { name: "Открыть меню" }).click();
        await expect(page.locator("#mobile-menu")).toBeVisible();
        await page.keyboard.press("Escape");
        await expect(page.locator("#mobile-menu")).not.toBeVisible();
      }
    });
    test("фотографии переключаются с клавиатуры и возвращают фокус", async ({
      page,
    }) => {
      await page.goto("/");
      const opener = page.locator("#about .equipment-photo").first();
      await opener.click();
      const viewer = page.getByRole("dialog");
      await expect(viewer.locator(".lightbox-image")).toHaveAttribute(
        "src",
        "/images/equipment-1.webp",
      );
      await page.keyboard.press("ArrowRight");
      await expect(viewer.locator(".lightbox-image")).toHaveAttribute(
        "src",
        "/images/equipment-2.webp",
      );
      await viewer.getByRole("button", { name: "Предыдущее фото" }).click();
      await expect(viewer.locator(".lightbox-image")).toHaveAttribute(
        "src",
        "/images/equipment-1.webp",
      );
      await page.keyboard.press("ArrowLeft");
      await expect(viewer.locator(".lightbox-image")).toHaveAttribute(
        "src",
        "/images/equipment-4.webp",
      );
      await page.keyboard.press("Escape");
      await expect(opener).toBeFocused();
      await page
        .getByRole("button", { name: "Примеры работ", exact: true })
        .click();
      await page.locator("#cases .case-image").first().click();
      await expect(
        page.locator(".photo-viewer .lightbox-image"),
      ).toHaveAttribute("src", "/images/work-oil.webp");
      await page.keyboard.press("Escape");

      await expect(page.locator("#cases .case-card")).toHaveCount(4);
    });
  });
}
