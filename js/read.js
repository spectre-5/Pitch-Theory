import { esc, href } from './util.js';

/* Long-form reading: manager articles and "Tactics explained" pages, built from data/articles.json
   (written as Markdown in content/, converted by tools/build_articles.py). */

export const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const minutes = w => Math.max(1, Math.round(w / 220));

/* **bold**, *italic*, [[concept|text]] and [[m:manager|text]]; links to pages that don't exist yet stay plain text */
export function inline(s, A, MG) {
  let h = esc(s);
  h = h.replace(/\[\[([^|\]]+)\|([^\]]+)\]\]/g, (_, ref, txt) => {
    if (ref.startsWith('m:')) return MG[ref.slice(2)] ? `<a class="ml" href="${href('m-' + ref.slice(2))}">${txt}</a>` : txt;
    return A.C[ref] ? `<a class="cl" href="${href('c-' + ref)}" title="${esc(A.C[ref].sum)}">${txt}</a>` : txt;
  });
  return h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/\*([^*]+)\*/g, '<i>$1</i>');
}

export function sectionsHTML(secs, A, MG, prefix) {
  return secs.map(s => `<section id="${prefix}-${slug(s.h)}"><h2>${esc(s.h)}</h2>${s.b.map(b => b.ul
    ? `<ul>${b.ul.map(li => `<li>${inline(li, A, MG)}</li>`).join('')}</ul>`
    : `<p>${inline(b.p, A, MG)}</p>`).join('')}</section>`).join('');
}

export const tocHTML = (secs, prefix) => `<ol>${secs.map(s => `<li><a href="#${prefix}-${slug(s.h)}" data-jump>${esc(s.h)}</a></li>`).join('')}</ol>`;

