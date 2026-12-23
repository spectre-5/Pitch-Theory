// Checks the course on the built site, at desktop and phone width: the way in from the homepage, every course page, and each level's
// challenge played twice (six right, then nine right) by mouse, touch and keyboard. In Level 5 the three instructions are marked in the match, and the last two questions depend on it.
//
//   node tests/course.mjs              SITE_URL=<address> tests a deployed copy, SHOTS=<folder> also saves pictures,
//                                       LEVEL=<n> plays only that level's challenge
import { createServer } from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg' };
const server = createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(req.url.split('?')[0])).replace(/^([/\\])+/, ''); if (!path || path.endsWith('/')) path += 'index.html';
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const base = process.env.SITE_URL ? process.env.SITE_URL.replace(/\/?$/, '') : `http://localhost:${server.address().port}`;
const QS = {}; for (const n of [1, 2, 3, 4, 5]) QS[n] = JSON.parse(await readFile(join(root, `content/course/questions${n > 1 ? n : ''}.json`), 'utf8'));
const pages = (await readdir(join(root, 'course'), { withFileTypes: true })).filter(d => d.isDirectory()).map(d => d.name);

const errs = [], br = await chromium.launch();
const SIZES = { desktop: { viewport: { width: 1366, height: 800 } }, phone: { viewport: { width: 390, height: 844 }, hasTouch: true } };
async function visit(name, setup = {}) {
  const cx = await br.newContext(SIZES[name]), p = await cx.newPage(); p.setDefaultTimeout(9000);
  p.on('pageerror', e => errs.push(`${name} ${new URL(p.url()).pathname}: ${e.message}`));
  p.on('response', r => { if (r.status() >= 400 && r.url().startsWith(base)) errs.push(`${name}: ${r.status()} ${r.url()}`); });
  await p.addInitScript(({ fast, dark }) => {
    if (dark) localStorage.setItem('pt-theme', 'dark');
    if (!fast) return; /* animations at six times the speed */
    const pn = performance.now.bind(performance), s = setTimeout, r = requestAnimationFrame;
    performance.now = () => pn() * 6; window.requestAnimationFrame = f => r(t => f(t * 6)); window.setTimeout = (f, t, ...a) => s(f, (t || 0) / 6, ...a);
  }, setup);
  const shot = (f, full) => process.env.SHOTS && p.screenshot({ path: join(process.env.SHOTS, `${name}-${f}.png`), fullPage: !!full });
  const fits = async () => { const w = await p.evaluate(() => document.documentElement.scrollWidth); if (w > p.viewportSize().width) errs.push(`${name} ${new URL(p.url()).pathname} scrolls sideways (${w}px)`); };
  const at = async want => { await p.waitForURL(base + want); await p.waitForTimeout(250); await fits(); };
  return { cx, p, shot, fits, at };
}

