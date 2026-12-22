// Writes a real HTML page for every address on the site, plus sitemap.xml, robots.txt and the link-preview images.
//
//   npm run pages          (needs `npm install` and `npx playwright install chromium` once)
//
// The site is still one app: template.html is the page you edit, and js/app.js renders every view. This script opens
// each address in a headless browser, lets the app render it, and saves the result as e.g. managers/guardiola/index.html
// with that page's own title, description, canonical link and share image. Search engines and link previews read those
// files; visitors get the same app, which simply takes over. Run it after changing template.html, the JS, or the data.
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, join, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { SITE, pathOf, keyOf } from '../js/util.js';

const root = fileURLToPath(new URL('..', import.meta.url));
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png' };
const template = await readFile(join(root, 'template.html'), 'utf8');

/* serve the repo, answering every page address with the unrendered template */
const server = createServer(async (req, res) => {
  const url = decodeURIComponent(req.url.split('?')[0]);
  if (keyOf(url) && (url.endsWith('/') || !extname(url))) { res.writeHead(200, { 'content-type': TYPES['.html'] }); return res.end(template); }
  const path = normalize(url).replace(/^([/\\])+/, '');
  try { const body = await readFile(join(root, path)); res.writeHead(200, { 'content-type': TYPES[extname(path)] || 'application/octet-stream' }); res.end(body); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const local = `http://localhost:${server.address().port}`;

const D = JSON.parse(await readFile(join(root, 'data/site.json'), 'utf8'));
const A = JSON.parse(await readFile(join(root, 'data/articles.json'), 'utf8'));
const LESSONS = JSON.parse(await readFile(join(root, 'data/course.json'), 'utf8')).L;
const KEYS = ['home', 'managers', 'learn', 'course', 'method', 'versus', 'builder', ...D.M.map(m => 'm-' + m.id), ...Object.keys(A.C).map(id => 'c-' + id), ...Object.keys(LESSONS).map(id => 'l-' + id)];
/* views whose content is the same for everyone get their text baked in; the others (live pickers) only get their head tags */
const BAKE = k => /^(home|managers|learn|course|method)$|^[mcl]-/.test(k);
const VIEW = k => k.startsWith('m-') ? 'profile' : k.startsWith('c-') ? 'concept' : k.startsWith('l-') ? 'lesson' : k;
const NAV = k => k.startsWith('m-') ? 'managers' : k.startsWith('c-') ? 'learn' : k.startsWith('l-') ? 'course' : k;

const attr = s => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const br = await chromium.launch();
const pg = await br.newPage({ viewport: { width: 1280, height: 900 } });
const errs = []; pg.on('pageerror', e => errs.push(e.message));
const open = async k => { await pg.goto(local + pathOf(k)); await pg.waitForFunction(k => document.documentElement.dataset.view === k, k, { timeout: 15000 }); await pg.waitForTimeout(120); };

const urls = [];
for (const k of KEYS) {
  await open(k);
  const got = await pg.evaluate(([view, bake]) => {
    const q = s => document.head.querySelector(s);
    let main = null;
    if (bake) {
      const m = document.getElementById('v-' + view).cloneNode(true);
      m.removeAttribute('hidden');
      m.querySelectorAll('#stHome,#stP,#stV,#stCA,#stCB,#stZ').forEach(h => { h.innerHTML = '<p class="loading">Setting out the cones…</p>'; h.className = ''; });
      m.querySelectorAll('.b-check, .b-task, .b-guess, #clQ, .b-explore').forEach(h => { h.innerHTML = '<p class="loading">Setting out the cones…</p>'; });
      main = m.outerHTML;
    }
    return { title: document.title, desc: q('meta[name="description"]').content, canon: q('link[rel="canonical"]').href, ogt: q('meta[property="og:title"]').content, ogd: q('meta[property="og:description"]').content, ogi: q('meta[property="og:image"]').content, main };
  }, [VIEW(k), BAKE(k)]);
  let html = template
    .replace(/<title>[^<]*<\/title>/, `<title>${attr(got.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*">/, `<meta name="description" content="${attr(got.desc)}">`)
    .replace(/<link rel="canonical" href="[^"]*">/, `<link rel="canonical" href="${attr(got.canon)}">`)
    .replace(/<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${attr(got.ogt)}">`)
    .replace(/<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${attr(got.ogd)}">`)
    .replace(/<meta property="og:url" content="[^"]*">/, `<meta property="og:url" content="${attr(got.canon)}">`)
    .replace(/<meta property="og:image" content="[^"]*">/, `<meta property="og:image" content="${attr(got.ogi)}">`)
    .replace(new RegExp(`(data-nav="${NAV(k)}")`, 'g'), '$1 aria-current="page"');
  if (got.main) {
    const v = VIEW(k), re = new RegExp(`<main class="wrap" id="v-${v}"[^>]*>[\\s\\S]*?</main>`);
    if (!re.test(html)) throw new Error('no main for ' + v);
    html = html.replace(re, () => got.main);
    if (v !== 'home') html = html.replace('<main class="wrap" id="v-home">', '<main class="wrap" id="v-home" hidden>');
  } else if (VIEW(k) !== 'home') {
    html = html.replace('<main class="wrap" id="v-home">', '<main class="wrap" id="v-home" hidden>').replace(new RegExp(`<main class="wrap" id="v-${VIEW(k)}" hidden>`), `<main class="wrap" id="v-${VIEW(k)}">`);
  }
  html = html.replace('<html lang="en">', `<html lang="en" data-pre="${k}">`);
  const out = join(root, pathOf(k), 'index.html');
  await mkdir(dirname(out), { recursive: true }); await writeFile(out, html);
  urls.push(SITE + pathOf(k));
}

/* 404.html: the "Off the pitch" page, which Cloudflare serves for any address with no file (not_found_handling in
   wrangler.jsonc). It is static text, so it is cut straight from the template; it has no canonical link and asks not
   to be indexed. The app reads the address and keeps the same page. */
{
  let html = template
    .replace(/<title>[^<]*<\/title>/, '<title>Page not found · Pitch Theory</title>')
    .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="There is no page at this address on Pitch Theory.">\n<meta name="robots" content="noindex">')
    .replace(/<link rel="canonical" href="[^"]*">\n/, '')
    .replace(/<meta property="og:url" content="[^"]*">\n/, '')
    .replace('<main class="wrap" id="v-home">', '<main class="wrap" id="v-home" hidden>')
    .replace('<main class="wrap" id="v-lost" hidden>', '<main class="wrap" id="v-lost">')
    .replace('<html lang="en">', '<html lang="en" data-pre="lost">');
  if (!html.includes('<main class="wrap" id="v-lost">') || html.includes('rel="canonical"')) throw new Error('404 page: template changed');
  await writeFile(join(root, '404.html'), html);
}

/* link-preview images, 1200 × 630, in the dark theme */
await pg.setViewportSize({ width: 1200, height: 630 });
await open('managers');
const thumbs = await pg.evaluate(() => Object.fromEntries([...document.querySelectorAll('#grid .card, #lgrid .card')].map(a => [a.getAttribute('href').split('/')[2], a.querySelector('svg').outerHTML])));
const LOGO = '<svg viewBox="0 0 30 22" width="46" height="34" aria-hidden="true"><rect x="1" y="1" width="28" height="20" rx="2" fill="none" stroke="#e7efe9" stroke-width="1.6"/><line x1="15" y1="1" x2="15" y2="21" stroke="#e7efe9" stroke-width="1.1"/><circle cx="15" cy="11" r="3.6" fill="none" stroke="#e7efe9" stroke-width="1.1"/><path d="M5.5 17 Q9 6.5 21.5 6.8" fill="none" stroke="#5cc48b" stroke-width="2.4" stroke-linecap="round"/><path d="M18.6 4.4 L22.2 6.8 L18.9 9.4" fill="none" stroke="#5cc48b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const card = (eyebrow, title, sub, art, foot) => `<div id="og" style="position:fixed;inset:0;z-index:9999;background:radial-gradient(120% 90% at 85% 10%,#14301f 0%,#0a120e 60%);color:#e7efe9;display:grid;grid-template-columns:1fr 1.02fr;gap:44px;padding:56px 60px 52px;font-family:var(--body);box-sizing:border-box">
  <div style="display:flex;flex-direction:column;min-width:0">
    <div style="display:flex;align-items:center;gap:14px;font:800 34px/1 var(--display);letter-spacing:.03em;text-transform:uppercase">${LOGO}Pitch Theory</div>
    <p style="margin:auto 0 14px;font:600 18px/1 var(--mono);letter-spacing:.14em;text-transform:uppercase;color:#5cc48b">${esc(eyebrow)}</p>
    <h1 style="margin:0;font:900 ${title.length > 18 ? 76 : 96}px/.9 var(--display);text-transform:uppercase;text-wrap:balance">${esc(title)}</h1>
    <p style="margin:18px 0 0;font:500 25px/1.32 var(--body);color:#c2d0c6;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden">${esc(sub)}</p>
    <p style="margin:22px 0 0;font:600 16px/1 var(--mono);letter-spacing:.1em;text-transform:uppercase;color:#8fa396">${esc(foot)}</p>
  </div>
  <div style="display:grid;place-items:center;min-width:0">${art}</div></div>`;
const shot = async (name, html) => {
  await pg.evaluate(h => { document.documentElement.dataset.theme = 'dark'; document.getElementById('og')?.remove(); document.body.insertAdjacentHTML('beforeend', h); }, html);
  await pg.evaluate(() => document.fonts.ready); await pg.waitForTimeout(60);
  await pg.screenshot({ path: join(root, 'img/og', name + '.jpg'), type: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: 1200, height: 630 } });
};
await mkdir(join(root, 'img/og'), { recursive: true });
const pitchBox = svg => `<div style="width:100%;border-radius:16px;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.08),0 30px 60px -30px #000">${svg.replace('<svg ', '<svg style="display:block;width:100%;height:auto" ')}</div>`;
const four = ['guardiola', 'klopp', 'simeone', 'arteta'].filter(id => thumbs[id]);
await open('course');
const lessonArt = await pg.evaluate(() => document.querySelector('.co-th svg').outerHTML);
await shot('course', card('The course', 'Learn how football works', 'Learn to read a match from the beginning, one short lesson at a time.', pitchBox(lessonArt), 'Tactics for fans'));
await open('managers');
await shot('home', card('26 managers · 10 legends', 'How the best coaches really play', 'Watch elite managers’ teams move on a 3D match camera or a coach’s whiteboard, then read how each one plays.', `<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px;width:100%">${four.map(id => pitchBox(thumbs[id])).join('')}</div>`, 'Managers · Tactics explained'));
const SCH = D.SCHOOLS;
for (const m of D.M) {
  await shot('m-' + m.id, card(SCH[m.school].name, m.name, m.ver + ' · ' + (m.form || D.FAM[m.fam].name), pitchBox(thumbs[m.id]), 'Playing style, phase by phase'));
}
for (const [id, c] of Object.entries(A.C)) {
  await open('c-' + id); await pg.setViewportSize({ width: 1200, height: 630 });
  const fig = await pg.evaluate(() => { const s = document.querySelector('#conc figure.fig svg'); return s ? s.outerHTML : ''; });
  await shot('c-' + id, card('Tactics explained · ' + c.cat, c.name, c.sum, fig ? `<div class="fig" style="width:100%;margin:0;max-width:none;background:#111c16;border-radius:16px;padding:14px;box-shadow:0 0 0 1px rgba(255,255,255,.08)">${fig.replace('<svg ', '<svg style="display:block;width:100%;height:auto;max-height:440px" ')}</div>` : '', 'With the managers who use it'));
}

/* sitemap and robots */
const today = new Date().toISOString().slice(0, 10);
await writeFile(join(root, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
await writeFile(join(root, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\n`);

await br.close(); server.close();
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`Wrote ${urls.length} pages, ${urls.length - 6 + 1} share images, sitemap.xml and robots.txt.`);
