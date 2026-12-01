import { chromium, expect } from "@playwright/test";
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({ reducedMotion: "reduce" });
await page.goto("http://127.0.0.1:5173/");
await page.evaluate(() => document.fonts.ready);
for (const [width, height] of [
  [1440, 960],
  [2560, 1440],
  [490, 966],
  [390, 844],
  [360, 844],
]) {
  await page.setViewportSize({ width, height });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  const geometry = await page.evaluate(() => ({
    viewport: innerHeight,
    nextHeading: document
      .querySelector("#advantages h2")
      .getBoundingClientRect().top,
    overflow: document.documentElement.scrollWidth > innerWidth,
  }));
  expect(geometry.nextHeading).toBeGreaterThanOrEqual(height);
  expect(geometry.overflow).toBe(false);
  console.log({ width, height, ...geometry });
}
const about = page.locator("#about");
await expect(about.locator(".about-photo")).toHaveCount(0);
await expect(about.locator(".equipment-photo")).toHaveCount(4);
for (const [index, button] of (await about.locator(".equipment-photo").all()).entries()) {
  if (index > 0) await about.getByRole("button", { name: "Следующее оборудование" }).click();
  await button.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".lightbox-image")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(button).toBeFocused();
}
await page.locator("#contacts").scrollIntoViewIfNeeded();
await expect(page.locator("iframe.embedded-map")).toHaveAttribute(
  "src",
  /^https:\/\/yandex.ru\/map-widget\/v1\//,
);
await page.locator(".map-external").click();
await expect(page.getByRole("dialog").getByRole("link")).toHaveAttribute(
  "href",
  "https://yandex.ru/maps/?ll=30.3351%2C59.9343&z=14&pt=30.3351%2C59.9343%2Cpm2rdm",
);
console.log(
  "Four image dialogs, focus return, Yandex Maps iframe and external link: OK",
);
await browser.close();
