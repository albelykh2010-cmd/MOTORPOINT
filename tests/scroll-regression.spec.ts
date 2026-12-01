import { expect, test } from "@playwright/test";
test("колесо проходит команду, отзывы и контакты без перехвата", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 960 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("http://127.0.0.1:5173/");
  await page.waitForTimeout(2200);
  for (const id of ["team", "reviews", "contacts"]) {
    await page
      .locator(`#${id}`)
      .evaluate((e) =>
        scrollTo({
          top: e.getBoundingClientRect().top + scrollY - 150,
          behavior: "instant",
        }),
      );
    const target = page.locator(
      id === "team"
        ? "#team-roster"
        : id === "reviews"
          ? "#review-roster"
          : ".contact-details",
    );
    await target.hover();
    const before = await page.evaluate(() => scrollY);
    await page.mouse.wheel(0, 320);
    await expect
      .poll(() => page.evaluate(() => scrollY))
      .toBeGreaterThan(before);
  }
  await page.mouse.move(30, 300);
  await page.mouse.wheel(0, 2000);
  await expect
    .poll(() =>
      page.evaluate(() =>
        Math.abs(scrollY + innerHeight - document.documentElement.scrollHeight),
      ),
    )
    .toBeLessThan(3);
  const bottom = await page.evaluate(() => scrollY);
  // Let Chromium finish the previous wheel gesture before reversing it.
  await page.waitForTimeout(300);
  await page.mouse.wheel(0, -500);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(bottom);
  await expect(page.locator("html")).not.toHaveClass(/lenis/);
  await page.setViewportSize({ width: 2560, height: 1440 });
  expect(
    (await page.locator("#services > .container").boundingBox())!.width,
  ).toBe(1408);
  expect(errors).toEqual([]);
});
