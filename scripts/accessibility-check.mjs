import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const browser = await chromium.launch({ channel: "msedge", headless: true });
const context = await browser.newContext({
  viewport: { width: 1440, height: 960 },
  reducedMotion: "reduce",
});
const page = await context.newPage();
await page.goto("http://127.0.0.1:5173/");
await page.evaluate(() => document.fonts.ready);
for (const width of [1440, 390]) {
  await page.setViewportSize({ width, height: 960 });
  for (const mode of ["page", "garage"]) {
    if (mode === "garage") {
      await page
        .locator("footer")
        .getByRole("button", { name: "Мой гараж", exact: true })
        .click();
      await page.getByRole("dialog").waitFor();
    }
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"])
      .analyze();
    console.log(
      JSON.stringify(
        {
          width,
          mode,
          violations: results.violations.map((v) => ({
            id: v.id,
            impact: v.impact,
            nodes: v.nodes.map((n) => ({
              target: n.target,
              summary: n.failureSummary,
            })),
          })),
        },
        null,
        2,
      ),
    );
    if (results.violations.length) process.exitCode = 1;
    if (mode === "garage") await page.keyboard.press("Escape");
  }
}
await browser.close();
