// Sanity checks on dist/ (run `npm run build` first): share image tags, JSON-LD, sitemap,
// robots, CNAME and the six analytics events wired in markup/script.
import { readFile, readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const read = (p) => readFile(join(dist, p), 'utf8');
const problems = [];
const need = (ok, msg) => { if (!ok) problems.push(msg); };

const pages = ['index.html', 'hire/index.html', 'projects/index.html', 'projects/work/index.html', 'projects/personal/index.html', 'projects/clear/index.html', 'projects/clear-epassport/index.html', 'projects/clear-release-pipeline/index.html'];
let html = '';
for (const p of pages) {
  const h = await read(p);
  html += h;
  for (const tag of ['og:image', 'og:title', 'og:description', 'og:url', 'twitter:image', 'twitter:card']) need(h.includes(`"${tag}"`), `${p}: missing ${tag}`);
  need(/<link rel="canonical" href="https:\/\/wongandy\.com\//.test(h), `${p}: canonical`);
}
need((await read('index.html')).includes('"@type":"Person"'), 'home: Person JSON-LD');
// Analytics markup: every link that should count is tagged, and the retired names are gone.
const links = [...html.matchAll(/<a\s[^>]*>/g)].map(([tag]) => ({
  href: /\shref="([^"]*)"/.exec(tag)?.[1] ?? '',
  track: /\sdata-track="([^"]*)"/.exec(tag)?.[1],
}));
const tagged = (name, match, events) => {
  const found = links.filter((l) => match(l.href));
  need(found.length > 0, `no ${name} link in built HTML`);
  for (const l of found) need(events.includes(l.track), `${name} link ${l.href.slice(0, 60)} has data-track="${l.track}"`);
};
tagged('mailto', (h) => h.startsWith('mailto:'), ['email_click', 'book_click']);
tagged('/hire', (h) => /^\/hire\/?(#|$)/.test(h), ['hire_click']);
tagged('résumé', (h) => h === '/Resume.pdf', ['resume_click']);
need(links.filter((l) => l.track === 'book_click').length === 1, 'expected exactly one book_click link');
for (const id of ['clear', 'clear-epassport', 'clear-release-pipeline']) need(html.includes(`data-case="${id}"`), `no data-case="${id}"`);
const trackSrc = await read('../src/scripts/track.ts');
for (const ev of ['case_open', 'scroll_75']) need(trackSrc.includes(`track('${ev}'`), `${ev} is not fired in scripts/track.ts`);
need(!/data-track="(hire_cta|work_cta|contact|resume|project_open|skin_override)"/.test(html), 'a retired event name is still in the built HTML');
need((await read('robots.txt')).includes('Sitemap: https://wongandy.com/sitemap-index.xml'), 'robots.txt sitemap line');
need((await read('sitemap-0.xml')).includes('https://wongandy.com/hire/'), 'sitemap lacks /hire/');
need((await read('CNAME')).trim() === 'wongandy.com', 'CNAME');
need((await readdir(dist)).includes('og.png'), 'og.png');

// lib/skin.ts SKIN_BG (the head script runs before the CSS) must match each skin's --bg in themes.css.
const skinSrc = await read('../src/lib/skin.ts');
const themesCss = await read('../src/styles/themes.css');
const bgMap = /SKIN_BG[^=]*=\s*\{([^}]*)\}/.exec(skinSrc)?.[1] ?? '';
const bgEntries = [...bgMap.matchAll(/(\w+):\s*'(#[0-9a-fA-F]{6})'/g)];
need(bgEntries.length === 3, `SKIN_BG: expected 3 skins, found ${bgEntries.length}`);
for (const [, skin, hex] of bgEntries) {
  const block = new RegExp(`data-theme=["']?${skin}["']?[^{]*\\{([^}]*)\\}`).exec(themesCss)?.[1] ?? '';
  const css = /--bg:\s*(#[0-9a-fA-F]{6})/.exec(block)?.[1];
  need(css && css.toLowerCase() === hex.toLowerCase(), `SKIN_BG.${skin} (${hex}) does not match --bg in themes.css (${css ?? 'not found'})`);
}
need(bgMap.length > 0, 'could not read SKIN_BG from lib/skin.ts');

// Non-failing: every visible placeholder still on the site (owner decision pending).
const placeholders = [...html.matchAll(/data-placeholder="([^"]+)"/g)].map((m) => m[1]);
if (placeholders.length) console.warn(`  ⚠ WARNING: ${placeholders.length} data-placeholder marker(s) in dist: ${[...new Set(placeholders)].map((k) => `${k} ×${placeholders.filter((x) => x === k).length}`).join(', ')}`);

console.log(problems.length ? problems.map((p) => '  ✗ ' + p).join('\n') : 'check-built: ok');
process.exit(problems.length ? 1 : 0);
