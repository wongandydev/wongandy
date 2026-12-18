// Renders scripts/og-template.html to public/og.png (1200x630). Run: npm run og
import { chromium } from 'playwright';
import { fileURLToPath } from 'node:url';
const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto('file://' + here('./og-template.html'));
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: here('../public/og.png') });
await browser.close();
