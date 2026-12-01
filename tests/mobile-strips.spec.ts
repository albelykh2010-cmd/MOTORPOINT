import { expect, test } from "@playwright/test";
test.use({ viewport: { width: 390, height: 844 } });
test("мобильные ленты ограничены, карточки по центру, дополнительные отзывы ниже", async ({
  page,
}) => {
  await page.goto("http://127.0.0.1:5173/");
  for (const [label, id, count] of [
    ["Команда", "team-roster", 4],
    ["Отзывы", "review-roster", 2],
  ] as const) {
    const previous = page.getByRole("button", {
      name: `Назад: ${label}`,
      exact: true,
    });
    const next = page.getByRole("button", {
      name: `Далее: ${label}`,
      exact: true,
    });
    await expect(previous).toBeDisabled();
    for (let i = 1; i < count; i++) {
      await next.click();
      await expect
        .poll(() =>
          page.locator(`#${id}`).evaluate((el, index) => {
            const card = el.children[index].getBoundingClientRect();
            const strip = el.getBoundingClientRect();
            return Math.abs(
              card.left + card.width / 2 - strip.left - strip.width / 2,
            );
          }, i),
        )
        .toBeLessThan(2);
    }
    await expect(next).toBeDisabled();
    await previous.click();
    await expect(next).toBeEnabled();
  }
  await page.getByRole("button", { name: "Ещё отзывы", exact: true }).click();
  await expect(page.locator("#review-roster .review")).toHaveCount(2);
  await expect(page.locator("#extra-reviews .review")).toHaveCount(4);
  const cards = await page
    .locator("#extra-reviews .review")
    .evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect();
        return { x: r.x, y: r.y };
      }),
    );
  for (let i = 1; i < cards.length; i++) {
    expect(cards[i].y).toBeGreaterThan(cards[i - 1].y);
    expect(cards[i].x).toBe(cards[0].x);
  }
  await page.screenshot({
    path: "output/qa/mobile-reviews-expanded.png",
    fullPage: true,
  });
});
