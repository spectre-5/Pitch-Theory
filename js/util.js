export const NS = 'http://www.w3.org/2000/svg';
export const reduce = !!(typeof window !== 'undefined' && window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
export const $ = id => document.getElementById(id);
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
export const cp = a => a.map(p => ({ x: p.x, y: p.y }));
export const f2 = v => v.toFixed(2);
export const P = s => s.trim().split(/\s+/).map(t => { const [x, y] = t.split(',').map(Number); return { x, y }; });
export const MV = s => { const o = {}; if (!s) return o; s.trim().split(/\s+/).forEach(t => { const [i, xy] = t.split(':'); const [x, y] = xy.split(',').map(Number); o[+i] = { x, y }; }); return o; };
export const toward = (f, t, d) => { const dx = t.x - f.x, dy = t.y - f.y, m = Math.hypot(dx, dy) || 1; return { x: f.x + dx / m * d, y: f.y + dy / m * d }; };
export const rnd = (i, k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); };
export const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const eIO = t => -(Math.cos(Math.PI * t) - 1) / 2, eOut = t => 1 - (1 - t) * (1 - t);
export const OUR_GOAL = { x: 0, y: 34 }, THEIR_GOAL = { x: 105, y: 34 };
export const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const lum = h => { const [r, g, b] = hex(h); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };

/* ---- addresses ----
   Every view has a real address (/managers/guardiola/, /tactics/half-spaces/) so search engines and link previews see
   each page. Internally a view is a short key ('m-guardiola', 'c-half-spaces', 'versus'); the single-file preview build
   sets window.PT_HASH and keeps the keys in the #hash instead. The course (/course/...) is a set of ordinary pages outside this app, so
   its addresses have no key and its links load normally. */
export const SITE = 'https://pitch-theory.spectre-dev-9.workers.dev';
export const HASHMODE = typeof window !== 'undefined' && !!window.PT_HASH;
export const BASE = HASHMODE ? '' : '/';
const FIXED = { home: '/', managers: '/managers/', versus: '/versus/', compare: '/compare/', builder: '/build-your-tactics/', learn: '/tactics/', method: '/how-it-works/' };
export const KEY_RE = /^(home|managers|versus|compare|builder|learn|method|m-[a-z0-9-]+|c-[a-z0-9-]+)$/;
export const pathOf = k => FIXED[k] || (k.startsWith('m-') ? `/managers/${k.slice(2)}/` : k.startsWith('c-') ? `/tactics/${k.slice(2)}/` : '/');
export const keyOf = p => {
  p = p.replace(/index\.html$/, '').replace(/\/?$/, '/');
  for (const k in FIXED) if (FIXED[k] === p) return k;
  const m = p.match(/^\/(managers|tactics)\/([a-z0-9-]+)\/$/);
  return m ? ({ managers: 'm-', tactics: 'c-' })[m[1]] + m[2] : null;
};
export const href = k => HASHMODE ? '#' + k : pathOf(k);
