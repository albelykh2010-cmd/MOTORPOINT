import { expect, test } from "@playwright/test";

test("FAQ: поиск по ответам, специальные символы и клавиатура", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:5173/");
  const faq = page.locator("#faq");
  const search = faq.getByRole("searchbox");
  await search.fill("[");
  await expect(
    faq.getByText("Совпадений не найдено.", { exact: false }),
  ).toBeVisible();
  await faq.getByRole("button", { name: "Очистить поиск вопросов" }).click();
  await expect(search).toBeFocused();
  const rows = faq.locator(".faq-pro-row");
  await expect(rows).toHaveCount(5);
  const answer = await rows.first().locator(".faq-pro-answer").textContent();
  const query = answer!.trim().split(/\s+/).slice(0, 3).join(" ");
  await search.fill(query);
  await expect(faq.locator("mark").first()).toBeVisible();
  await expect(faq.locator('.faq-pro-row [aria-expanded="true"]')).toHaveCount(
    1,
  );
  await faq.getByRole("button", { name: "Очистить поиск вопросов" }).click();
  await expect(faq.locator('.faq-pro-row [aria-expanded="true"]')).toHaveCount(
    0,
  );
  await rows.first().getByRole("button").focus();
  await page.keyboard.press("Enter");
  await expect(rows.first().getByRole("button")).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  await rows.nth(1).getByRole("button").click();
  await expect(rows.first().getByRole("button")).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  await expect(rows.nth(1).getByRole("region")).toBeVisible();
});
