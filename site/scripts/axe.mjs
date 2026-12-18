// Accessibility check on the built site (run `npm run build` first).
// axe-core: the full WCAG 2.0/2.1/2.2 A + AA rule set, every page in all three skins, at
// desktop and 390px, plus the mobile menu sheet while it is OPEN. Exits 1 on any violation.
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { serve } from './serve-dist.mjs';

const PORT = Number(process.env.AXE_PORT ?? 4410);
const pages = ['/', '/hire/', '/projects/', '/projects/work/', '/projects/personal/', '/projects/clear/', '/projects/clear-epassport/', '/projects/clear-release-pipeline/'];
const skins = ['emerald', 'bordeaux', 'graphite'];
const viewports = [{ name: 'desktop', width: 1280, height: 900 }, { name: 'mobile', width: 390, height: 844 }];

const server = await serve(PORT);
const browser = await chromium.launch();
const failures = [];
let checks = 0;

const scan = async (page, label) => {
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  checks++;
  for (const v of results.violations) failures.push(`${label}: ${v.id} (${v.nodes.length}) ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
};

for (const vp of viewports) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, reducedMotion: 'reduce' });
  for (const path of pages) for (const skin of skins) {
    const page = await context.newPage();
    await page.goto(`http://127.0.0.1:${PORT}${path}?theme=${skin}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await scan(page, `${vp.name} ${skin} ${path}`);
    if (vp.name === 'mobile') {
      await page.locator('[data-ui-menu] summary').click();
      await page.locator('.ui-sheet').waitFor({ state: 'visible' });
      await scan(page, `${vp.name} ${skin} ${path} (menu open)`);
    }
    await page.close();
  }
  await context.close();
}
await browser.close();
server.close();

console.log(`axe: ${checks} scans, ${failures.length} violation(s)`);
for (const f of failures) console.log('  ✗', f);
process.exit(failures.length ? 1 : 0);
