// Analytics checks for proof.mjs: the six events, pinned (?theme=) visits, and both vendors.
// Events are recorded through injected window.umami / window.plausible stubs on the built site.
// The vendor wiring only renders with a provider set, so it gets two extra builds (.tmp/dist-*)
// and stand-in vendor scripts that follow each vendor's documented contract. No network.
import { fileURLToPath } from 'node:url';
import { readFile } from 'node:fs/promises';
import { build } from 'astro';
import { serve } from './serve-dist.mjs';

const siteRoot = fileURLToPath(new URL('../', import.meta.url));
const HOUR = 3600e3;

/** Builds the site with `provider` forced on by rewriting src/config.ts in memory. */
async function buildWith(provider) {
  const swaps = [
    ["provider: '' as", `provider: '${provider}' as`],
    ["websiteId: ''", "websiteId: 'proof'"],
    ["plausible: { src: '' }", "plausible: { src: 'https://plausible.io/js/pa-proof.js' }"],
  ];
  const outDir = `${siteRoot}.tmp/dist-${provider}`;
  let swapped = false;
  await build({
    root: siteRoot, outDir, logLevel: 'error',
    vite: { plugins: [{ name: 'proof-provider', enforce: 'pre', transform(code, id) {
      if (!id.endsWith('/src/config.ts')) return;
      for (const [from, to] of swaps) {
        if (!code.includes(from)) throw new Error(`proof: "${from}" not found in src/config.ts`);
        code = code.replace(from, to);
      }
      swapped = true;
      return code;
    } }] },
  });
  if (!swapped) throw new Error('proof: src/config.ts was not transformed');
  return outDir;
}

// Umami: reads data-before-send, sends a pageview on load, then window.umami.track().
const fakeUmami = `(function () {
  var hook = window[document.currentScript.getAttribute('data-before-send')];
  function send(payload) {
    var out = hook ? hook('event', payload) : payload;
    if (out) window.__rec({ n: out.name || 'pageview', d: out.data, tag: out.tag });
  }
  window.umami = { track: function (name, data) { send({ name: name, data: data }); } };
  send({ url: location.pathname });
})();`;
// Plausible: reads the stub's stored options, sends the pageview, then replays queued calls.
const fakePlausible = `(function () {
  var o = window.plausible.o || {}, queue = window.plausible.q || [];
  function track(name, options) {
    var props = o.customProperties ? o.customProperties(name) : {};
    var payload = { n: name, p: Object.assign({}, props, options && options.props) };
    if (o.transformRequest) payload = o.transformRequest(payload);
    if (payload) window.__rec({ n: payload.n, d: payload.p });
  }
  window.__options = o;
  if (o.autoCapturePageviews !== false) track('pageview');
  queue.forEach(function (args) { track.apply(null, args); });
  window.plausible = track;
})();`;