/* a small whiteboard diagram: team (attacking right) as filled magnets, opponents hollow, arrows for passes, runs, presses */
export function figSVG(f) {
  if (!f) return '';
  const [x0, y0, x1, y1] = f.view || [0, 0, 105, 68], m = 2, W = x1 - x0 + 2 * m, H = y1 - y0 + 2 * m;
  const L = [];
  L.push(`<rect x="0" y="0" width="105" height="68" class="f-pitch"/>`);
  if (f.lanes) [13.84, 24.84, 43.16, 54.16].forEach(y => L.push(`<line x1="0" y1="${y}" x2="105" y2="${y}" class="f-lane"/>`));
  const ln = 'class="f-line"';
  L.push(`<rect x="0" y="0" width="105" height="68" ${ln}/><line x1="52.5" y1="0" x2="52.5" y2="68" ${ln}/><circle cx="52.5" cy="34" r="9.15" ${ln}/>`,
    `<rect x="0" y="13.84" width="16.5" height="40.32" ${ln}/><rect x="0" y="24.84" width="5.5" height="18.32" ${ln}/>`,
    `<rect x="88.5" y="13.84" width="16.5" height="40.32" ${ln}/><rect x="99.5" y="24.84" width="5.5" height="18.32" ${ln}/>`,
    `<rect x="-1.6" y="30.34" width="1.6" height="7.32" ${ln}/><rect x="105" y="30.34" width="1.6" height="7.32" ${ln}/>`);
  (f.zones || []).forEach(([x, y, w, h, t]) => { L.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1.2" class="f-zone"/>`); if (t) L.push(`<text x="${x + 1}" y="${y + 3.2}" class="f-zt">${esc(t)}</text>`); });
  (f.ghost || []).forEach(([x, y, t]) => L.push(`<circle cx="${x}" cy="${y}" r="1.9" class="f-ghost"/>${t ? `<text x="${x}" y="${y + 4.6}" class="f-gl">${esc(t)}</text>` : ''}`));
  (f.arrows || []).forEach(([ax, ay, bx, by, k]) => L.push(`<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" class="f-a f-${k}" marker-end="url(#fa-${k})"/>`));
  (f.O || []).forEach(([x, y]) => L.push(`<circle cx="${x}" cy="${y}" r="1.7" class="f-o"/>`));
  (f.T || []).forEach(([x, y, t]) => L.push(`<circle cx="${x}" cy="${y}" r="1.9" class="f-t"/>${t ? `<text x="${x}" y="${y + 0.75}" class="f-tl">${esc(t)}</text>` : ''}`));
  if (f.ball) L.push(`<circle cx="${f.ball[0]}" cy="${f.ball[1]}" r="0.9" class="f-ball"/>`);
  const mk = k => `<marker id="fa-${k}" viewBox="0 0 6 6" refX="5" refY="3" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0 0L6 3L0 6z" class="f-m-${k}"/></marker>`;
  const legend = `<span><i class="lg t"></i>Team in focus</span><span><i class="lg o"></i>Opponent</span>${(f.arrows || []).some(a => a[4] === 'pass') ? '<span><i class="lg pass"></i>Pass</span>' : ''}${(f.arrows || []).some(a => a[4] === 'run') ? '<span><i class="lg run"></i>Movement</span>' : ''}${(f.arrows || []).some(a => a[4] === 'press') ? '<span><i class="lg press"></i>Press</span>' : ''}`;
  return `<figure class="fig" style="max-width:min(100%,${Math.round(540 * W / H)}px)"><svg viewBox="${x0 - m} ${y0 - m} ${W} ${H}" role="img" aria-label="${esc(f.cap || 'Diagram')}"><defs>${['pass', 'run', 'press'].map(mk).join('')}</defs>${L.join('')}</svg><figcaption><span class="lgd">${legend}</span>${f.cap ? `<span>${esc(f.cap)}</span>` : ''}</figcaption></figure>`;
}

/* the same diagram as a small chalkboard picture for the tactics index: no labels, no legend,
   framed to a fixed shape so a row of them lines up */
export function figThumb(f, ar = 1.5) {
  if (!f) return '';
  let [x0, y0, x1, y1] = f.view || [0, 0, 105, 68];
  const pad = 2; x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
  let w = x1 - x0, h = y1 - y0;
  if (w / h < ar) { const nw = h * ar; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / ar; y0 -= (nh - h) / 2; h = nh; }
  const r = n => Math.round(n * 100) / 100, L = [], ln = 'class="t-line"', k = Math.max(1, Math.min(1.45, w / 72));
  L.push(`<rect x="${r(x0)}" y="${r(y0)}" width="${r(w)}" height="${r(h)}" class="t-grass"/>`);
  for (let x = 0; x < 105; x += 10.5) if ((x / 10.5) % 2) L.push(`<rect x="${r(x)}" y="0" width="10.5" height="68" class="t-stripe"/>`);
  L.push(`<rect x="0" y="0" width="105" height="68" ${ln}/><line x1="52.5" y1="0" x2="52.5" y2="68" ${ln}/><circle cx="52.5" cy="34" r="9.15" ${ln}/>`,
    `<rect x="0" y="13.84" width="16.5" height="40.32" ${ln}/><rect x="0" y="24.84" width="5.5" height="18.32" ${ln}/>`,
    `<rect x="88.5" y="13.84" width="16.5" height="40.32" ${ln}/><rect x="99.5" y="24.84" width="5.5" height="18.32" ${ln}/>`);
  (f.zones || []).forEach(([x, y, zw, zh]) => L.push(`<rect x="${x}" y="${y}" width="${zw}" height="${zh}" rx="1.2" class="t-zone"/>`));
  (f.ghost || []).forEach(([x, y]) => L.push(`<circle cx="${x}" cy="${y}" r="${r(1.9 * k)}" class="t-ghost"/>`));
  (f.arrows || []).forEach(([ax, ay, bx, by, k]) => {
    const a = Math.atan2(by - ay, bx - ax), hx = bx - Math.cos(a) * 2.2, hy = by - Math.sin(a) * 2.2, s = 1.25;
    L.push(`<line x1="${ax}" y1="${ay}" x2="${r(hx + Math.cos(a) * .6)}" y2="${r(hy + Math.sin(a) * .6)}" class="t-a t-${k}"/><path d="M${r(bx)} ${r(by)}L${r(hx - Math.sin(a) * s)} ${r(hy + Math.cos(a) * s)}L${r(hx + Math.sin(a) * s)} ${r(hy - Math.cos(a) * s)}z" class="t-h t-${k}"/>`);
  });
  (f.O || []).forEach(([x, y]) => L.push(`<circle cx="${x}" cy="${y}" r="${r(1.7 * k)}" class="t-o"/>`));
  (f.T || []).forEach(([x, y]) => L.push(`<circle cx="${x}" cy="${y}" r="${r(2 * k)}" class="t-t"/>`));
  if (f.ball) L.push(`<circle cx="${f.ball[0]}" cy="${f.ball[1]}" r="${r(.9 * k)}" class="t-ball"/>`);
  return `<svg class="thumb" viewBox="${r(x0)} ${r(y0)} ${r(w)} ${r(h)}" aria-hidden="true" focusable="false">${L.join('')}</svg>`;
}
