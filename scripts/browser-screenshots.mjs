import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

await mkdir("test-results", { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 960 },
  deviceScaleFactor: 1,
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto("http://127.0.0.1:5173/", { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: "test-results/desktop-hero.png" });
await page.screenshot({
  path: "test-results/desktop-full.png",
  fullPage: true,
});
for (const width of [360, 390, 768, 1024, 1440]) {
  await page.setViewportSize({ width, height: width < 768 ? 844 : 960 });
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await page.screenshot({
    path: `test-results/viewport-${width}.png`,
    fullPage: width === 390,
  });
  const result = await page.evaluate(() => ({
    viewport: innerWidth,
    scroll: document.documentElement.scrollWidth,
    fonts: [...document.fonts].map((f) => ({
      family: f.family,
      status: f.status,
    })),
    broken: [...document.images]
      .filter((i) => i.complete && i.naturalWidth === 0)
      .map((i) => i.src),
  }));
  console.log(JSON.stringify({ width, ...result }));
}
console.log(JSON.stringify({ errors }));
await browser.close();
