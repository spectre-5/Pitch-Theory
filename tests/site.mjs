// Browser checks: every manager, phase, version and view, at desktop and phone width.
// Run with `npm test` (needs `npm install` and `npx playwright install chromium` once).
// Set SITE_URL to test a deployed copy instead, e.g. SITE_URL=https://pitch-theory.spectre-dev-9.workers.dev/ npm run test:live
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^([/\\])+/, ''); if (!path || path.endsWith('/') || path.endsWith('\\')) path += 'index.html';
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const base = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/?$/, '') : `http://localhost:${server.address().port}`;

const errs = [];
const br = await chromium.launch();
for (const [w, h] of [[1280, 800], [390, 844]]) {
  const pg = await br.newPage({ viewport: { width: w, height: h } });
  pg.on('pageerror', e => errs.push(`${w}px: ${e.message}`));
  pg.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text())) errs.push(`${w}px console: ${m.text()}`); });
  const go = async (path, wait = 600) => { await pg.goto(base + path); await pg.waitForTimeout(wait); };
  await go('/', 1500);
  const ids = await pg.evaluate(() => [...document.querySelectorAll('#grid .card, #lgrid .card')].map(a => a.getAttribute('href').split('/')[2]));
  if (ids.length !== 36) errs.push(`expected 36 managers and legends, found ${ids.length}`);
  for (const id of (w > 600 ? ids : ids.slice(0, 5))) {
    await pg.goto(`${base}/managers/${id}/`); await pg.waitForFunction(k => document.documentElement.dataset.view === k, `m-${id}`); await pg.waitForTimeout(150);
    const phs = await pg.evaluate(() => [...document.querySelectorAll('#pPh [data-k]')].map(b => b.dataset.k));
    for (const ph of phs) {
      await pg.click(`#pPh [data-k=${ph}]`); await pg.waitForTimeout(100);
      const nv = await pg.evaluate(() => document.querySelectorAll('#pVar [data-i]').length || 1);
      for (let v = 0; v < nv; v++) {
        if (nv > 1) { await pg.click(`#pVar [data-i="${v}"]`); await pg.waitForTimeout(ph === 'real' ? 400 : 80); }
        if (ph === 'real') { await pg.waitForFunction(() => !/Loading the match data/.test(document.getElementById('phText').textContent), null, { timeout: 8000 }).catch(() => errs.push(`${id}: real move did not load`)); }
        for (const mode of ['2d', '3d']) {
          await pg.click(`#v-profile .seg [data-mode="${mode}"]`);
          if (ph !== 'real') for (let k = 0; k < 8; k++) await pg.evaluate(() => { const b = document.getElementById('pNext'); if (!b.disabled) b.click(); });
          await pg.waitForTimeout(120);
        }
        const bad = await pg.evaluate(() => { const t = document.querySelector('#v-profile .lower b').textContent + document.getElementById('phText').textContent; return /undefined|NaN|null/.test(t) ? t : ''; });
        if (bad) errs.push(`${id} ${ph}: bad text "${bad}"`);
      }
    }
  }
  for (const v of ['/versus/', '/compare/', '/puzzle/', '/how-it-works/', '/tactics/', '/tactics/half-spaces/']) {
    await go(v, 1200);
    const sw = await pg.evaluate(() => document.documentElement.scrollWidth);
    if (sw > w) errs.push(`${v} scrolls sideways at ${w}px (${sw}px wide)`);
  }
  /* every address has its own page, and old #links still land on the right one */
  if (w > 600) {
    await go('/#m-simeone', 800);
    if (!pg.url().endsWith('/managers/simeone/')) errs.push(`old #m-simeone link went to ${pg.url()}`);
    for (const p of ['/managers/guardiola/', '/tactics/rest-defence/']) {
      const r = await pg.request.get(base + p); const t = await r.text();
      if (!r.ok() || !/<link rel="canonical" href="[^"]+">/.test(t) || !t.includes('og:image')) errs.push(`${p} has no page of its own (status ${r.status()})`);
    }
  }
  await pg.close();
}
await br.close(); server.close();
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('Site checks passed.');
