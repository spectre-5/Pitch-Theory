// Goes through the whole course in a browser on a desktop, a phone (touch) and with the keyboard only: steps every board, answers every
// question once wrongly and once rightly, drags the player, opens a term, and checks saved progress and the refresher.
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
/* animations and reading pauses run twelve times faster */
const fast = () => { const p = performance.now.bind(performance), s = window.setTimeout, r = window.requestAnimationFrame; performance.now = () => p() * 12; window.requestAnimationFrame = f => r.call(window, t => f(t * 12)); window.setTimeout = (f, t, ...a) => s(f, (t || 0) / 12, ...a); };
const okOf = o => Array.isArray(o) ? o[1] : o.ok, VERD = ['Not this one', 'A reasonable choice', 'The strongest choice'];

async function walk(name, opts, mode) {
  const cx = await br.newContext(opts), pg = await cx.newPage(); let at = ''; const bad = m => errs.push(`${name} ${at}: ${m}`);
  await pg.addInitScript(fast); pg.on('pageerror', e => bad(e.message)); pg.setDefaultTimeout(8000);
  const settled = async el => { await el.scrollIntoViewIfNeeded(); await el.evaluate(e => new Promise(done => { let y = -1; const f = () => { const t = e.getBoundingClientRect().top; if (t === y) done(); else { y = t; setTimeout(f, 900); } }; f(); })); };
  const press = async el => { if (mode === 'key') { await el.focus(); await pg.keyboard.press('Enter'); } else if (mode === 'touch') { await settled(el); await el.tap(); } else await el.click(); };
  /* a lesson shows one thing at a time: go on until it is there */
  const turn = async el => { for (let i = 0; i < 80 && !(await el.isVisible()); i++) { const c = pg.locator('[data-a=pnext]'); if (!(await c.count()) || !(await c.isVisible())) return bad('something is never shown'); await press(c); } };
  const verdict = async (b, ok) => { await b.locator('.why').waitFor(); const v = await b.locator('.why-v').first().textContent(); if (v !== VERD[ok]) bad(`"${v}" instead of "${VERD[ok]}"`); };
  /* one question, right or wrong first */
  const answer = async (b, q, right) => {
    await b.locator('.ask-q', { hasText: q.q.slice(0, 40) }).waitFor();
    if (q.right) {
      const good = Object.keys(q.right).find(c => q.right[c][0] === 2), wrong = Object.keys(q.wrong).find(Boolean);
      if (!right) { await press(b.locator(`[data-k="${wrong}"]`)); await verdict(b, 0); }
      await press(b.locator(`[data-k="${good}"]`)); await b.locator('.why.good').waitFor(); return;
    }
    const i = q.opts.findIndex(o => okOf(o) === (right ? 2 : 0)); await press(right && q.type === 'tap' ? b.locator(`[data-k="${q.opts[i].on}"]`) : b.locator(`.opt[data-i="${i}"]`)); await verdict(b, right ? 2 : 0);
  };
  const series = async (b, qs, right) => { for (const [i, q] of qs.entries()) { await answer(b, q, right); const t = i < qs.length - 1 ? 'Next question' : 'Finish', nx = pg.locator('[data-a=pnext]'); if (await nx.count()) { if ((await nx.textContent()) !== t) bad(`the main button does not say "${t}"`); await press(nx); } else await press(b.locator('.ask-m button', { hasText: t })); } };

  const lessons = Object.entries(C.L).filter(([, l]) => l.kind === 'lesson');
  for (const [n, [id, l]] of lessons.entries()) {
    at = id; const right = n > 0; await pg.goto(`${base}/course/${id}/`); await pg.waitForFunction(k => document.documentElement.dataset.view === k, 'l-' + id);
    for (const bl of l.body.filter(b => ['guess', 'board', 'explore', 'task', 'check'].includes(b.k))) {
      const b = pg.locator(`.b-${bl.k}[data-b="${bl.id || ''}"]`); await turn(b);
      if (bl.k === 'guess') { await press(b.locator('.opt').nth(1)); if (!(await pg.locator(`[data-ans="${id}:${bl.id}"]`).textContent()).length) bad('the guess is never answered'); }
      else if (bl.k === 'board') { const N = l.boards[bl.id].steps.length; for (let i = 1; i < N; i++) await press(pg.locator('[data-a=pnext]')); const at = async k => { if (!(await b.locator('.cb-n').textContent()).startsWith(`Step ${k} of ${N}`)) bad(`the board is not on step ${k}`); }; await at(N); await press(pg.locator('[data-a=pback]')); await at(N - 1); }
      else if (bl.k === 'explore') { for (let i = 0; i < l.explore[bl.id].opts.length; i++) { await press(b.locator(`.opt[data-i="${i}"]`)); await b.locator(`.opt.seen[data-i="${i}"]`).waitFor(); } if ((await b.locator('.ask-n').textContent()) !== l.explore[bl.id].done) bad('explore never finishes'); }
      else if (bl.k === 'check') await series(b, l.check, right);
      else {
        const t = l.task[bl.id];
        if (t.type === 'zones') await series(b, t.rounds, right); else if (t.type === 'tap') { for (const o of t.opts) { await press(b.locator(`[data-k="${o.on}"]`)); await verdict(b, o.ok); } }
        else for (const s of t.spots) {
          const g = b.locator('.cb-grab'), pos = () => b.locator('.cb-svg').evaluate((e, p) => { const m = e.getScreenCTM(), t = e.querySelector('.cb-grab').getAttribute('transform').match(/[\d.]+/g).map(Number); return [[t[0] * m.a + m.e, t[1] * m.d + m.f], [p[0] * m.a + m.e, p[1] * m.d + m.f], t]; }, s.at);
          await settled(b.locator('.cb-svg')); const [f, z, now] = await pos();
          if (mode === 'key') { await g.focus(); const dx = Math.round((s.at[0] - now[0]) / 1.5), dy = Math.round((s.at[1] - now[1]) / 1.5); for (let i = 0; i < Math.abs(dx); i++) await pg.keyboard.press(dx > 0 ? 'ArrowRight' : 'ArrowLeft'); for (let i = 0; i < Math.abs(dy); i++) await pg.keyboard.press(dy > 0 ? 'ArrowDown' : 'ArrowUp'); if (!dx && !dy) { await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowLeft'); } await pg.keyboard.press('Enter'); }
          else if (mode === 'touch') { const cd = await cx.newCDPSession(pg), T = (type, p) => cd.send('Input.dispatchTouchEvent', { type, touchPoints: p ? [{ x: p[0], y: p[1] }] : [] }), y0 = await pg.evaluate(() => scrollY); await T('touchStart', f); for (let i = 1; i <= 6; i++) await T('touchMove', [f[0] + (z[0] - f[0]) * i / 6, f[1] + (z[1] - f[1]) * i / 6 + (i < 6 ? 3 : 0)]); await T('touchEnd'); if (Math.abs(await pg.evaluate(() => scrollY) - y0) > 2) bad('dragging scrolls the page'); /* then the same finger presses the button: a quick drag must not swallow that tap */ const st = b.locator('.ask-m button', { hasText: 'Stand here' }); await st.evaluate(e => window.scrollBy(0, Math.max(0, e.getBoundingClientRect().bottom - innerHeight + 120))); await settled(st); const bb = await st.boundingBox(), m = [bb.x + bb.width / 2, bb.y + bb.height / 2]; await T('touchStart', m); await T('touchEnd'); await cd.detach(); }
          else { await pg.mouse.move(...f); await pg.mouse.down(); await pg.mouse.move((f[0] + z[0]) / 2, (f[1] + z[1]) / 2); await pg.mouse.move(...z); await pg.mouse.up(); await b.locator('.ask-m button', { hasText: 'Stand here' }).click(); }
          await verdict(b, s.ok); await press(b.locator('[data-a=again]'));
        }
      }
    }
    const last = await pg.evaluate(() => [...document.querySelectorAll('#lesson section')].pop().className); if (last !== 'lx-src') bad('the sources are not at the end'); { await turn(pg.locator('.lx-src')); if (await pg.locator('[data-a=pnext]').isVisible()) bad('the end has a Continue button'); await pg.reload(); await pg.waitForFunction(k => document.documentElement.dataset.view === k && document.querySelector('.lx[data-at=start]'), 'l-' + id); }
    if (mode === 'key') { await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowRight'); await pg.keyboard.press('ArrowLeft'); if (await pg.locator('.pn:not([hidden])').count() < 1) bad('the arrow keys do not turn the page'); }
    const term = pg.locator('.term').first(); await turn(term); await press(term); if (!(await pg.locator('.termpop').isVisible())) bad('a term does not open'); const pb = await pg.locator('.termpop').boundingBox(); if (pb.x < 0 || pb.x + pb.width > opts.viewport.width) bad('a term opens off the screen'); await pg.keyboard.press('Escape'); if (await pg.locator('.termpop').count()) bad('Escape leaves the term open');
    if (await pg.locator('.lx-toc li').count() < 3) bad('the contents do not list the topics'); if (/undefined|NaN|\[\[|\{\{|\*\*/.test(await pg.locator('#lesson').innerText())) bad('bad text');
    const sw = await pg.evaluate(() => document.documentElement.scrollWidth); if (sw > opts.viewport.width) bad(`scrolls sideways (${sw})`);
  }
  for (const [id, l] of Object.entries(C.L).filter(([, l]) => l.kind === 'check')) { at = id; await pg.goto(`${base}/course/${id}/`); const b = pg.locator('#clQ'); await b.locator('.ask-q').waitFor(); await series(b, l.qs, true); if (!(await b.textContent()).startsWith(`${l.qs.length} of ${l.qs.length}`)) bad('full marks are not full'); }
  at = 'progress'; const p = await pg.evaluate(() => JSON.parse(localStorage.getItem('pt-learn')));
  Object.entries(C.L).filter(([, l]) => l.kind === 'lesson' || l.kind === 'check').forEach(([id]) => { if (!p.done[id]) bad(`${id} is not saved as done`); }); if (Object.keys(p.miss).join() !== lessons[0][0]) bad(`missed ideas: ${Object.keys(p.miss)}`);
  /* four days on, the missed idea is back; answered well, it waits ten days */
  await pg.evaluate(() => { const p = JSON.parse(localStorage.getItem('pt-learn')); Object.values(p.miss).forEach(m => { m.due -= 4 * 864e5; }); localStorage.setItem('pt-learn', JSON.stringify(p)); });
  await pg.goto(`${base}/course/`); await press(pg.locator('.co-due a')); const b = pg.locator('#clQ'); await b.locator('.ask-q').waitFor(); const txt = await b.locator('.ask-q').textContent(), q = Object.values(C.L).flatMap(l => l.check || l.qs || []).find(x => x.q === txt); if (q.idea !== lessons[0][0]) bad('the refresher asks about another idea');
  await answer(b, q, true); await press(b.locator('.ask-m button')); const days = await pg.evaluate(() => (Object.values(JSON.parse(localStorage.getItem('pt-learn')).miss)[0].due - Date.now()) / 864e5); if (Math.round(days) !== 10) bad(`comes back in ${days} days`);
  at = 'glossary'; await pg.goto(`${base}/course/glossary/`); await pg.fill('#glQ', 'overlo'); if (await pg.locator('.gl dl>div:visible').count() !== 1) bad('search'); await pg.fill('#glQ', 'zzz'); if (!(await pg.textContent('#glN')).startsWith('No term')) bad('an empty search says nothing');
  await cx.close();
}
const only = process.argv[2] === 'all' ? '' : process.argv[2], runs = [['desktop', { viewport: { width: 1366, height: 768 } }, 'mouse'], ['phone', { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, 'touch'], ['keyboard', { viewport: { width: 1280, height: 800 } }, 'key'], ['reduced motion', { viewport: { width: 390, height: 700 }, reducedMotion: 'reduce' }, 'mouse']].filter(r => !only || r[0] === only);
await Promise.all(runs.map(r => walk(...r).catch(e => errs.push(`${r[0]}: ${e.message.split('\n').slice(0, 3).join(' ')}`))));
await br.close(); server.close();
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log('Course: every lesson works by mouse, touch and keyboard, and progress is kept.');
