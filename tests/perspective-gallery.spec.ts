import { expect, test } from "@playwright/test";

for (const width of [390, 1440]) {
  test(`оснащение: только нижние кнопки и увеличение активного фото (${width})`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 950 });
    await page.goto("http://127.0.0.1:5173/");
    const gallery = page.getByRole("region", { name: "Оснащение мастерской" });
    const photos = gallery.locator(".equipment-photo");
    const next = gallery.getByRole("button", {
      name: "Следующее оборудование",
    });
    const previous = gallery.getByRole("button", {
      name: "Предыдущее оборудование",
    });
    await expect(photos).toHaveCount(4);
    await gallery.scrollIntoViewIfNeeded();
    await gallery
      .locator(".perspective-stage")
      .hover({ position: { x: 20, y: 10 } });
    await expect(photos.first()).toHaveAttribute("aria-current", "true");
    await expect(photos.nth(1)).toBeDisabled();
    await photos.nth(1).evaluate((button: HTMLButtonElement) => button.click());
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await next.focus();
    await page.keyboard.press("Enter");
    await expect(photos.nth(1)).toHaveAttribute("aria-current", "true");
    await photos.nth(1).click();
    await expect(
      page.getByRole("dialog").locator(".lightbox-image"),
    ).toHaveAttribute("src", "/images/equipment-2.webp");
    await page.keyboard.press("Escape");
    await expect(photos.nth(1)).toBeFocused();
    await next.click();
    await next.click();
    await expect(next).toBeDisabled();
    await previous.click();
    await previous.click();
    await previous.click();
    await expect(previous).toBeDisabled();
    await expect(photos.first()).toHaveAttribute("aria-current", "true");
  });
}
