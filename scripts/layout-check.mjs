import { chromium } from "@playwright/test";
const browser = await chromium.launch({ channel: "msedge", headless: true });
const page = await browser.newPage({
  viewport: { width: 360, height: 844 },
  reducedMotion: "reduce",
});
await page.goto("http://127.0.0.1:5173/");
await page.evaluate(() => document.fonts.ready);
console.log(
  await page.evaluate(() =>
    [...document.querySelectorAll("body *")]
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        return (
          rect.width > 0 && (rect.right > innerWidth + 1 || rect.left < -1)
        );
      })
      .map((element) => ({
        tag: element.tagName,
        class: element.className,
        text: element.textContent?.slice(0, 90),
        width: element.getBoundingClientRect().width,
        right: element.getBoundingClientRect().right,
      }))
      .slice(0, 20),
  ),
);
await browser.close();