for (const name of Object.keys(SIZES)) {
  /* the way in: homepage, course, first lesson, next lesson, and back to the course with one lesson marked as read */
  {
    const { cx, p, shot, at } = await visit(name);
    await p.goto(base + '/'); await p.waitForTimeout(900); await shot('1-home');
    await p.click('.hero a[href="/course/"]'); await at('/course/'); await p.waitForTimeout(400); await shot('2-course'); await shot('2-course-all', true);
    if (await p.locator('.now span').textContent() !== 'Start here') errs.push(`${name}: a new reader is not told to start`);
    await p.click('.now'); await at('/course/space-time-numbers/'); await shot('3-lesson');
    await p.locator('.next').scrollIntoViewIfNeeded(); await p.waitForTimeout(300); await shot('4-lesson-end');
    await p.click('.next'); await at('/course/pitch-map/'); await p.click('#back'); await at('/course/');
    if (!/pitch-map/.test(await p.getAttribute('.now', 'href')) || await p.locator('.pick a.done').count() !== 1) errs.push(`${name}: the lesson just read is not marked`);
    await shot('5-carry-on');
    /* the menu leads in and out */
    const menu = name === 'phone' ? '.tabbar' : 'nav.main'; await p.click(`${menu} a[href="/managers/"]`); await at('/managers/'); await p.click(`${menu} a[href="/course/"]`); await at('/course/');
    await p.goto(base + '/tactics/rest-defence/'); await p.click('.inco a'); await at('/course/rest-defence/');
    await cx.close();
  }
  /* every page opens, draws its boards and goes somewhere real; dark and easy read hold together */
  {
    const { cx, p, shot, fits } = await visit(name, { dark: name === 'phone' });
    for (const k of pages) {
      await p.goto(`${base}/course/${k}/`); await p.waitForTimeout(80); await fits();
      const bad = await p.evaluate(() => [...document.querySelectorAll('[data-p]')].filter(e => !e.querySelector('svg')).length); if (bad) errs.push(`${name} ${k}: ${bad} boards missing`);
      const to = await p.evaluate(() => [...document.querySelectorAll('main a[href^="/"], header a, .tabbar a')].map(a => a.getAttribute('href')));
      for (const h of new Set(to)) if (!process.env.SITE_URL && !(await readFile(join(root, h, 'index.html')).catch(() => 0))) errs.push(`${name} ${k}: no page at ${h}`);
      if (/challenge|glossary|sources/.test(k)) await shot(k); else { await p.click('#easy'); await fits(); await p.click('#easy'); }
    }
    await p.goto(base + '/course/glossary/'); await p.fill('#find', 'offside'); if (await p.locator('.list dl>div:visible').count() < 2) errs.push(`${name}: glossary search`);
    await p.click('#themeBtn'); const t = await p.evaluate(() => localStorage['pt-theme']); if (t !== (name === 'phone' ? 'light' : 'dark')) errs.push(`${name}: theme ${t}`);
    await cx.close();
  }
  for (const n of process.env.LEVEL ? [+process.env.LEVEL] : [1, 2, 3, 4, 5]) {
    const { cx, p, shot, at, fits } = await visit(name, { fast: true }), seen = [], keys = name === 'desktop' && n === 3;
    await p.goto(base + '/course/'); await p.click(`.chal[data-lv="${n}"]`); await at(`/course/level-${n}-challenge/`);
    const play = async rights => {
      await p.click('.test button.big');
      for (let i = 0; i < 10; i++) {
        const h = (await p.textContent('.t-q h2')).trim(), same = QS[n].filter(q => q.q === h), team = i && n > 3 ? seen.at(-1).slice(-1) : '', q = same.find(q => q.id.endsWith(team)) ?? QS[n].find(q => q.id === `${i + 1}${team}`), ok = i < rights, end = n === 5 && i > 7; if (!q && !end) throw new Error('unknown question: ' + h); seen.push(q.id);
        if (q.watch) await p.waitForSelector('.t-again'); await fits();
        if (q.type === 'zone') await p.locator(`.cb-cell[data-k="${Object.keys(ok ? q.right : q.wrong).find(Boolean)}"]`).click({ position: { x: 12, y: 12 } });
        else if (q.type === 'drag') {
          const to = (ok ? q.spots.find(s => s.ok === 2) : q.spots.find(s => !s.ok) || { at: [50, 34] }).at;
          if (keys) {
            await p.locator('.cb-grab').focus(); const f = q.board.T[q.who], step = async (d, a, b) => { for (let k = 0; k < Math.abs(Math.round(d / 1.5)); k++) await p.keyboard.press(d > 0 ? a : b); };
            await step(to[0] - f[0], 'ArrowRight', 'ArrowLeft'); await step(to[1] - f[1], 'ArrowDown', 'ArrowUp');
          } else {
            const [a, b] = await p.locator('.cb-svg').evaluate((e, to) => { const m = e.getScreenCTM(), t = e.querySelector('.cb-grab').getAttribute('transform').match(/[\d.]+/g).map(Number); return [[t[0] * m.a + m.e, t[1] * m.d + m.f], [to[0] * m.a + m.e, to[1] * m.d + m.f]]; }, to);
            await p.mouse.move(...a); await p.mouse.down(); await p.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); await p.mouse.move(...b); await p.mouse.up();
          }
          await p.locator('.t-ids button').click();
        } else if (q.type === 'tap') {
          const k = q.opts.find(x => ok ? x.ok === 2 : !x.ok).on;
          if (keys) { await p.locator(`.cb-tap[data-k="${k}"]`).focus(); await p.keyboard.press('Enter'); } else await p.click(`.t-ids [data-b="${k}"]`);
        } else await p.click(`.t-opts [data-b="${end ? ok ? 0 : 3 - (i - 8) : q.opts.findIndex(x => ok ? x[1] === 2 : !x[1])}"]`);
        if (q.later) { /* locked in now, marked when the match shows it */
          if (await p.locator('.t-why').count()) errs.push(`${name} ${q.id}: marked before the match`);
          if (i === 4) await shot('level-5-instruction'); await p.click('.t-out .big');
          if (i === 6) for (let k = 4; k < 7; k++) {
            await p.waitForSelector('.t-why'); await fits(); if (k === 4) await shot('level-5-match');
            const v = await p.textContent('.t-why b'), right = k < rights; if ((v === 'Yes.') !== right) errs.push(`${name} level 5, minute ${k}: "${v}"`);
            if (k === 5) { await p.reload(); await p.waitForTimeout(200); if (!/8 of 10/.test(await p.textContent('.big'))) errs.push(`${name} level 5: does not carry on in the match`); await p.click('.big'); await p.waitForSelector('.t-why'); }
            await p.click('.t-out .big');
          }
          continue;
        }
        const v = await p.textContent('.t-why b'); if ((v === 'Yes.') !== ok) errs.push(`${name} ${q.id}: "${v}" to a ${ok ? 'right' : 'wrong'} answer`);
        if (end) await shot(`level-5-review-${i - 7}`);
        if (i === 3) { await p.waitForTimeout(200); await p.reload(); await p.waitForTimeout(200); if (!/5 of 10/.test(await p.textContent('.big'))) errs.push(`${name} level ${n}: does not carry on after a reload`); await p.click('.big'); }
        else await p.click('.t-out .big');
      }
    };
    await play(6); if (!/Six out of ten/.test(await p.textContent('.test h1'))) errs.push(`${name} level ${n}: six right should not pass`);
    const first = seen.splice(0); if (n === 1) await shot('6-missed', true);
    await play(9); await p.waitForTimeout(700); await fits(); if (seen.some(x => first.includes(x))) errs.push(`${name} level ${n}: the second try repeats a question`);
    await shot(`7-badge-${n}`); const won = await p.evaluate(() => Object.keys(JSON.parse(localStorage['pt-learn']).badges).join()); if (won !== String(n)) errs.push(`${name} level ${n}: badge ${won}`);
    await p.click('#back'); await at('/course/'); if (n === 1) await shot('8-course-badge', true);
    await cx.close();
  }
}
await br.close(); server.close();
if (errs.length) { console.error([...new Set(errs)].join('\n')); process.exit(1); }
console.log(`The course works at both sizes: the way in, ${pages.length + 1} pages and five challenges.`);
