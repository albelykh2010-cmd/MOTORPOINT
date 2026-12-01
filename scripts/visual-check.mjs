import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";
await mkdir("output/qa", { recursive: true });
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 960 },
  reducedMotion: "reduce",
});
await page.goto("http://127.0.0.1:5173/");
await page.evaluate(() => document.fonts.ready);
console.log(
  await page.evaluate(() => {
    const ctx = document.createElement("canvas").getContext("2d");
    ctx.font = "700 52px Benzin";
    return {
      titleWidths: ["Доверьте автомобиль", "тем, кто знает", "своё дело."].map(
        (s) => [s, ctx.measureText(s).width],
      ),
      height: document.documentElement.scrollHeight,
      mainCount: document.querySelectorAll("main").length,
    };
  }),
);
for (const width of [1440, 390]) {
  await page.setViewportSize({ width, height: width === 390 ? 844 : 960 });
  for (const section of [
    "hero",
    "services",
    "calculator",
    "about",
    "team",
    "booking",
    "contacts",
  ]) {
    const locator = page.locator(`#${section}`);
    await locator.evaluate((element) =>
      window.scrollTo({
        top:
          element.id === "hero"
            ? 0
            : element.getBoundingClientRect().top + window.scrollY - 116,
        behavior: "instant",
      }),
    );
    await locator
      .locator("img")
      .evaluateAll((imgs) =>
        Promise.all(imgs.map((img) => img.decode().catch(() => {}))),
      );
    if (section === "contacts")
      await page.waitForSelector("iframe.embedded-map", {
        timeout: 15000,
      });
    await page.screenshot({ path: `output/qa/${section}-${width}.png` });
  }
}
await browser.close();
