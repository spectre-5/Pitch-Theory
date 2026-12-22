// Plays the whole course in a browser: every lesson and test, on a desktop and a phone size, with good and bad answers.
// SITE_URL=https://… runs it against a deployed site instead of a local server.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url)), TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
const server = createServer(async (q, r) => { let u = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (u.endsWith('/')) u += 'index.html'; try { const b = await readFile(join(root, normalize(u))); r.writeHead(200, { 'content-type': TYPES[extname(u)] || 'application/octet-stream' }); r.end(b); } catch { r.writeHead(404); r.end(); } }).listen(0);
const base = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/?$/, '') : `http://localhost:${server.address().port}`;
const C = JSON.parse(await readFile(join(root, 'data/course.json'), 'utf8')), errs = [], br = await chromium.launch();

/* answer the scene on screen; ok = the quality of answer to give */
async function answer(pg, sc, ok, w) {
  if (sc.place) {
    await pg.waitForSelector('.cp', { timeout: 15000 });
    const s = sc.place.spots.find(x => x.ok === ok) || sc.place.spots[0];
    const at = async p => pg.evaluate(p => { const m = document.querySelector('.cb-svg').getScreenCTM(); return [p[0] * m.a + m.e, p[1] * m.d + m.f]; }, p);
    await pg.locator('.cb-board').scrollIntoViewIfNeeded(); await pg.evaluate(() => document.querySelector('.cb-board').scrollIntoView({ block: 'center' }));
    /* wait until the page has stopped scrolling and the fonts have settled the layout */
    for (let y = -1, n; (n = await pg.evaluate(() => document.querySelector('.cb-board').getBoundingClientRect().top)) !== y; y = n) await pg.waitForTimeout(120);
    const from = await at(await pg.evaluate(() => document.querySelector('.cp').getAttribute('transform').match(/[\d.]+/g).map(Number))), to = await at(s.at);
    await pg.mouse.move(...from); await pg.mouse.down(); await pg.mouse.move((from[0] + to[0]) / 2, (from[1] + to[1]) / 2); await pg.mouse.move(...to); await pg.mouse.up();
    await pg.click('[data-a=set]');
  } else {
    if (!(await pg.waitForSelector('.copt', { timeout: 12000 }).then(() => 1, () => 0))) { errs.push(`${w}px ${sc.q}: the answers never appear at ${pg.url()}`); return false; }
    let i = sc.opts.findIndex(o => o.ok === ok); if (i < 0) i = sc.opts.findIndex(o => o.ok === 0);
    await pg.click(`.copt[data-i="${i}"]`); ok = sc.opts[i].ok;
  }
  if (!(await pg.waitForSelector('.fb-go', { timeout: 12000 }).then(() => 1, () => 0))) { errs.push(`${w}px ${sc.q}: no feedback (${await pg.textContent('.cq-fb')})`); return false; }
  const v = await pg.textContent('.fb-v'), want = ['This one costs you', 'It works, but there is better', 'Best answer'][ok];
  if (v !== want) errs.push(`${w}px ${sc.q}: "${v}" instead of "${want}"`);
  if (/undefined|NaN|\[\[/.test(await pg.textContent('#lesson'))) errs.push(`${w}px ${sc.q}: bad text`);
  return true;
}

async function walk(w, h, parts, ok, motion) {
  const cx = await br.newContext({ viewport: { width: w, height: h } }), pg = await cx.newPage(); let where = '';
  /* moves are cut short so the walk stays quick; one lesson per size runs at full speed */
  const fast = () => { const p = performance.now.bind(performance), s = window.setTimeout; performance.now = () => p() * 12; const r = window.requestAnimationFrame; window.requestAnimationFrame = f => r.call(window, t => f(t * 12)); window.setTimeout = (f, t, ...a) => s(f, (t || 0) / 12, ...a); };
  if (!motion) await pg.addInitScript(fast);
  pg.on('pageerror', e => errs.push(`${w}px ${where}: ${e.message}`));
  for (const P of parts) for (const id of [...P.lessons, P.test]) {
    where = id; const l = C.L[id]; await pg.goto(`${base}/course/${id}/`); await pg.waitForFunction(k => document.documentElement.dataset.view === k, 'l-' + id);
    if (l.scenes && await pg.isVisible('#clIdea')) errs.push(`${id}: the idea shows before the question`);
    for (const sc of l.scenes || l.qs) { if (!(await answer(pg, sc, ok, w))) return cx.close(); await pg.click('[data-a=next]'); }
    if (l.scenes) { if (!(await pg.isVisible('#clIdea'))) errs.push(`${id}: the idea never shows`); }
    else { const s = await pg.textContent('.cl-score'); if (ok === 2 && !s.startsWith(String(l.qs.length))) errs.push(`${id}: full marks gives ${s}`); }
    const sw = await pg.evaluate(() => document.documentElement.scrollWidth); if (sw > w) errs.push(`${id} scrolls sideways at ${w}px (${sw})`);
    if (motion) break;
  }
  if (!motion) {
    const p = await pg.evaluate(() => JSON.parse(localStorage.getItem('pt-course'))); const all = parts.flatMap(P => ok === 2 ? [...P.lessons, P.test] : P.lessons);
    all.forEach(id => { if (!p[id] || !p[id].done) errs.push(`${w}px ${id}: progress not saved`); });
  }
  await cx.close();
}
const half = [C.parts.slice(0, 3), C.parts.slice(3)];
await Promise.all([walk(1366, 768, half[0], 2), walk(1366, 768, half[1], 2), walk(390, 844, half[0], 0), walk(390, 844, half[1], 1), walk(1280, 800, half[0], 2, true)]);
await br.close(); server.close();
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('Course: every lesson and test plays, on desktop and phone sizes.');
