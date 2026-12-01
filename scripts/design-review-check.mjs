import { chromium, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { mkdir } from "node:fs/promises";

await mkdir("output/qa/design-review", { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext({ reducedMotion: "reduce" });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
try {
  for (const width of [320, 360, 375, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
    await page.goto("http://127.0.0.1:5173/");
    await page.evaluate(() => document.fonts.ready);
    const geometry = await page.evaluate(() => ({
      overflow: document.documentElement.scrollWidth > innerWidth,
      nextHeading: document
        .querySelector("#services h2")
        .getBoundingClientRect().top,
    }));
    expect(geometry.overflow, `${width}px overflow`).toBe(false);
    expect(geometry.nextHeading).toBeGreaterThanOrEqual(
      page.viewportSize().height,
    );
    for (const id of [
      "hero",

      "services",
      "about",

      "team",
      "faq",
    ]) {
      const section = page.locator(`#${id}`);
      await section.evaluate((element) =>
        window.scrollTo({
          top:
            element.id === "hero"
              ? 0
              : element.getBoundingClientRect().top + scrollY - 96,
          behavior: "instant",
        }),
      );
      await section
        .locator("img")
        .evaluateAll((images) =>
          Promise.all(images.map((img) => {
            // Hidden carousel slides are lazy; request them explicitly for QA.
            img.loading = "eager";
            return img.decode();
          })),
        );
      await page.screenshot({
        path: `output/qa/design-review/${id}-${width}.png`,
      });
    }
    // The third-party map is checked separately: its controls are supplied by Yandex.
    const accessibility = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .options({ iframes: false })
      .analyze();
    expect(
      accessibility.violations.map((v) => ({
        id: v.id,
        targets: v.nodes.map((n) => n.target),
      })),
    ).toEqual([]);
    console.log({
      width,
      ...geometry,
      ownPageAccessibilityViolations: accessibility.violations.length,
    });
  }
  expect(errors).toEqual([]);
} finally {
  await browser.close();
}
