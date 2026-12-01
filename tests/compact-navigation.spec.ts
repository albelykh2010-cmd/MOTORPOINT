import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
for (const width of [390, 1440])
  test(`семь разделов и Tree Nav (${width})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("http://127.0.0.1:5173/");
    await expect(page.locator("main section[id]")).toHaveCount(7);
    await expect(
      page.locator("#calculator,#booking,#prices,#cases"),
    ).toHaveCount(0);
    const trigger = page.getByRole("button", {
      name: "Показать разделы страницы",
    });
    await trigger.focus();
    const nav = page.getByRole("navigation", { name: "Разделы страницы" });
    await expect(nav.getByRole("link")).toHaveCount(7);
    await nav.getByRole("link", { name: "Контакты", exact: true }).click();
    await expect(page.locator("#contacts")).toBeInViewport();
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await expect(page.locator(".section-current")).toHaveText("Контакты");
    await trigger.focus();
    await page.keyboard.press("Escape");
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await page
      .locator("#services")
      .getByRole("button", { name: "Все услуги и цены", exact: true })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await expect(
      page.getByRole("navigation", { name: "Разделы страницы" }),
    ).not.toBeVisible();
    const result = await new AxeBuilder({ page })
      .options({ iframes: false })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(result.violations.map((v) => v.id)).toEqual([]);
  });
