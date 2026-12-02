import { P } from './util.js';
import { settleStyle } from './engine.js';

/* A manager's style, measured from the four shapes already authored for him (build, attack, press, block). Every axis
   is rescaled against all managers on the site, so the picture shows how he differs from the others, not an absolute. */
const out = ph => P(ph.p).slice(1);
const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
const span = a => Math.max(...a) - Math.min(...a);

export const AXES = [
  { k: 'press', t: 'Press height', hi: 'presses high up the pitch', lo: 'waits further back' },
  { k: 'line', t: 'Defensive line', hi: 'a high back line', lo: 'a deep back line' },
  { k: 'compact', t: 'Compactness', hi: 'a tight, narrow block', lo: 'a stretched block' },
  { k: 'width', t: 'Width in attack', hi: 'stretches the pitch wide', lo: 'attacks through the middle' },
  { k: 'build', t: 'Build-up height', hi: 'builds from high up', lo: 'builds from deep' }
];

/* the back line: the three deepest outfield players of the block */
export const backLine = o => mean(o.map(p => p.x).sort((a, b) => a - b).slice(0, 3));
export const rawOf = (pr, bl, at, bu) => ({
  press: mean(pr.map(p => p.x)), line: backLine(bl),
  compact: -(span(bl.map(p => p.x)) * span(bl.map(p => p.y))),
  width: span(at.map(p => p.y)), build: mean(bu.map(p => p.x))
});
const raw = m => {
  const pr = out(m.ph.press), bl = out(m.ph.block), at = out(m.ph.attack), bu = out(m.ph.build);
  return {
    press: mean(pr.map(p => p.x)), line: backLine(bl),
    compact: -(span(bl.map(p => p.x)) * span(bl.map(p => p.y))),
    width: span(at.map(p => p.y)), build: mean(bu.map(p => p.x))
  };
};

/* the block's mean distance from his own goal; the movement engine uses it to decide how hard his defence squeezes */
export const blockMean = m => mean(out(m.ph.block).map(p => p.x));
export const styleOf = m => settleStyle(blockMean(m), !!m.ph.block.man);

export function fingerprints(M) {
  const R = {}; M.forEach(m => { R[m.id] = raw(m); });
  const F = {}, lo = {}, hi = {};
  AXES.forEach(({ k }) => {
    const v = M.map(m => R[m.id][k]); lo[k] = Math.min(...v); hi[k] = Math.max(...v);
    M.forEach(m => { (F[m.id] = F[m.id] || {})[k] = 0.12 + 0.88 * (R[m.id][k] - lo[k]) / ((hi[k] - lo[k]) || 1); });
  });
  const avg = {}; AXES.forEach(({ k }) => { avg[k] = mean(M.map(m => F[m.id][k])); });
  return { F, avg, lo, hi };
}

/* a small five-point radar: the manager filled in green, the average of all managers as a dashed outline */
export function fpSVG(f, avg, big) {
  const n = AXES.length, R = 40, C = 50, pt = (i, r) => { const a = -Math.PI / 2 + i * 2 * Math.PI / n; return [C + Math.cos(a) * r * R, C + Math.sin(a) * r * R]; };
  const poly = r => AXES.map((_, i) => pt(i, r).map(v => v.toFixed(1)).join(',')).join(' ');
  const mine = AXES.map(({ k }, i) => pt(i, f[k]).map(v => v.toFixed(1)).join(',')).join(' ');
  const grid = [0.33, 0.66, 1].map(r => `<polygon points="${poly(r)}" class="fp-g"/>`).join('') + AXES.map((_, i) => { const [x, y] = pt(i, 1); return `<line x1="${C}" y1="${C}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="fp-g"/>`; }).join('');
  const lab = big ? AXES.map(({ t }, i) => { const [x, y] = pt(i, 1.2); return `<text x="${x.toFixed(1)}" y="${(y + 1).toFixed(1)}" text-anchor="${x < C - 4 ? 'end' : x > C + 4 ? 'start' : 'middle'}" class="fp-t">${t}</text>`; }).join('') : '';
  const vb = big ? '-44 -4 188 108' : '-2 -2 104 104';
  const avgP = AXES.map(({ k }, i) => pt(i, avg[k]).map(v => v.toFixed(1)).join(',')).join(' ');
  return `<svg viewBox="${vb}" class="fp${big ? ' fp-big' : ''}" role="img" aria-label="Style fingerprint: ${AXES.map(a => a.t + ' ' + Math.round(f[a.k] * 100)).join(', ')}">${grid}<polygon points="${avgP}" class="fp-a"/><polygon points="${mine}" class="fp-m"/>${lab}</svg>`;
}

/* the two axes on which he sits furthest from the average, in plain words */
export function fpWords(f, avg) {
  const d = AXES.map(a => ({ a, d: f[a.k] - avg[a.k] })).sort((x, y) => Math.abs(y.d) - Math.abs(x.d)).slice(0, 2).filter(x => Math.abs(x.d) > 0.12);
  return d.map(x => x.d > 0 ? x.a.hi : x.a.lo);
}
