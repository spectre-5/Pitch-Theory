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
  /* like Cloudflare's not_found_handling: an address with no file gets 404.html */
  catch { res.writeHead(404, { 'content-type': TYPES['.html'] }); res.end(await readFile(join(root, '404.html')).catch(() => '')); }
}).listen(0);
const base = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/?$/, '') : `http://localhost:${server.address().port}`;

const errs = [];
const br = await chromium.launch();
for (const [w, h] of [[1280, 800], [390, 844]]) {
  const pg = await br.newPage({ viewport: { width: w, height: h } });
  pg.on('pageerror', e => errs.push(`${w}px: ${e.message}`));
  let probing = false; /* the 404 checks expect their own 404s */
  pg.on('console', m => { if (m.type() === 'error' && !/fonts\.g/.test(m.text()) && !(probing && /status of 404/.test(m.text()))) errs.push(`${w}px console: ${m.text()}`); });
  const go = async (path, wait = 600) => { await pg.goto(base + path); await pg.waitForTimeout(wait); };
  await go('/', 1500);
  const home = await pg.evaluate(() => ({ view: document.documentElement.dataset.view, doors: document.querySelectorAll('.doors[data-var=rows] a').length, strip: document.querySelectorAll('#hgrid .card').length, grid: !document.getElementById('v-managers').hidden }));
  if (home.view !== 'home' || home.doors !== 4 || home.strip !== 4 || home.grid) errs.push(`${w}px homepage: ${JSON.stringify(home)}`);
  await go('/managers/', 1200);
  const ids = await pg.evaluate(() => [...document.querySelectorAll('#grid .card, #lgrid .card')].map(a => a.getAttribute('href').split('/')[2]));
  if (ids.length !== 36) errs.push(`expected 36 managers and legends, found ${ids.length}`);
  for (const id of (w > 600 ? ids : ids.slice(0, 5))) {
    await pg.goto(`${base}/managers/${id}/`); await pg.waitForFunction(k => document.documentElement.dataset.view === k, `m-${id}`); await pg.waitForTimeout(150);
    const phs = await pg.evaluate(() => [...document.querySelectorAll('#pPh [data-k]')].map(b => b.dataset.k));
    if (phs.length < 5) errs.push(`${id}: only ${phs.length} phase buttons on the profile`);
    if (!(await pg.evaluate(() => document.getElementById('phName').textContent))) errs.push(`${id}: phase name is empty`);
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
  for (const v of ['/versus/', '/build-your-tactics/', '/how-it-works/', '/tactics/', '/tactics/half-spaces/']) {
    await go(v, 1200);
    const sw = await pg.evaluate(() => document.documentElement.scrollWidth);
    if (sw > w) errs.push(`${v} scrolls sideways at ${w}px (${sw}px wide)`);
  }
  /* markers or player models: markers first, the choice is kept from page to page, and it hides on the whiteboard */
  const looks = v => pg.evaluate(v => { const e = document.querySelector(`#${v} .looks`); return e.hidden ? 'hidden' : e.querySelector('[aria-pressed="true"]').dataset.players; }, v);
  await go('/managers/klopp/', 600); await pg.click('#v-profile [data-mode="3d"]');
  if (await looks('v-profile') !== 'markers') errs.push('players do not start as markers');
  await pg.click('#v-profile [data-players="models"]'); await pg.waitForTimeout(200);
  await go('/versus/', 600); if (await looks('v-versus') !== 'models') errs.push('the choice of player models was not kept');
  await pg.click('#v-versus [data-mode="2d"]'); if (await looks('v-versus') !== 'hidden') errs.push('the choice of players shows on the whiteboard');
  await pg.click('#v-versus [data-mode="3d"]'); await pg.click('#v-versus [data-players="markers"]');
  /* an address with no page: a 404 status and the "Off the pitch" page with the site's navigation */
  probing = true;
  for (const p of ['/managers/nope/', '/no-such-page']) {
    const res = await pg.goto(base + p); await pg.waitForTimeout(800);
    const lost = await pg.evaluate(() => ({ view: document.documentElement.dataset.view, h1: document.querySelector('main:not([hidden]) h1')?.textContent, nav: document.querySelectorAll('nav.main a').length }));
    if (res.status() !== 404 || lost.view !== 'lost' || lost.h1 !== 'Off the pitch' || !lost.nav) errs.push(`${w}px ${p}: not a 404 page (${res.status()} ${JSON.stringify(lost)})`);
  }
  probing = false;
  /* build your tactics: a shared link sets the tactics; finishing plays every manager */
  await go('/build-your-tactics/?t=442-100101020001000-0002102020-k3.2.n4', 1500);
  const bt = await pg.evaluate(() => ({ f: document.querySelector('#tForm [aria-pressed="true"]')?.textContent, handles: document.querySelectorAll('#stT .drag circle').length }));
  if (bt.f !== '4-4-2' || bt.handles !== 10) errs.push(`builder: shared tactics not applied (${bt.f}, ${bt.handles} handles)`);
  /* tap a player: the role picker opens, and picking a role changes the tactics */
  await pg.evaluate(() => { const c = document.querySelectorAll('#stT .drag circle')[8]; c.focus(); c.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); });
  await pg.waitForTimeout(300);
  const rp = await pg.evaluate(() => ({ open: !document.querySelector('#tRole').hidden, n: document.querySelectorAll('#tRole [data-role]').length, cur: document.querySelector('#tRole [aria-checked="true"]')?.dataset.role }));
  if (!rp.open || rp.n !== 3 || rp.cur !== 'f9') errs.push(`builder: role picker wrong ${JSON.stringify(rp)}`);
  await pg.evaluate(() => document.querySelector('#tRole [data-role="tm"]').click()); await pg.waitForTimeout(300);
  await pg.evaluate(() => document.querySelector('#tRole [data-role="f9"]').click()); await pg.waitForTimeout(300);
  await pg.evaluate(() => document.querySelector('#tRole [data-close]').click());
  await pg.click('#tFinish'); await pg.waitForTimeout(2500);
  const bres = await pg.evaluate(() => ({ chips: document.querySelectorAll('#tGroups .chip').length, dna: document.querySelectorAll('#tDnaCards .dnac').length, rep: document.querySelectorAll('#tReport li').length, share: document.querySelector('#tShare')?.value || '' }));
  if (bres.chips !== 36 || !bres.dna || bres.rep !== 5 || !bres.share.includes('?t=442-100101020001000-0002102020-k3.2.n4')) errs.push(`builder results missing: ${JSON.stringify(bres).slice(0, 160)}`);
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
