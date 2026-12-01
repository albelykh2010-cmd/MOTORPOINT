import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
const browser = await chromium.launch({ channel: 'msedge' });
const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: 'no-preference' });
await mkdir('output/qa', { recursive: true });
await page.goto('http://127.0.0.1:5173');
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(2000);
await page.screenshot({path:'output/qa/mobile-header-react-polish.png'});
await page.evaluate(() => scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));
await page.waitForTimeout(800);
await page.screenshot({path:'output/qa/mobile-footer-react-polish.png'});
console.log('mobile footer', await page.locator('.back-top').evaluate(e => {
  const r=e.getBoundingClientRect();return {center:r.left+r.width/2,viewport:innerWidth};
}));
await page.setViewportSize({width:1920,height:1080});
await page.evaluate(() => scrollTo({top:0,behavior:'instant'}));
await page.waitForTimeout(700);
const sizes=[];
await page.evaluate(() => scrollTo({top:300,behavior:'instant'}));
for(let i=0;i<6;i++) {
  await page.waitForTimeout(70);
  sizes.push(await page.locator('.header-inner').evaluate(e=>e.getBoundingClientRect().width));
}
console.log('header transition widths',sizes);
await page.screenshot({path:'output/qa/desktop-header-react-polish.png'});
await browser.close();