/** What clicking a link with this href should send. */
const expected = (href, path) => {
  if (href.startsWith('mailto:')) return href.includes('?subject=') ? 'book_click' : 'email_click';
  if (/^\/hire\/?(#|$)/.test(href) || (path === '/hire/' && href === '#contact')) return 'hire_click';
  if (href === '/Resume.pdf') return 'resume_click';
  return '';
};

export default async function analyticsChecks({ browser, base, check }) {
  const open = async ({ vendor = 'umami', stub = true, seed, viewport = { width: 1280, height: 900 } } = {}) => {
    const context = await browser.newContext({ viewport, reducedMotion: 'reduce' });
    const log = [];
    await context.exposeFunction('__rec', (e) => log.push(e));
    if (seed) await context.addInitScript((pick) => { if (!localStorage.getItem('aw-skin')) localStorage.setItem('aw-skin', JSON.stringify(pick)); }, seed);
    if (stub) await context.addInitScript((v) => {
      const rec = (n, d) => window.__rec({ n, d, path: location.pathname, ds: { ...document.documentElement.dataset } });
      if (v === 'umami') window.umami = { track: (n, d) => rec(n, d) };
      else window.plausible = (n, o) => rec(n, o.props);
    }, vendor);
    return { context, log, page: await context.newPage() };
  };
  const wait = (page) => page.waitForTimeout(150);
  const clickAll = (page) => page.evaluate(async () => {
    // Cancel navigation; the tracker still sees every click.
    addEventListener('click', (e) => e.preventDefault(), true);
    for (const a of document.querySelectorAll('a[href]')) a.click();
  });
  const bottom = (page) => page.evaluate(async () => {
    document.documentElement.style.scrollBehavior = 'auto';
    dispatchEvent(new KeyboardEvent('keydown')); // only a visitor's scrolling counts
    for (const y of [document.body.scrollHeight, 0, document.body.scrollHeight]) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 100)); }
  });
  const contextOk = (e) => e.d.theme === e.ds.theme && e.d.type === e.ds.type && e.d.hero === e.ds.hero && !!e.d.theme && !!e.d.hero;

  // 1. Every link on every kind of page sends the event its destination calls for, and nothing else.
  for (const path of ['/', '/hire/', '/projects/', '/projects/clear/', '/projects/clear-epassport/']) {
    const { context, log, page } = await open();
    await page.goto(`${base}${path}`);
    const hrefs = await page.$$eval('a[href]', (els) => els.map((a) => a.getAttribute('href')));
    log.length = 0;
    await clickAll(page);
    await wait(page);
    const want = hrefs.map((h) => expected(h, path)).filter(Boolean);
    const got = log.filter((e) => e.n !== 'scroll_75').map((e) => e.n);
    check(`events: links on ${path}`, JSON.stringify(got) === JSON.stringify(want) && want.length > 0, `${got.length}/${want.length}: ${[...new Set(got)].join(', ')}`);
    check(`events: theme, type and hero on ${path}`, log.every(contextOk));
    await context.close();
  }

  // 2. case_open: once per case study page load, from any entry point, and nowhere else.
  for (const vendor of ['umami', 'plausible']) {
    const { context, log, page } = await open({ vendor });
    const opens = () => log.filter((e) => e.n === 'case_open');
    for (const path of ['/', '/hire/', '/projects/', '/projects/work/', '/projects/personal/']) await page.goto(`${base}${path}`);
    await wait(page);
    check(`${vendor}: no case_open off a case study`, opens().length === 0);
    await page.goto(`${base}/projects/clear-epassport/`);
    await wait(page);
    check(`${vendor}: case_open once on direct load, labelled and tagged`, opens().length === 1 && opens()[0].d.label === 'clear-epassport' && contextOk(opens()[0]), JSON.stringify(opens()[0]?.d));
    log.length = 0;
    await page.goto(`${base}/`);
    await page.locator('a.under--strong[href^="/projects/"]').click();
    await page.waitForURL('**/projects/clear/');
    await wait(page);
    check(`${vendor}: case_open once after following a link`, opens().length === 1 && opens()[0].d.label === 'clear', `${opens().length}`);
    await context.close();
  }

  { // A real navigation must not lose the click.
    const { context, log, page } = await open();
    await page.goto(`${base}/`);
    await page.locator('.hero-actions a[href="/hire/"]').click();
    await page.waitForURL('**/hire/');
    await wait(page);
    check('events: hire_click survives the navigation it causes', log.filter((e) => e.n === 'hire_click').length === 1);
    await context.close();
  }

  { // 3. scroll_75: only by scrolling to 75%, once per page load.
    const { context, log, page } = await open();
    const scrolls = () => log.filter((e) => e.n === 'scroll_75').length;
    await page.goto(`${base}/`);
    await page.evaluate(async () => { document.documentElement.style.scrollBehavior = 'auto'; dispatchEvent(new KeyboardEvent('keydown')); scrollTo(0, document.documentElement.scrollHeight * 0.75 - innerHeight - 50); await new Promise((r) => setTimeout(r, 150)); });
    check('scroll_75: not before 75%', scrolls() === 0);
    await bottom(page);
    await wait(page);
    check('scroll_75: once, however often the bottom is reached', scrolls() === 1, `${scrolls()}`);
    await context.close();
  }

  { // Scrolls the browser makes for the visitor do not count; theirs after that do.
    const { context, log, page } = await open();
    const scrolls = () => log.filter((e) => e.n === 'scroll_75').length;
    for (const path of ['/#elsewhere', '/#contact', '/hire/#contact']) {
      await page.goto(`${base}${path}`);
      await page.waitForTimeout(600);
    }
    check('scroll_75: not from landing on a #fragment', scrolls() === 0, `${scrolls()}`);
    await page.goto(`${base}/hire/`);
    await page.mouse.wheel(0, 100000);
    await page.waitForTimeout(1500);
    check('scroll_75: from the mouse wheel', scrolls() === 1, `${scrolls()}`);
    await page.goto(`${base}/`);
    await page.waitForTimeout(2500);
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, document.body.scrollHeight); });
    await wait(page);
    check('scroll_75: a later scroll with no input event (scrollbar drag) counts', scrolls() === 2, `${scrolls()}`);
    await context.close();
  }

  // 4. Pinned visits.
  const pinned = (page) => page.getAttribute('html', 'data-pinned');
  const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('aw-skin')));
  for (const query of ['?theme=bordeaux', '?theme=holo']) {
    const { context, log, page } = await open();
    await page.goto(`${base}/${query}`);
    check(`pinned: ${query} sets data-pinned=1 and saves it`, (await pinned(page)) === '1' && (await saved(page)).pinned === true);
    await clickAll(page); await bottom(page);
    await page.goto(`${base}/projects/clear-epassport/`);
    check(`pinned: ${query} lasts to later pages`, (await pinned(page)) === '1');
    await clickAll(page); await bottom(page);
    await page.goto(`${base}/?type=engraved`);
    check(`pinned: ?type= does not unpin after ${query}`, (await pinned(page)) === '1');
    await wait(page);
    check(`pinned: ${query} sends no events`, log.length === 0, `${log.length}`);
    await context.close();
  }
  for (const [label, path] of [['no query', '/'], ['?type= alone', '/?type=engraved'], ['an unknown ?theme=', '/?theme=nope']]) {
    const { context, log, page } = await open();
    await page.goto(`${base}${path}`);
    await bottom(page); await wait(page);
    check(`pinned: ${label} is not pinned and counts`, (await pinned(page)) === '0' && (await saved(page)).pinned === false && log.length === 1);
    await context.close();
  }
  {
    const old = { theme: 'emerald', type: 'soft', pinned: true, at: Date.now() - 25 * HOUR };
    const { context, page } = await open({ seed: old });
    await page.goto(`${base}/`);
    check('pinned: the pin expires with the pick after 24 hours', (await pinned(page)) === '0');
    await context.close();
  }
  {
    const at = Date.now() - 23 * HOUR;
    const { context, page } = await open({ seed: { theme: 'emerald', type: 'soft', pinned: false, at } });
    await page.goto(`${base}/?theme=emerald`);
    check('pinned: pinning an existing pick restarts its 24 hours', (await saved(page)).at > at + HOUR);
    await context.close();
  }

  // 5. The vendor wiring, on builds with a provider configured.
  const none = await readFile(`${siteRoot}dist/projects/clear-epassport/index.html`, 'utf8');
  check('no provider configured: no vendor script or hook in the page', !/umami\.is|plausible\.io|awBeforeSend|plausible\.init/.test(none));

  for (const [vendor, pattern, script, port] of [
    ['umami', 'https://cloud.umami.is/**', fakeUmami, 4413],
    ['plausible', 'https://plausible.io/**', fakePlausible, 4414],
  ]) {
    const server = await serve(port, await buildWith(vendor));
    const url = `http://127.0.0.1:${port}/projects/clear-epassport/`;
    const run = async (path) => {
      const t = await open({ stub: false });
      let requests = 0;
      await t.context.route(pattern, async (route) => {
        requests++;
        await new Promise((r) => setTimeout(r, 300)); // load-time events must survive a slow vendor
        await route.fulfill({ contentType: 'text/javascript', body: script });
      });
      await t.page.goto(path);
      await t.page.waitForTimeout(600);
      return { ...t, requests: () => requests };
    };

    const a = await run(url);
    const names = a.log.map((e) => e.n).sort().join(', ');
    check(`${vendor} build: one pageview and one case_open`, names === 'case_open, pageview', names);
    const theme = await a.page.getAttribute('html', 'data-theme');
    check(`${vendor} build: pageview and event carry theme, type and hero`, a.log.length === 2 && a.log.every((e) => e.d.theme === theme && e.d.type && e.d.hero === 'none'), JSON.stringify(a.log[0]?.d));
    if (vendor === 'plausible') {
      const o = await a.page.evaluate(() => window.__options);
      check('plausible build: automatic link, download and form events are off', o.outboundLinks === false && o.fileDownloads === false && o.formSubmissions === false);
    } else {
      check('umami build: pageviews are tagged theme/type/hero', a.log.every((e) => e.tag?.startsWith(`${theme}/`)));
    }
    // A pin made elsewhere (another tab, or this page restored from history) silences an open page.
    a.log.length = 0;
    await a.page.evaluate(() => localStorage.setItem('aw-skin', JSON.stringify({ theme: 'emerald', type: 'soft', pinned: true, at: Date.now() })));
    await a.page.evaluate((v) => (v === 'umami' ? window.umami.track('email_click') : window.plausible('email_click')), vendor);
    await a.page.waitForTimeout(100);
    check(`${vendor} build: an already open page goes quiet once pinned`, a.log.length === 0);
    await a.context.close();

    const b = await run(`${url}?theme=graphite`);
    await clickAll(b.page); await bottom(b.page); await wait(b.page);
    check(`${vendor} build: a pinned visit sends no pageview and no events`, b.log.length === 0, `${b.log.length}`);
    // Umami's tag is static (load order), so it is fetched and its sends are cancelled.
    if (vendor === 'plausible') check('plausible build: a pinned visit does not load the script', b.requests() === 0, `${b.requests()}`);
    await b.context.close();
    server.close();
  }
}
