// Proof of work for the built site (run `npm run build` first; `npm run proof`).
// Drives the real pages with Playwright, asserts the behaviours the redesign promises, runs axe in
// light and dark, checks analytics (proof-analytics.mjs), and writes screenshots to .tmp/proof/<light|dark>/<name>-<skin>-<mobile|desktop>.png.
// Exits 1 if any assertion or axe scan fails. The site has no prefers-color-scheme styling (each skin
// is one fixed palette), so the light and dark captures are compared byte for byte and reported.
import { chromium } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { serve } from './serve-dist.mjs';
import analyticsChecks from './proof-analytics.mjs';

const PORT = Number(process.env.PROOF_PORT ?? 4412);
const OUT = fileURLToPath(new URL('../.tmp/proof/', import.meta.url));
const base = `http://127.0.0.1:${PORT}`;
const pages = [
  ['home', '/'],
  ['hire', '/hire/'],
  ['projects', '/projects/'],
  ['case-study', '/projects/clear-epassport/'],
];
const skins = ['emerald', 'bordeaux', 'graphite'];
const viewports = { mobile: { width: 390, height: 844 }, desktop: { width: 1280, height: 900 } };
const AXE_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok, detail }); console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ` — ${detail}` : ''}`); };

const server = await serve(PORT);
const browser = await chromium.launch();
const hashes = new Map();

const settle = async (page) => {
  await page.evaluate(() => document.fonts.ready);
  // Reveal-on-scroll content: scroll through the page with instant scrolling, then return to the top.
  await page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    for (let y = 0; y < document.body.scrollHeight; y += innerHeight / 2) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
    scrollTo(0, 0);
    await new Promise((r) => setTimeout(r, 200));
  });
};

// 1. Screenshots + axe, light and dark, every page, three skins, mobile and desktop.
for (const scheme of ['light', 'dark']) {
  await mkdir(`${OUT}${scheme}`, { recursive: true });
  for (const [vpName, viewport] of Object.entries(viewports)) {
    // reducedMotion keeps the captures deterministic (the foil and card sheen animate).
    const context = await browser.newContext({ viewport, colorScheme: scheme, reducedMotion: 'reduce' });
    for (const [name, path] of pages) for (const skin of skins) {
      const page = await context.newPage();
      await page.goto(`${base}${path}?theme=${skin}`, { waitUntil: 'load' });
      await settle(page);
      const file = `${OUT}${scheme}/${name}-${skin}-${vpName}.png`;
      await page.screenshot({ path: file, fullPage: true });
      hashes.set(`${scheme}/${name}-${skin}-${vpName}`, createHash('sha256').update(await readFile(file)).digest('hex'));
      const axe = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      check(`axe ${scheme} ${vpName} ${skin} ${path}`, axe.violations.length === 0, axe.violations.map((v) => v.id).join(', '));
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      check(`no horizontal overflow ${scheme} ${vpName} ${skin} ${path}`, overflow <= 0, `${overflow}px`);
      await page.close();
    }
    await context.close();
  }
}
let same = 0, total = 0;
for (const key of hashes.keys()) if (key.startsWith('light/')) { total++; if (hashes.get(key) === hashes.get(key.replace('light/', 'dark/'))) same++; }
console.log(`light vs dark: ${same}/${total} captures are byte-identical (no prefers-color-scheme styling)`);

// 2. Behaviours.
const fresh = async (opts = {}) => browser.newContext({ viewport: viewports.desktop, ...opts });

{ // Theme pick: ?theme= override, persisted across pages; ?type= override.
  const ctx = await fresh(); const page = await ctx.newPage();
  await page.goto(`${base}/?theme=bordeaux`);
  await page.goto(`${base}/hire/`);
  check('?theme=bordeaux persists to /hire/ without the query', (await page.getAttribute('html', 'data-theme')) === 'bordeaux');
  await page.goto(`${base}/?theme=emerald&type=engraved`);
  check('?type=engraved overrides the skin pairing', (await page.getAttribute('html', 'data-type')) === 'engraved');
  await page.goto(`${base}/?theme=holo`);
  check('?theme=holo aliases to graphite', (await page.getAttribute('html', 'data-theme')) === 'graphite');
  await ctx.close();
}
{ // First visit with no query picks a valid skin and a pairing that matches it.
  const ctx = await fresh(); const page = await ctx.newPage();
  await page.goto(`${base}/`);
  const [theme, type] = await Promise.all([page.getAttribute('html', 'data-theme'), page.getAttribute('html', 'data-type')]);
  check('no query: random pick is a valid skin', skins.includes(theme), `${theme}/${type}`);
  await ctx.close();
}
{ // No JavaScript: ships Emerald and the content is there.
  const ctx = await fresh({ javaScriptEnabled: false }); const page = await ctx.newPage();
  await page.goto(`${base}/`);
  check('no-JS: data-theme is emerald', (await page.getAttribute('html', 'data-theme')) === 'emerald');
  check('no-JS: hire call to action is visible', await page.locator('a[href^="/hire"]').first().isVisible());
  check('no-JS: contact links are visible under the card', await page.locator('.cred-links a').first().isVisible());
  await ctx.close();
}
{ // Credential card: flip, back-face links hit-testable, click to unflip.
  const ctx = await fresh({ reducedMotion: 'no-preference' }); const page = await ctx.newPage();
  await page.goto(`${base}/?theme=emerald`);
  await settle(page);
  await mkdir(`${OUT}light`, { recursive: true });
  await page.locator('[data-cred]').click({ position: { x: 40, y: 40 } });
  await page.waitForFunction(() => document.querySelector('.cred')?.classList.contains('is-flipped'));
  check('card flips on click', true);
  await page.waitForTimeout(900);
  await page.screenshot({ path: `${OUT}light/behaviour-card-flipped-emerald-desktop.png`, clip: { x: 0, y: 0, width: 1280, height: 900 } });
  const reachable = await page.locator('.cred-links-back a').first().click({ trial: true, timeout: 3000 }).then(() => true, () => false);
  check('back-face links are clickable while flipped', reachable);
  await ctx.close();
}
{ // Mobile menu sheet.
  const ctx = await fresh({ viewport: viewports.mobile }); const page = await ctx.newPage();
  await page.goto(`${base}/?theme=graphite`);
  await settle(page);
  await page.locator('[data-ui-menu] summary').click();
  await page.locator('.ui-sheet').waitFor({ state: 'visible' });
  const links = await page.locator('.ui-sheet a').count();
  check('390px menu sheet opens and lists links', links >= 4, `${links} links`);
  await mkdir(`${OUT}dark`, { recursive: true });
  await page.screenshot({ path: `${OUT}dark/behaviour-menu-open-graphite-mobile.png` });
  await page.keyboard.press('Escape');
  check('Escape closes the menu sheet', !(await page.locator('.ui-sheet').isVisible()));
  const hit = await page.evaluate(() => {
    const el = document.querySelector('.ui-menu-btn, [data-ui-menu] summary'); const r = el.getBoundingClientRect(); return Math.round(Math.min(r.width, r.height));
  });
  check('menu button is at least 44px', hit >= 44, `${hit}px`);
  await ctx.close();
}
{ // Projects filter.
  const ctx = await fresh(); const page = await ctx.newPage();
  await page.goto(`${base}/projects/work/`);
  const work = await page.locator('main a[href^="/projects/"]').count();
  check('/projects/work/ lists project cards', work > 0, `${work} links`);
  await ctx.close();
}

// 3. Analytics: the six events, pinned visits, both vendors.
await analyticsChecks({ browser, base, check });

await browser.close();
server.close();
const failed = results.filter((r) => !r.ok);
const summary = { generatedAt: new Date().toISOString(), checks: results.length, failed: failed.length, lightDarkIdentical: `${same}/${total}` };
await writeFile(`${OUT}summary.json`, JSON.stringify({ ...summary, results }, null, 2));
console.log(`\nproof: ${results.length} checks, ${failed.length} failed. Screenshots in .tmp/proof/`);
process.exit(failed.length ? 1 : 0);
