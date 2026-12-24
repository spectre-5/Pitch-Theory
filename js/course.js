/* Written by content/course/build_site.py from the files in content/course/. Edit those, then run npm run course.
   What a page needs (its boards or its questions) sits in the page itself, in #page. */
const PAGE=JSON.parse(document.getElementById('page').textContent),{M,L1,QS,FINAL,FIRST,TITLES}=PAGE;
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),eIO=t=>-(Math.cos(Math.PI*t)-1)/2;
/* The tactics board's model, shared by the page (board.js) and the build check (tools/build_course.mjs).

   A scene is plain data:
     T, O     your players and theirs, { id: [x, y, label, from] }; ids are unique across both; `from` hides a player until that step
     ball     who has it (an id)         view   [x0, y0, x1, y1] in metres on a 105 x 68 pitch; your team attacks to the right
     zones    { id: [x, y, w, h, label] }; the standard ones (T1-T3, L1-L5, L2T3…) need no definition
   A step changes it: move { id: [x, y] }, carry [x, y] (the player on the ball dribbles), pass "id", plus say, zones, focus, rays. */
const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

const LANES = [['Left wing', 0, 13.84], ['Left half-space', 13.84, 11], ['Centre', 24.84, 18.32], ['Right half-space', 43.16, 11], ['Right wing', 54.16, 13.84]];
const THIRDS = [['Own third', 0], ['Middle third', 35], ['Final third', 70]];
function zone(id, sc) {
  if (sc && sc.zones && sc.zones[id]) { const [x, y, w, h, t] = sc.zones[id]; return { x, y, w, h, t }; }
  let m;
  if ((m = id.match(/^T([123])$/))) return { x: THIRDS[m[1] - 1][1], y: 0, w: 35, h: 68, t: THIRDS[m[1] - 1][0] };
  if ((m = id.match(/^L([1-5])$/))) return { x: 0, y: LANES[m[1] - 1][1], w: 105, h: LANES[m[1] - 1][2], t: LANES[m[1] - 1][0] };
  if ((m = id.match(/^L([1-5])T([123])$/))) { const l = LANES[m[1] - 1], t = THIRDS[m[2] - 1]; return { x: t[1], y: l[1], w: 35, h: l[2], t: l[0], full: `${l[0]}, ${t[0].toLowerCase()}` }; }
  return null;
}
const inZone = (p, z) => p[0] >= z.x && p[0] <= z.x + z.w && p[1] >= z.y && p[1] <= z.y + z.h;
const CELLS = [1, 2, 3].flatMap(t => [1, 2, 3, 4, 5].map(l => `L${l}T${t}`));

/* the first state of a scene, with step 0's highlights if it has steps */
function start(sc) {
  const P = {};
  ['T', 'O'].forEach(s => Object.entries(sc[s] || {}).forEach(([id, v]) => { P[id] = { s, p: [v[0], v[1]], t: v[2] || '', from: v[3] || 0 }; }));
  const st = { P, hold: sc.ball || null, n: 0, arrows: [], ghosts: [], zones: sc.on || [], focus: sc.focus || null };
  return sc.steps ? { ...st, ...pick(sc.steps[0]), hold: sc.steps[0].ball || st.hold } : st;
}
const pick = s => ({ say: s.say || '', zones: s.zones || [], focus: s.focus || null, rays: s.rays || null });

function next(st, s) {
  const P = {}, arrows = [], ghosts = [], mv = { ...(s.move || {}) };
  if (s.carry) mv[st.hold] = s.carry;
  for (const id in st.P) {
    const a = st.P[id], to = mv[id]; P[id] = to ? { ...a, p: to } : a;
    if (to && gap(a.p, to) > 1.2) { arrows.push([a.p, to, a.s === 'O' ? 'press' : s.carry && id === st.hold ? 'carry' : 'run', id]); if (a.s === 'T') ghosts.push(a.p); }
  }
  let hold = s.ball || st.hold;
  if (s.pass) { hold = s.pass.replace(/^o:/, ''); arrows.push([P[st.hold].p, P[hold].p, 'pass']); }
  return { P, hold, n: st.n + 1, arrows, ghosts, passed: !!s.pass, ...pick(s) };
}
const run = (sc, steps, from) => { const out = [from || start(sc)]; (steps || []).forEach(s => out.push(next(out[out.length - 1], s))); return out; };
const states = sc => run(sc, (sc.steps || []).slice(1));
const nearest = (st, id) => Math.min(...Object.values(st.P).filter(q => q.s !== st.P[id].s).map(q => gap(q.p, st.P[id].p)));
/* where did a dragged player end up? the closest marked spot that holds them, or none */
const spotFor = (spots, p) => spots.map(s => ({ s, d: gap(s.at, p) / s.r })).filter(x => x.d <= 1).sort((a, b) => a.d - b.d).map(x => x.s)[0] || null;

/* The tactics board: one component for lessons, tasks and questions. It draws the states made by board-core.js. */

const LINES = '<path class="t-line" d="M0 0H105V68H0ZM52.5 0V68M0 13.84H16.5V54.16H0M105 13.84H88.5V54.16H105M0 24.84H5.5V43.16H0M105 24.84H99.5V43.16H105M16.5 26.7A9.15 9.15 0 0 1 16.5 41.3M88.5 26.7A9.15 9.15 0 0 0 88.5 41.3"/><circle class="t-line" cx="52.5" cy="34" r="9.15"/><path class="t-line cb-goal" d="M0 30.34H-1.8V37.66H0M105 30.34H106.8V37.66H105"/>';
const STRIPES = Array.from({ length: 5 }, (_, i) => `<rect class="t-stripe" x="${i * 21}" y="-60" width="10.5" height="190"/>`).join('');
const f = v => v.toFixed(2), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/* pass dashed, run solid, dribble wavy, press solid with a flat end: told apart by shape as well as colour */
function arrow([p, q, k], r, z) {
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]), u = (q[0] - p[0]) / d, v = (q[1] - p[1]) / d, a = k === 'ray' ? r * 1.5 : r * 1.1, b = k === 'ray' ? 0 : r * 1.35, len = d - a - b; if (len < .5) return '';
  const h = Math.min(z, len * .7), X = (t, o = 0) => f(p[0] + u * (a + t) - v * o), Y = (t, o = 0) => f(p[1] + v * (a + t) + u * o), P = (t, o) => X(t, o) + ' ' + Y(t, o), end = len - (k === 'press' ? 0 : h * .7);
  let line = `M${P(0)}L${P(end)}`;
  if (k === 'carry') { const n = Math.max(2, Math.round(end / (z * 1.15))); line = `M${P(0)}`; for (let i = 0; i < n; i++) line += `Q${P(end * (i + .5) / n, (i % 2 ? -1 : 1) * z * .75)} ${P(end * (i + 1) / n)}`; }
  const head = k === 'press' ? `<path class="cb-bar" d="M${P(len, -h * .75)}L${P(len, h * .75)}"/>` : `<path class="cb-h" d="M${P(len)}L${P(len - h, -h * .55)}L${P(len - h, h * .55)}Z"/>`;
  return `<g class="cb-a a-${k}"><path class="cb-ln" d="${line}"/>${head}</g>`;
}

/* a player speeds up, runs, and slows into place; a pass leaves at once and slows a little on the way */
const stride = u => { const g = x => x * x * x * (1 - x / 2), a = .3, b = .42, A = 1 - (a + b) / 2; return u < a ? a * g(u / a) / A : u < 1 - b ? (u - a / 2) / A : (1 - b - a / 2 + b * ((u - 1 + b) / b - g((u - 1 + b) / b))) / A; };
const roll = u => u * (1.28 - .28 * u);

class Board {
  constructor(host, sc, { max } = {}) {
    this.sc = sc; this.host = host; this.tok = 0; this.max = max;
    const [x0, y0, x1, y1] = sc.view; this.v = [x0 - 1, y0 - 1.6, x1 - x0 + 2.6, y1 - y0 + 3.2];
    host.innerHTML = `<svg class="cb-svg" role="group" aria-label="${esc('Tactics board. ' + sc.alt)}" viewBox="${this.v.map(f).join(' ')}"><rect class="t-grass" x="-90" y="-90" width="300" height="260"/>${STRIPES}${LINES}<g class="cb-z"></g><g class="cb-gh"></g><g class="cb-ar"></g><g class="cb-men"></g><g class="cb-hit"></g></svg>`;
    this.svg = host.firstElementChild;
    [this.gz, this.gg, this.ga, this.gm, this.gh] = ['z', 'gh', 'ar', 'men', 'hit'].map(c => this.svg.querySelector('.cb-' + c));
    const st = this.st = start(sc);
    this.gm.innerHTML = Object.entries(st.P).map(([id, q]) => `<g data-id="${id}" class="m-${q.s}"><circle/><text>${esc(q.t)}</text></g>`).join('') + '<circle class="t-ball"/>';
    this.el = Object.fromEntries([...this.gm.querySelectorAll('[data-id]')].map(e => [e.dataset.id, e])); this.ball = this.gm.lastElementChild;
    this.ro = new ResizeObserver(() => this.size()); this.ro.observe(host); this.size();
  }
  /* markers and lettering keep a readable size on a phone: they are sized in screen pixels, within limits in metres */
  size() {
    const w = this.host.clientWidth || 640, phone = innerWidth <= 900, max = this.max || (phone ? innerHeight * .46 : Math.min(innerHeight * .62, 560)), h = Math.min(w * this.v[3] / this.v[2], max);
    if (w === this.w && f(h) === this.hh) return; this.w = w; this.hh = f(h);
    this.svg.style.height = f(h) + 'px'; this.k = 1 / Math.min(w / this.v[2], h / this.v[3]);
    this.r = clamp(11.5 * this.k, 1.3, 3.7); this.z = clamp(9 * this.k, 1.1, 3);
    const s = this.svg.style; s.setProperty('--ln', f(clamp(2.2 * this.k, .22, .6)) + 'px'); s.setProperty('--zt', f(clamp(13.5 * this.k, 1.4, 4.6)) + 'px');
    Object.entries(this.el).forEach(([id, e]) => { const t = this.st.P[id].t, R = this.st.P[id].s === 'O' ? this.r * .94 : this.r; e.firstChild.setAttribute('r', f(R)); e.lastChild.style.fontSize = f(R * (t.length > 2 ? .82 : 1.05)) + 'px'; e.lastChild.setAttribute('y', f(R * .37)); });
    this.ball.setAttribute('r', f(this.r * .46)); this.place(this.st); if (this.onsize) this.onsize();
  }
  at(id, p) { this.el[id].setAttribute('transform', `translate(${f(p[0])} ${f(p[1])})`); }
  /* new arrows, zones and marks are drawn in rather than switched on */
  drawIn(zones) {
    if (reduce || !this.ga.animate) return;
    const slow = { duration: 420, easing: 'cubic-bezier(.3,.6,.3,1)', fill: 'backwards' };
    this.ga.querySelectorAll('.a-run .cb-ln,.a-press .cb-ln').forEach(e => { const L = e.getTotalLength() / this.k * 1.05; e.animate([{ strokeDasharray: `${L} ${L}`, strokeDashoffset: L }, { strokeDasharray: `${L} ${L}`, strokeDashoffset: 0 }], slow); });
    this.ga.querySelectorAll('.cb-h,.cb-bar').forEach(e => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 180, delay: 300, fill: 'backwards' }));
    this.ga.querySelectorAll('.a-pass .cb-ln,.a-carry .cb-ln,.a-ray .cb-ln').forEach(e => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, fill: 'backwards' }));
    [...(zones ? this.gz.children : []), ...this.gg.children].forEach(e => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' }));
  }
  bpos(st, p) { return st.P[st.hold].s === 'O' ? [p[0] - this.r * .95, p[1] + this.r * .75] : [p[0] + this.r * .95, p[1] + this.r * .75]; }
  setBall(p) { this.ball.style.display = p ? '' : 'none'; if (p) { this.ball.setAttribute('cx', f(p[0])); this.ball.setAttribute('cy', f(p[1])); } }
  marks(st) {
    const zs = st.zones.map(id => [id, zone(id, this.sc)]), fs = clamp(13.5 * this.k, 1.4, 4.6);
    this.gz.innerHTML = zs.map(([id, z], i) => `<g><rect class="t-zone${i % 2 ? ' alt' : ''}" x="${f(z.x)}" y="${f(z.y)}" width="${f(z.w)}" height="${f(z.h)}"/>${z.t ? `<text class="cb-zt${/^[A-Z]$/.test(z.t) ? ' big' : ''}" x="${f(/^L\d$/.test(id) ? this.sc.lx || 52.5 : z.x + z.w / 2)}" y="${f(/^[A-Z]$/.test(z.t) ? z.y + z.h / 2 + fs * .7 : /^L\d$/.test(id) ? z.y + z.h / 2 + fs * .35 : /^T\d$/.test(id) ? z.y + fs * 1.5 : /^L\dT\d$/.test(id) ? z.y - fs * .5 : z.y + z.h - fs * .7)}">${esc(z.t)}</text>` : ''}</g>`).join('');
    this.gg.innerHTML = st.ghosts.map(p => `<circle class="t-ghost" cx="${f(p[0])}" cy="${f(p[1])}" r="${f(this.r * .9)}"/>`).join('');
    let ar = st.arrows.filter(a => !st.focus || a[3] === undefined || st.focus.includes(a[3])).map(a => arrow(a, this.r, this.z)).join('');
    if (st.rays) { const [id, span, a0] = st.rays, p = st.P[id].p, n = span / 45; for (let i = 0; i < (span === 360 ? n : n + 1); i++) { const a = (a0 + i * 45) * Math.PI / 180; ar += arrow([p, [p[0] + Math.cos(a) * 14, p[1] + Math.sin(a) * 14], 'ray'], this.r, this.z); } }
    this.ga.innerHTML = ar;
    for (const id in this.el) { const q = st.P[id]; this.el[id].style.display = q.from > st.n ? 'none' : ''; this.el[id].classList.toggle('dim', !!st.focus && !st.focus.includes(id)); }
  }
  show(st) { this.tok++; this.st = st; this.place(st); }
  place(st) { this.marks(st); for (const id in st.P) this.at(id, st.P[id].p); this.setBall(st.hold ? this.bpos(st, st.P[st.hold].p) : null); }
  /* move from the state on the board to the next one */
  async to(st, ms) {
    const a = this.st; if (reduce || !a) { this.show(st); return true; }
    const tok = ++this.tok, far = Math.max(0, ...st.arrows.map(x => Math.hypot(x[1][0] - x[0][0], x[1][1] - x[0][1]))), T = ms || (far ? clamp(520 + far * 45, 720, 1600) : 0), was = this.gz.innerHTML;
    this.st = st; this.marks(st); this.drawIn(this.gz.innerHTML !== was);
    if (T && a.hold && st.hold) {
      /* The player on the ball goes first, the others a moment later and the opponents last, because they are reacting.
         A pass is let go early and meets the receiver where they are by then, so nobody waits for the ball to stop. */
      const from = a.hold, to = st.hold, pass = from !== to, ids = Object.keys(st.P), A = this.bpos(a, [0, 0]), Z = this.bpos(st, [0, 0]);
      const wait = {}; let n = 0; ids.forEach(id => { wait[id] = id === from || id === to ? 0 : st.P[id].s === 'O' ? .13 + .03 * (n++ % 3) : .04 + .03 * (n++ % 3); });
      const where = (id, u) => mix(a.P[id].p, st.P[id].p, stride(clamp((u - wait[id]) / (1 - wait[id]), 0, 1))), add = (p, o) => [p[0] + o[0], p[1] + o[1]];
      const long = Math.hypot(st.P[to].p[0] - a.P[from].p[0], st.P[to].p[1] - a.P[from].p[1]), s0 = .06, s1 = pass ? clamp(s0 + (220 + long * 17) / T, .4, .94) : 1, off = add(where(from, s0), A), end = add(where(to, s1), Z);
      const carried = !pass && Math.hypot(st.P[to].p[0] - a.P[to].p[0], st.P[to].p[1] - a.P[to].p[1]) > 2, dir = carried ? [st.P[to].p[0] - a.P[to].p[0], st.P[to].p[1] - a.P[to].p[1]].map(v => v / Math.hypot(st.P[to].p[0] - a.P[to].p[0], st.P[to].p[1] - a.P[to].p[1])) : null;
      await new Promise(done => {
        const t0 = performance.now(), go = now => {
          if (this.tok !== tok) return done();
          const u = clamp((now - t0) / T, 0, 1); for (const id of ids) this.at(id, where(id, u));
          let b;
          if (pass) b = u < s0 ? add(where(from, u), A) : u < s1 ? mix(off, end, roll((u - s0) / (s1 - s0))) : add(where(to, u), Z);
          else { b = add(where(to, u), Z); if (carried) { const k = this.r * .55 * Math.abs(Math.sin(u * T / 1000 * Math.PI * 2)) * Math.sin(Math.PI * u); b = add(b, [dir[0] * k, dir[1] * k]); } }
          this.setBall(b); if (u < 1) requestAnimationFrame(go); else done();
        }; requestAnimationFrame(go);
      });
      if (this.tok !== tok) return false;
    }
    for (const id in st.P) this.at(id, st.P[id].p); this.setBall(st.hold ? this.bpos(st, st.P[st.hold].p) : null);
    return true;
  }
  /* play a list of states, giving each caption time to be read */
  async play(list, cap) {
    for (const st of list) { cap(st.say); if (!(await this.to(st))) return false; const tok = this.tok; await new Promise(r => setTimeout(r, clamp((st.say || '').length * (reduce ? 45 : 26), 500, 2600))); if (this.tok !== tok) return false; }
    return true;
  }
  hits(html, cb) {
    this.gh.innerHTML = html;
    this.gh.onclick = e => { const x = e.target.closest('[data-k]'); if (x) cb(x.dataset.k); };
    this.gh.onkeydown = e => { const x = e.target.closest('[data-k]'); if (x && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); cb(x.dataset.k); } };
  }
  /* players that can be tapped, or reached with Tab and chosen with Enter */
  tapPlayers(ids, cb) {
    const st = this.st, draw = () => this.hits(ids.map(id => { const q = st.P[id]; return `<g class="cb-tap" data-k="${id}" tabindex="0" role="button" aria-label="Player ${esc(q.t)}" transform="translate(${f(q.p[0])} ${f(q.p[1])})"><circle class="hit" r="${f(Math.max(this.r * 1.5, 22 * this.k))}"/><circle class="ring" r="${f(this.r * 1.5)}"/></g>`; }).join(''), cb);
    this.onsize = draw; draw();
  }
  tapZones(cb) { this.hits(CELLS.map(id => { const z = zone(id); return `<rect class="cb-cell" data-k="${id}" tabindex="0" role="button" aria-label="${z.full.replace('Own third', 'own third')}" x="${f(z.x)}" y="${f(z.y)}" width="${f(z.w)}" height="${f(z.h)}"/>`; }).join(''), cb); }
  markCell(id, c) { const e = this.gh.querySelector(`[data-k="${id}"]`); if (e) e.classList.add(c); }
  /* a player that can be dragged, tapped into place, or moved with the arrow keys */
  drag(id, onMove) {
    const [vx, vy, vw, vh] = this.v, base = this.st; let at = base.P[id].p.slice(), on = true, held = false, skip = false;
    const pt = e => { const m = this.svg.getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; };
    const draw = () => { this.gh.innerHTML = `<g class="cb-tap cb-grab" tabindex="0" role="button" aria-label="Player ${esc(base.P[id].t)}. Use the arrow keys to move." transform="translate(${f(at[0])} ${f(at[1])})"><circle class="hit" r="${f(Math.max(this.r * 1.8, 24 * this.k))}"/><circle class="ring" r="${f(this.r * 1.6)}"/></g>`; };
    const mv = p => { at = [clamp(p[0], Math.max(1, vx + 1.5), Math.min(104, vx + vw - 1.5)), clamp(p[1], Math.max(1, vy + 1.5), Math.min(67, vy + vh - 1.5))]; this.st = { ...base, P: { ...base.P, [id]: { ...base.P[id], p: at } } }; this.at(id, at); this.gh.firstElementChild.setAttribute('transform', `translate(${f(at[0])} ${f(at[1])})`); onMove(at); };
    this.onsize = () => { if (on) draw(); }; draw(); this.svg.classList.add('cb-drag');
    this.svg.onpointerdown = e => { if (!on) return; const p = pt(e); if (!e.target.closest('.cb-grab') && Math.hypot(p[0] - at[0], p[1] - at[1]) > 26 * this.k) return; held = true; this.svg.setPointerCapture(e.pointerId); e.preventDefault(); };
    this.svg.onpointermove = e => { if (held) mv(pt(e)); };
    /* without this the browser reads a quick drag as a flick and swallows the next tap */
    this.svg.addEventListener('touchmove', e => { if (held) e.preventDefault(); }, { passive: false });
    this.svg.onpointerup = this.svg.onpointercancel = () => { if (held) { held = false; skip = true; setTimeout(() => { skip = false; }, 60); } };
    this.svg.onclick = e => { if (on && !skip) mv(pt(e)); };
    this.gh.onkeydown = e => { const d = { ArrowUp: [0, -1.5], ArrowDown: [0, 1.5], ArrowLeft: [-1.5, 0], ArrowRight: [1.5, 0] }[e.key]; if (on && d) { e.preventDefault(); mv([at[0] + d[0], at[1] + d[1]]); } };
    return { get at() { return at; }, stop: () => { on = false; this.onsize = null; this.gh.innerHTML = ''; this.svg.classList.remove('cb-drag'); }, resume: () => { on = true; this.onsize = draw; draw(); this.svg.classList.add('cb-drag'); } };
  }
  clear() { this.gh.innerHTML = ''; this.onsize = null; }
  stop() { this.tok++; this.ro.disconnect(); }
}

/* a still picture of a scene, for lists */
function still(sc, r = 2.4) {
  const st = start(sc), [x, y, x1, y1] = sc.view, b = st.hold && st.P[st.hold].p;
  return `<svg viewBox="${x} ${y} ${x1 - x} ${y1 - y}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect class="t-grass" x="-90" y="-90" width="300" height="260"/>${STRIPES}${LINES}${st.zones.map(id => { const z = zone(id, sc); return `<rect class="t-zone" x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}"/>`; }).join('')}${Object.values(st.P).map(q => `<circle class="t-${q.s.toLowerCase()}" cx="${f(q.p[0])}" cy="${f(q.p[1])}" r="${q.s === 'T' ? r : r * .85}"/>`).join('')}${b ? `<circle class="t-ball" cx="${f(b[0] + r)}" cy="${f(b[1] + r * .7)}" r="${f(r * .45)}"/>` : ''}</svg>`;
}


/* The artwork behind the course: a stadium seen from above, seat by seat, with the page where the pitch would be. One quarter is worked out
   and mirrored, so it is always symmetrical and centred. Each lesson fills a different part of the ground with home fans. On a lesson's first page
   one wave goes round. Quiet on purpose: seats and lines in --mark, home fans in --glow. */
const rand = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const TAU = Math.PI * 2, Q = Math.PI / 2;

/* Every seat and line, for one size of screen. A place is given by a stretch of the pitch's edge (top, corner or side) and a distance out. */
function ground(w, h, seed) {
  const u = Math.max(w / 1500, h / 900, .8), a = w * .355, b = h * .325, R = Math.min(92 * u, a * .6, b * .6), sx = a - R, sy = b - R, r = rand(seed * 7919 + 11), seats = [], lines = [];
  const top = (s, d) => [s, -(b + d), 0], corner = (g, d) => [sx + Math.sin(g) * (R + d), -(sy + Math.cos(g) * (R + d)), g], side = (s, d) => [a + d, -s, Q];
  const nx = Math.max(1, Math.round(sx / (74 * u))), ny = Math.max(1, Math.round(sy / (74 * u))), row = 10.6 * u, seat = 8.6 * u, aisle = 9 * u;
  /* home fans: behind the goals, along the sides, in the corners, or the whole lower tier */
  const kind = seed % 4, home = (part, f, low) => kind === 1 ? part === 'side' || (part === 'corner' && f > .55) : kind === 2 ? part === 'corner' : kind === 3 ? part === 'top' && f < .72 : low;
  const block = (part, place, from, to, wide, d, low, n, count) => {
    const len = wide - aisle, N = Math.floor(len / seat); if (N < 1) return;
    for (let i = 0; i < N; i++) {
      const s = ((i + .5) * seat + (len - N * seat) / 2 + aisle / 2) / wide, at = from + (to - from) * s;
      /* a way in, at the middle of each upper block */
      if (!low && n > 1 && n < 5 && Math.abs(s - .5) * wide < 10 * u) continue;
      const [x, y, turn] = place(at, d), f = part === 'corner' ? at / Q : at / count, fan = home(part, f, low) && r() < .86;
      seats.push({ x, y, turn, fan, ink: fan ? .62 + r() * .38 : .34 + r() * .46 + (low ? .12 : 0) });
    }
  };
  const tier = (d0, rows, low) => {
    const wedges = low ? 3 : 5;
    for (let n = 0; n < rows; n++) {
      const d = d0 + (n + .5) * row;
      for (let i = 0; i < nx; i++) block('top', top, i * sx / nx, (i + 1) * sx / nx, sx / nx, d, low, n, sx);
      for (let i = 0; i < wedges; i++) block('corner', corner, i * Q / wedges, (i + 1) * Q / wedges, (R + d) * Q / wedges, d, low, n, 1);
      for (let i = 0; i < ny; i++) block('side', side, i * sy / ny, (i + 1) * sy / ny, sy / ny, d, low, n, sy);
    }
  };
  const ring = (d, wide = 1, ink = 1) => { const p = [top(0, d)]; for (let i = 0; i <= 24; i++) p.push(corner(i / 24 * Q, d)); p.push(side(0, d)); lines.push({ p, wide, ink }); };
  const low = 30 * u, up = low + 10 * row + 20 * u, roof = up + 12 * row + 12 * u, wall = roof + 46 * u;
  tier(low, 10, true); tier(up, 12, false);
  ring(low - 7 * u); ring(low + 10 * row + 6 * u, 1, .8); ring(up - 6 * u, 1, .8); ring(roof, 1.6); ring(wall, 1.6); ring(wall + 9 * u);
  /* the roof frame */
  const zig = (place, from, to, n) => { for (let i = 0; i < n; i++) { const s = from + (to - from) * i / n, m = from + (to - from) * (i + .5) / n, e = from + (to - from) * (i + 1) / n; lines.push({ p: [place(s, roof), place(m, wall), place(e, roof)], wide: 1, ink: .8 }, { p: [place(s, roof), place(s, wall)], wide: 1, ink: .8 }); } };
  zig(top, 0, sx, nx * 2); zig(corner, 0, Q, 12); zig(side, sy, 0, ny * 2);
  return { u, a, b, seats, lines };
}

function paint(c, g, w, h, mark, glow) {
  const { u, a, b, seats, lines } = g; c.lineJoin = 'round'; c.lineCap = 'butt';
  for (const [X, Y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    c.save(); c.translate(w / 2, h / 2); c.scale(X, Y); c.strokeStyle = mark;
    for (const l of lines) { c.globalAlpha = l.ink; c.lineWidth = l.wide; c.beginPath(); l.p.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); }
    for (const s of seats) { if (s.x > w / 2 + 9 * u || -s.y > h / 2 + 9 * u) continue; c.globalAlpha = s.ink; c.fillStyle = s.fan ? glow : mark; one(c, s, u); }
    c.restore();
  }
  /* the pitch itself */
  const x = a - 14 * u, y = b - 14 * u, q = Math.min(x, y); c.save(); c.translate(w / 2, h / 2); c.strokeStyle = mark; c.lineWidth = 1.4; c.globalAlpha = .8; c.beginPath(); c.rect(-x, -y, x * 2, y * 2); if (w < 700) { c.stroke(); c.restore(); return; } c.moveTo(0, -y); c.lineTo(0, y); c.moveTo(q * .32, 0); c.arc(0, 0, q * .32, 0, TAU);
  for (const s of [-1, 1]) { c.rect(s * x, -q * .6, -s * q * .5, q * 1.2); c.rect(s * x, -q * .28, -s * q * .17, q * .56); for (const t of [-1, 1]) { c.moveTo(s * x, t * (y - 9 * u)); c.arc(s * x, t * y, 9 * u, t > 0 ? -Q : Q, s > 0 ? Math.PI : 0, s * t > 0); } }
  c.stroke(); c.restore();
}
const one = (c, s, u, k = 1) => { const m = c.getTransform(); c.translate(s.x, s.y); c.rotate(s.turn); c.fillRect(-2.9 * u * k, -2.3 * u * k, 5.8 * u * k, 4.6 * u * k); c.setTransform(m); };

function fieldArt(cv, seed) {
  const lx = cv.parentNode, still = document.createElement('canvas'); let frame = 0, rest = 0;
  const draw = () => {
    cancelAnimationFrame(frame); clearTimeout(rest); const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2), css = getComputedStyle(cv), mark = css.getPropertyValue('--mark'), glow = css.getPropertyValue('--glow'), g = ground(w, h, seed), s = still.getContext('2d'), c = cv.getContext('2d');
    for (const v of [still, cv]) { v.width = w * d; v.height = h * d; } s.scale(d, d); paint(s, g, w, h, mark, glow); s.globalAlpha = 1;
    /* fade it softly under the contents list, so the words stay easy to read */
    const box = lx.querySelector('.lx-side')?.getBoundingClientRect(), start = lx.dataset.at === 'start';
    if (box?.width && !start) { const z = cv.getBoundingClientRect(); s.save(); s.globalAlpha = .85; s.globalCompositeOperation = 'destination-out'; s.fillStyle = s.shadowColor = '#000'; s.shadowBlur = 80 * d; s.shadowOffsetX = 9999 * d; s.fillRect(box.left - z.left - 9999, box.top - z.top + 20, box.width - 10, box.height - 30); s.restore(); }
    c.drawImage(still, 0, 0);
    if (!start || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    /* one wave, both ways round from the bottom to the top, then stillness */
    const seats = g.seats.filter(t => t.x < w / 2 && -t.y < h / 2).flatMap(t => [[1, t], [-1, t]].map(([Y, t]) => ({ t, Y, at: Math.atan2(t.x, -t.y * -Y) / Math.PI }))), T = 3400; let T0 = performance.now() + 500;
    const step = now => {
      const p = (now - T0) / T * 1.24 - .12; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); c.drawImage(still, 0, 0); if (p > 1.12) { rest = setTimeout(() => { T0 = performance.now(); frame = requestAnimationFrame(step); }, 2500); return; }
      c.fillStyle = glow; for (const { t, Y, at } of seats) { const f = 1 - Math.abs(at - p) / .1; if (f <= 0) continue; c.globalAlpha = f * f * (3 - 2 * f); for (const X of [1, -1]) { c.setTransform(d * X, 0, 0, d * Y, w / 2 * d, h / 2 * d); one(c, t, g.u, 1 + .25 * f); } }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  /* redrawn when the window, the theme or the kind of page changes */
  const ro = new ResizeObserver(draw), mo = new MutationObserver(draw), at = new MutationObserver(draw), mq = matchMedia('(prefers-color-scheme:dark)'); ro.observe(cv); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); at.observe(lx, { attributes: true, attributeFilter: ['data-at'] }); mq.addEventListener('change', draw);
  return () => { cancelAnimationFrame(frame); ro.disconnect(); mo.disconnect(); at.disconnect(); mq.removeEventListener('change', draw); };
}

/* Every picture in the book. A plate is <figure class="plate" data-p="name">; the matching function here draws it.
   Gold always marks the thing being passed: the note, the ball, the baton, the cake. */
const wait=ms=>new Promise(r=>setTimeout(r,reduce?Math.min(ms,60):ms));
const tween=(ms,f,ok=()=>true)=>new Promise(r=>{if(reduce){f(1);return r(true)}const t0=performance.now(),go=n=>{if(!ok())return r(false);const u=clamp((n-t0)/ms,0,1);f(eIO(u),u);u<1?requestAnimationFrame(go):r(true)};requestAnimationFrame(go)});
const mv=(e,x,y,r=0)=>e.setAttribute('transform',`translate(${x} ${y}) rotate(${r})`),lerp=(a,b,t)=>a+(b-a)*t,bold=s=>esc(s).replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const svg=(w,h,alt,x)=>`<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(alt)}">${x}</svg>`;
/* people: from above (shoulders and head) and from the front */
const top=(x,y,r=0,c='pp',id='')=>`<g ${id?`data-id="${id}"`:''} class="${c}" transform="translate(${x} ${y}) rotate(${r})"><ellipse rx="8" ry="17"/><circle cx="1" r="8.5"/></g>`;
const front=(x,y,s,c='pp',n='',arm='')=>`<g class="${c}" transform="translate(${x} ${y}) scale(${s})"><path d="M-5 -14L-6 0H-1L0 -12L1 0H6L5 -14Z"/>${arm}<path d="M-10 -30Q0 -36 10 -30L8 -11H-8Z"/><circle cy="-42" r="7"/>${n?`<text class="num" y="-17" style="font-size:12px">${n}</text>`:''}</g>`;
const disc=(x,y,n,c='me',id=n)=>`<g data-id="${id}" class="${c}" transform="translate(${x} ${y})"><circle r="${c==='me'?14:12.5}"/>${n?`<text class="num" y="4.7">${n}</text>`:''}</g>`;
const heads='<defs><marker id="hk" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="10" markerHeight="10" markerUnits="userSpaceOnUse" orient="auto"><path class="inkf" d="M0 0L10 5L0 10Z"/></marker><marker id="hg" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="11" markerHeight="11" markerUnits="userSpaceOnUse" orient="auto"><path class="acc" d="M0 0L10 5L0 10Z"/></marker></defs>';
const cap=(txt,btns='')=>`<div class="cap"><p aria-live="polite">${txt}</p><div class="btns">${btns}</div></div>`;
const btn=(k,t,c='')=>`<button type="button" class="${c}" data-b="${k}">${t}</button>`;
const G=(h,id)=>h.querySelector(`[data-id="${id}"]`);
const on=(h,f)=>h.addEventListener('click',e=>{const b=e.target.closest('[data-b]');if(b&&!b.disabled)f(b.dataset.b,b)});

/* a picture the reader steps through */
function steps(h,n,show,first='Play the move'){let i=0,busy=false;const b=h.querySelector('[data-b]'),pips=document.createElement('span');pips.className='pips';pips.setAttribute('aria-hidden','true');pips.innerHTML='<i></i>'.repeat(n);b.before(pips);b.parentNode.style.alignItems='center';b.parentNode.style.gap='14px';
 const paint=()=>{[...pips.children].forEach((e,k)=>e.classList.toggle('on',k<=i));b.textContent=i===0?first:i===n-1?'Again':'Next'};
 const go=async()=>{if(busy)return;busy=true;const from=i;i=i===n-1?0:i+1;paint();await show(i,from);busy=false};b.onclick=go;show(0,-1);paint();return go}
/* one of the course's boards, step by step */
function moves(h,sc,first,names,max=500){h.innerHTML=`<div class="bd-host"></div>${cap('',btn('n','Next','go'))}${h.dataset.note?`<p class="note">${h.dataset.note}</p>`:''}`;
 const b=new Board(h.firstChild,sc,{max:h.dataset.p==='directions'?270:9999}),L=states(sc),p=h.querySelector('.cap p');
 if(names)for(const id in names){const[t,dx,dy]=names[id],e=document.createElementNS('http://www.w3.org/2000/svg','text');e.setAttribute('class','nm');e.setAttribute('dy',dy);e.setAttribute('x',dx);e.textContent=t;b.el[id].insertBefore(e,b.el[id].lastChild)}
 steps(h,L.length,async(i,from)=>{p.innerHTML=bold(L[i].say);if(from===i-1&&from>=0)await b.to(L[i]);else b.show(L[i])},first);return b}

const P={
park(h){const T=[[60,50],[120,80],[185,45],[250,85],[318,48],[380,82],[446,46],[500,88],[556,50], [215,150],[170,232],[235,226], [300,146],[392,152],[372,236], [505,205], [50,330],[120,346],[205,328],[275,350],[345,330], [430,346],[492,322],[560,344]];
 const tree=([x,y],i)=>`<g class="tree" data-t="${i}"><circle cx="${x}" cy="${y}" r="19"/><circle cx="${x-5}" cy="${y-6}" r="9"/></g>`,ppl=[[30,112],[90,292],[262,112],[330,292],[410,112],[470,292],[150,112],[545,285],[210,292],[330,205],[440,190]];
 h.innerHTML=svg(600,400,'A park from above, with a pond at one end, a café at the other, two paths across it, a river and 24 trees.',
 '<rect class="wash" width="600" height="400"/><path d="M0 382Q75 366 150 382T300 382T450 382T600 382V400H0Z" fill="none" stroke="var(--soft)"/><path class="k t" d="M0 103H600M0 121H600M0 281H600M0 299H600"/><ellipse cx="82" cy="200" rx="58" ry="44" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.4"/><rect class="k f" x="544" y="160" width="46" height="70"/><path class="k" d="M544 183H590M544 207H590"/><circle class="k f" cx="318" cy="200" r="20"/><path class="k t" d="M298 200H338M318 180V220M304 186L332 214M332 186L304 214"/>'
 +'<rect data-id="z1" x="410" y="0" width="190" height="400" fill="var(--accent)" opacity="0"/><rect data-id="z2" x="410" y="122" width="190" height="158" fill="none" stroke="var(--accent)" stroke-width="2" opacity="0"/>'
 +T.map(tree).join('')
 +'<text class="lb bd" x="82" y="206" style="paint-order:stroke;stroke:var(--paper);stroke-width:5px">Pond</text><text class="lb bd" x="560" y="150">Café</text><g data-id="maya" opacity="0">'+top(505,238,-90,'me')+'<circle class="ringd" cx="505" cy="222" r="46"/></g>')+cap('',btn('n','Next','go'));
 const tr=[...h.querySelectorAll('.tree')],p=h.querySelector('.cap p'),S=[['**Maya:** “I’m in the park. I’m by a tree.”  That leaves 24 trees.',()=>true],['**Maya:** “I’m at the café end.”  Better. Seven trees.',i=>T[i][0]>410],['**Maya:** “Between the two paths.”  **One tree.** Found her.',i=>T[i][0]>410&&T[i][1]>122&&T[i][1]<280]];
 steps(h,3,async i=>{p.innerHTML=bold(S[i][0]);tr.forEach((e,k)=>e.classList.toggle('off',!S[i][1](k)));G(h,'z1').setAttribute('opacity',i?.1:0);G(h,'z2').setAttribute('opacity',i>1?1:0);G(h,'maya').setAttribute('opacity',i>1?1:0)},'Ask where')},
map(h){moves(h,M.map,'Now the lanes',null,540)},
cake(h){const guests=[[232,302,1.5],[268,308,1.6],[306,300,1.5],[344,308,1.6],[376,301,1.5]];
 h.innerHTML=svg(600,336,'A pitch above, and a house below with a kitchen, a crowded hall and a dining room. A ball crosses the pitch as a cake crosses the house.',
 '<rect class="wash" width="600" height="130"/><rect data-id="hi" y="0" width="200" height="130" fill="var(--accent)" opacity=".13"/><path class="wl" d="M8 8H592V122H8ZM300 8V122M8 30H92V100H8M592 30H508V100H592"/><circle class="wl" cx="300" cy="65" r="30"/><path d="M200 0V130M400 0V130" stroke="var(--accent)" stroke-width="1.6" stroke-dasharray="6 5"/><text class="lb bd" x="100" y="24">Own third</text><text class="lb bd" x="300" y="24">Middle third</text><text class="lb bd" x="500" y="24">Final third</text><circle class="gold" data-id="b" r="9"/>'
 +'<rect class="pap" y="130" width="600" height="206"/><rect class="wash" x="200" y="140" width="200" height="172" opacity=".6"/><path class="k" stroke-width="3" d="M0 138H600M0 312H600M200 138V196M400 138V196"/>'
 +'<g><rect class="k f" x="20" y="238" width="62" height="74"/><rect class="k w" x="29" y="262" width="44" height="34"/><path class="k" d="M29 250h6M41 250h6M53 250h6M20 186H88M34 186v-14h12v14M58 186v-20h9v20"/></g>'
 +'<g><path class="k t" d="M404 152Q450 184 500 156T596 152"/>'+[[424,163],[450,169],[476,166],[504,155],[530,152],[556,157],[580,158]].map(([x,y],i)=>`<path d="M${x-7} ${y}h14l-7 13z" fill="${i%2?'var(--accent)':'var(--tint)'}" stroke="var(--ink)"/>`).join('')+'<path class="k f" d="M470 272H592V280H470ZM482 280V312M580 280V312"/>'+front(560,270,1.05,'pp')+front(584,272,1,'pp')+'<path class="k f" d="M470 272H592V280H470Z"/></g>'
 +guests.map(([x,y,s])=>front(x,y+4,s,'pp')).join('')
 +'<g data-id="me">'+front(0,312,1.9,'me','','<path d="M6 -28L24 -24L23 -19L5 -20Z"/>')+'<g transform="translate(48 262)"><path class="k f" d="M-22 4H22V8H-22Z"/><rect class="cakeb" x="-16" y="-14" width="32" height="18" rx="2"/><path class="k" d="M-16 -6Q-12 -1 -8 -6T0 -6T8 -6T16 -6M-7 -14v-8M0 -14v-9M7 -14v-8"/></g></g>')
 +'<div class="slide"><input type="range" min="0" max="100" value="6" aria-label="Carry the cake across the house"></div>'+cap('');
 const r=h.querySelector('input'),p=h.querySelector('.cap p'),T=['<b>Kitchen, own third.</b> You’ve just baked it. Drop it here and the party is over. The job: don’t lose it.','<b>Hall, middle third.</b> Everybody is in the way. The job: get past people.','<b>Dining room, final third.</b> You’re nearly there. The job: find a gap on the table and make a chance.'];let was=-1;
 const f=()=>{const u=r.value/100,x=lerp(36,520,u),X=x+26,z=X<200?0:X<400?1:2;mv(G(h,'me'),x,0);mv(G(h,'b'),X,66);G(h,'hi').setAttribute('x',z*200);if(z!==was){was=z;p.innerHTML=T[z]}};r.oninput=f;f()},
table(h){const S=[[150,82,90],[220,82,90],[300,82,90],[380,82,90],[450,82,90],[150,238,-90],[220,238,-90],[300,238,-90],[380,238,-90],[450,238,-90]],ray=(a,b)=>{const[x1,y1]=S[a],[x2,y2]=S[b],d=Math.hypot(x2-x1,y2-y1),u=(x2-x1)/d*22,v=(y2-y1)/d*22;return`M${x1+u} ${y1+v}L${x2-u} ${y2-v}`};
 h.innerHTML=svg(600,320,'A dinner table from above, pushed against a wall at one end.','<rect class="wash" width="600" height="320"/><path class="k" stroke-width="3" d="M100 20V300"/><path class="k t" d="M100 40L76 64M100 80L76 104M100 120L76 144M100 160L76 184M100 200L76 224M100 240L76 264"/><rect class="k f" x="102" y="108" width="390" height="104"/>'+[150,220,300,380,450].map(x=>`<circle class="k w" cx="${x}" cy="130" r="13"/><circle class="k w" cx="${x}" cy="190" r="13"/>`).join('')+'<path class="ray" data-id="r"/>'+S.map((s,i)=>`<g data-s="${i}">${top(...s)}</g>`).join('')+'<text class="lb bd" x="42" y="168">Wall</text>')+cap('',btn('n','Next','go'));
 const p=h.querySelector('.cap p'),D=[[0,[1,5,6],'You’re in the corner, by the wall. You can talk to **three people**. The wall isn’t very chatty.'],[2,[0,1,3,4,5,6,7,8,9],'Now you’re in the middle. You can talk to **all nine**. Of course, they can all steal your chips too.']];
 steps(h,2,async i=>{const[m,l,t]=D[i];p.innerHTML=bold(t);G(h,'r').setAttribute('d',l.map(k=>ray(m,k)).join(''));h.querySelectorAll('[data-s]').forEach((e,k)=>e.firstElementChild.setAttribute('class',k===m?'me':'pp'))},'Move to the middle')},
directions(h){moves(h,M.directions,'Move to the centre',null,440)},
goals(h){const sc=M.goals;h.innerHTML='<div class="bd-host"></div>'+cap('A is just outside the penalty area, B is inside it, and C is out wide. Where were most of the 78 shot from?',btn('A','A')+btn('B','B')+btn('C','C'))+'<p class="note">Each dot is one goal, drawn in the right zone but not on its exact spot. How the nine outside the area are shared between A and C is our guess.</p>';
 const b=new Board(h.firstChild,sc,{max:340}),p=h.querySelector('.cap p');let r=7;const rnd=()=>(r=r*16807%2147483647)/2147483647,D=[];
 for(let n=0;D.length<69&&n<9e3;n++){const x=89.5+Math.pow(rnd(),.75)*14.3,y=34+(rnd()+rnd()+rnd()-1.5)*22;if(y>15.2&&y<52.8&&D.every(d=>Math.hypot(d[0]-x,d[1]-y)>1.75))D.push([x,y])}
 [[86,30],[84.5,37],[86.6,40],[80,33],[82,26],[85,22],[78,38],[90,10],[88,59]].forEach(d=>D.push(d));
 b.gh.insertAdjacentHTML('beforebegin','<g class="dots"></g>');const g=b.svg.querySelector('.dots');let me=0;
 on(h,async k=>{const m=++me;h.querySelectorAll('.btns button').forEach(x=>x.className=x.dataset.b===k?(k==='B'?'right':'wrong'):'');p.textContent='Counting…';g.innerHTML='';b.gz.style.opacity=.35;for(const d of D){g.insertAdjacentHTML('beforeend',`<circle class="gdot" cx="${d[0]}" cy="${d[1]}" r=".95"/>`);await wait(20);if(m!==me)return}
 p.innerHTML=(k==='B'?'<b>You were right.</b> ':k==='A'?'<b>That’s where the famous ones come from.</b> ':'<b>Plenty are made there, but few are shot from there.</b> ')+'88 in every 100 came from inside the penalty area.'})},
paint(h){moves(h,{alt:'Three teammates stand in the same strip. Lines are painted on, and one of them moves to an empty strip.',lx:17.5,view:[0,0,105,68],T:{a:[40,19,'6'],b:[54,20,'8'],c:[74,18,'10'],d:[50,4,'11'],e:[62,63,'7'],f:[84,34,'9']},O:{},ball:'a',steps:[{say:'Something is wrong here. Can you see it?'},{say:'Paint the lanes, and you can. **Three players in one strip**, and nobody in the one below the centre.',zones:['L1','L2','L3','L4','L5'],focus:['a','b','c']},{say:'So one of them moves. Every lane has somebody in it, and the 6 has more places to pass.',zones:['L1','L2','L3','L4','L5'],move:{c:[74,48]}}]},'Paint the lanes')},
mirror(h){const arm=s=>`<path d="M${9*s} -29L${21*s} -48L${16*s} -51L${4*s} -31Z"/>`,back=(x,c,s)=>front(x,196,2.7,c,'',arm(s));
 h.innerHTML=svg(600,230,'Two friends face each other. Each raises their right hand, but the hands are on opposite sides.','<rect class="wash" width="600" height="230"/><rect class="pap" y="196" width="600" height="34"/><path class="k" d="M0 196H600"/>'+back(200,'me',1)+back(400,'pp',-1)+'<circle cx="388" cy="78" r="2.200" class="inkf"/><circle cx="400" cy="78" r="2.200" class="inkf"/><path class="k" d="M388 90q6 5 12 0"/><text class="lb bd" x="200" y="219">You, from behind</text><text class="lb bd" x="400" y="219">Friend, facing you</text><text class="lb" x="292" y="52">Right</text><text class="lb" x="318" y="26">Right</text>')+'<p class="note">You both put up your right hand. You’re both correct.</p>'},
flip(h){moves(h,{alt:'The same end of the pitch, first as your final third, then as the opponents’ own third after they win the ball.',view:[0,0,105,68],zones:{F:[70,0,35,68,'Your final third'],F2:[0,0,35,68,'Your own third'],H:[70,0,35,68,'Their own third'],H2:[0,0,35,68,'Their final third']},T:{a:[78,38,'10'],b:[62,16,'11'],c:[60,54,'7'],d:[44,34,'6']},O:{x:[84,36],y:[86,18],z:[85,52],g:[101,34]},ball:'a',steps:[{say:'Your team has the ball. This end is **your final third**.',zones:['F2','F']},{say:'You lose it. Same grass, same people, but now it is **their own third**.',pass:'x',zones:['H2','H']},{say:'They’re going the other way, so everything has swapped, left and right too.',carry:[66,30],zones:['H2','H']}]},'Lose the ball')},
radio(h){const R=M.address;let i=0,m=0;h.innerHTML='<div class="bd-host"></div>'+cap('',btn('n','Next call','go'));const host=h.firstChild,p=h.querySelector('.cap p'),q=h.querySelector('[data-b]');
 const open=()=>{const r=R[i],id=++m;host.innerHTML='';q.hidden=true;p.innerHTML=`<b>Call ${i+1} of ${R.length}.</b> ${esc(r.q)}`;const b=new Board(host,r.board,{max:9999});
 b.tapZones(async k=>{const ok=r.right[k],no=r.wrong[k]||r.wrong[''];b.gh.querySelectorAll('.no').forEach(e=>e.classList.remove('no'));if(!ok){b.markCell(k,'no');p.innerHTML=`<b>Not there.</b> ${esc(no)}`;return}
 b.gh.querySelectorAll('.yes').forEach(e=>e.classList.remove('yes'));b.markCell(k,'yes');p.innerHTML=(ok[0]===1?'<b>Good, but there’s better.</b> ':'<b>That’s it.</b> ')+esc(ok[1].replace(/^(That is it|Yes)\. /,''));if(ok[2]&&r.board.ball)await b.play(run(null,ok[2],start(r.board)).slice(1),()=>{});if(id===m&&ok[0]===2){q.hidden=false;q.textContent=i===R.length-1?'Start again':'Next call'}})};
 q.onclick=()=>{i=(i+1)%R.length;open()};open()}
};

/* Level 1: one plate for each kind of board in the course. data-s names the scene in level1.json */
const say=(p,t)=>{p.innerHTML=t};
const tone=['Not quite.','Good, but there’s better.','Yes.'];
function choices(h,sc,q,done){/* boards the reader answers: ask, react, try again */
 h.innerHTML=`<div class="bd-host"></div>${sc.board.key?`<p class="t-key">${esc(sc.board.key)}</p>`:''}${cap(q)}`;
 return{b:new Board(h.firstChild,sc.board,{max:9999}),p:h.querySelector('.cap p'),row:h.querySelector('.btns')}}
Object.assign(P,{
bd(h){moves(h,L1[h.dataset.s],h.dataset.first)},
explore(h){const sc=L1[h.dataset.s],{b,p,row}=choices(h,sc,esc(sc.q)),seen=new Set();row.innerHTML=sc.opts.map((o,i)=>btn(i,o.t)).join('');
 on(h,async(k,x)=>{row.querySelectorAll('button').forEach(e=>e.classList.toggle('right',e===x));seen.add(k);const o=sc.opts[k];b.show(start(sc.board));if(await b.play(run(null,o.play,start(sc.board)).slice(1),t=>say(p,bold(t)))&&seen.size===sc.opts.length)say(p,bold(sc.done))})},
tap(h){const sc=L1[h.dataset.s],{b,p,row}=choices(h,sc,esc(sc.q)),ids=sc.opts.map(o=>o.on);
 const ask=()=>{b.show(start(sc.board));row.innerHTML=ids.map(i=>btn(i,i)).join('');say(p,esc(sc.q));b.tapPlayers(ids,pick)},
 pick=k=>{const o=sc.opts.find(o=>o.on===k);b.clear();say(p,`<b>${tone[o.ok]}</b> ${esc(o.why)}`);row.innerHTML=btn('again',o.ok===2?'Start again':'Try again');b.show(start(sc.board));if(o.play)b.play(run(null,o.play,start(sc.board)).slice(1),()=>{})};
 on(h,k=>k==='again'?ask():pick(k));ask()},
drag(h){const sc=L1[h.dataset.s],{b,p,row}=choices(h,sc,esc(sc.q));let d;
 const ask=()=>{b.show(start(sc.board));say(p,esc(sc.q));row.innerHTML=btn('go','Check');row.firstChild.disabled=true;d=b.drag(sc.who,()=>{row.firstChild.disabled=false})};
 on(h,k=>{if(k==='again')return ask();const s=spotFor(sc.spots,d.at);d.stop();say(p,s?`<b>${tone[s.ok]}</b> ${esc(s.why)}`:`<b>Not quite.</b> ${esc(sc.miss)}`);row.innerHTML=btn('again',s&&s.ok===2?'Start again':'Try again');if(s&&s.play)b.play(run(null,s.play,b.st).slice(1),()=>{})});ask()}
});
/* a lesson's boards are drawn the first time it is opened */
const plates=m=>{if(m.dataset.ready)return;m.dataset.ready=1;m.querySelectorAll('[data-p]').forEach(h=>P[h.dataset.p](h))};
/* The first version's drawings, set moving. The still picture already tells the story; Play only shows it happening.
   A play is a list of beats. Each beat moves named parts along named paths at the same time; a final string is the caption. */
const at=e=>{const m=(e.getAttribute('transform')||'').match(/translate\(([-\d.]+) ([-\d.]+)/);return m?[+m[1],+m[2]]:[0,0]};
function player(f){const home=new Map(),cones=[...f.querySelectorAll('[data-cone]')],part=id=>f.querySelector(`[data-id="${id}"]`);let tok=0,out;
 const aim=(x,y)=>cones.forEach(c=>{const[a,b]=c.dataset.cone.split(',').map(Number);mv(c,a,b,Math.atan2(y-b,x-a)*180/Math.PI)});
 return async list=>{const me=++tok,ok=()=>me===tok,beats=list.filter(Array.isArray),end=list.find(x=>typeof x==='string');
 beats.flat().forEach(([id])=>{const e=part(id);if(!home.has(id))home.set(id,at(e));mv(e,...home.get(id))});
 /* everybody starts where their own first path starts */
 const seen=new Set();beats.flat().forEach(([id,p,dx=0,dy=0])=>{if(seen.has(id))return;seen.add(id);const q=part(p).getPointAtLength(0);if(typeof dx!=='number'){dx=dy=0}mv(part(id),q.x+dx,q.y+dy)});
 if(cones.length){const q=at(part('b'));aim(...q)}if(out)out.textContent='';await wait(250);
 for(const b of beats){if(!ok())return;const T=b.map(([id,p,dx,dy])=>{const e=part(id),q=part(p),L=q.getTotalLength();return{e,q,L,ball:id==='b'&&typeof dx!=='number'&&!b.some(o=>o[0]!=='b'&&o[1]===p),from:at(e),z:q.getPointAtLength(0),c:dx==='cones',dx:typeof dx==='number'?dx:0,dy:dy||0}});
  if(!await tween(clamp(400+Math.max(...T.map(t=>t.L))*3.4,600,1300),(e,raw)=>T.forEach(t=>{/* a ball that is played on its own rolls off at once; people, and a ball at their feet, speed up and slow down */const u=t.ball?roll(raw):e,p=t.q.getPointAtLength(t.L*u),x=p.x+t.dx+(t.from[0]-t.z.x-t.dx)*(1-u),y=p.y+t.dy+(t.from[1]-t.z.y-t.dy)*(1-u);mv(t.e,x,y);if(t.c)aim(x,y)}),ok))return;await wait(200)}
 if(end&&ok()){if(!out){out=document.createElement('p');out.setAttribute('aria-live','polite');out.style.cssText='flex:1 0 100%;margin:0;min-height:0';f.querySelector('.ctl').append(out)}out.textContent=end}}}
document.querySelectorAll('figure').forEach(f=>{const b=f.querySelectorAll('[data-play]');if(!b.length)return;const go=player(f);b.forEach(x=>x.onclick=()=>go(JSON.parse(x.dataset.play)))});
document.querySelectorAll('.timing').forEach(h=>{/* when to run */
const b=G(h,'b'),e=G(h,'8'),cb=G(h,'cb'),c2=G(h,'c2'),r=G(h,'run'),p=h.querySelector('p'),q=h.querySelector('button');let st='idle',tok=0,t0=0,ran=0;
const reset=()=>{mv(b,54,107);mv(e,134,150);mv(cb,270,56);mv(c2,312,142);r.classList.add('hide');st='idle'},end=t=>{p.innerHTML=t;q.textContent='Try again';q.disabled=false;st='idle'};
q.onclick=async()=>{
 if(st==='wait'){++tok;st='over';q.disabled=true;r.classList.remove('hide');await Promise.all([tween(900,u=>mv(e,lerp(134,230,u),150)),tween(900,u=>mv(c2,lerp(312,256,u),lerp(142,148,u)))]);end('<b>Too early.</b> The ball hadn’t moved, so a defender saw the run and came to meet you.');return}
 if(st==='pass'){st='ran';ran=performance.now()-t0;q.disabled=true;return}
 if(st!=='idle')return;reset();const me=++tok;st='wait';q.textContent='Run!';p.textContent='Wait for the pass…';
 await new Promise(z=>setTimeout(z,900+Math.random()*1500));if(me!==tok)return;
 st='pass';t0=performance.now();let gone=false,run=Promise.resolve();const D=1500;
 await new Promise(z=>{const f=n=>{const u=clamp((n-t0)/D,0,1);mv(b,lerp(54,230,u),lerp(107,74,u));if(st==='ran'&&!gone&&ran<D*.72){gone=true;r.classList.remove('hide');run=tween(1300,v=>mv(e,lerp(134,262,v),150))}if(u<1)requestAnimationFrame(f);else z()};requestAnimationFrame(f)});
 if(gone){await Promise.all([run,(async()=>{await wait(Math.max(0,ran-300));await tween(600,u=>mv(b,lerp(230,272,u),lerp(74,160,u)))})()]);await tween(650,u=>{mv(e,lerp(262,322,u),lerp(150,106,u));mv(b,lerp(272,334,u),lerp(160,116,u))});end('<b>On time.</b> You left with the first pass, and you’re through.')}
 else{st='late';q.disabled=true;await tween(450,u=>{mv(cb,lerp(270,246,u),lerp(56,84,u));mv(b,lerp(230,258,u),lerp(74,98,u))});end('<b>Too late.</b> The 9 had nobody to pass to and has been tackled.')}};
});
document.querySelectorAll('.quiz').forEach(box=>{/* your turn */
const why={A:'Not this time. The 4 can already pass to A directly, so there is no need for the 10. Look for somebody the 4 can’t reach.',B:'Not quite. B is marked, and the 10 is facing the other way and can’t see B. Look for somebody in front of the 10.',C:'Yes, C. An opponent blocks the line from the 4, but the 10 can see C, and C is facing the goal with room to run.',D:'Not quite. D is marked, and it is a long pass for one touch. Look closer to the 10.'};
const at=box.parentNode,all=at.querySelectorAll('.quiz [data-k],.opts [data-k]'),go=player(box);
all.forEach(e=>e.addEventListener('click',()=>{const k=e.dataset.k;all.forEach(x=>{const me=x.dataset.k===k,B=x.tagName==='BUTTON';x.classList.toggle(B?'right':'on',me&&(!B||k==='C'));x.classList.toggle(B?'wrong':'no',me&&k!=='C');if(B)x.setAttribute('aria-pressed',me)});
box.classList.toggle('done',k==='C');at.querySelector('.say').textContent=why[k];if(k==='C')go([[['b','l1']],[['b','l2']],[['C','run'],['b','run',14,10]]])}));
});

/* easy read: one tap swaps the notes for the slides. Both carry the same topic numbers, so the reader lands on the idea they were reading. */
const sw=document.getElementById('easy'),root=document.documentElement;
const setEasy=v=>{root.classList.toggle('easy',v);sw.setAttribute('aria-checked',v)};
let saved=false,was=null;try{saved=localStorage.getItem('pt-easy')==='1'}catch{}setEasy(saved);
sw.onclick=()=>{const v=!root.classList.contains('easy'),book=document.querySelector('main'),find=s=>[...book.querySelectorAll(s+' [data-t]')];
 const deep=scrollY>120,seen=find(v?'.notes':'.slides').find(e=>e.getBoundingClientRect().bottom>140),t=was&&Math.abs(was.y-scrollY)<4?was.t:seen?.dataset.t;setEasy(v);was=null;
 if(deep&&t){const e=find(v?'.slides':'.notes').find(e=>e.dataset.t===t);(e.closest('.top')||e).scrollIntoView();was={t,y:scrollY}}
 try{localStorage.setItem('pt-easy',v?'1':'0')}catch{}};

/* The five course badges, from badges/final. badge(k, 0, small) returns the drawing, tick(k, svg, seconds) moves it. */
const Badges=(()=>{
const T=Math.PI*2,reduce=matchMedia('(prefers-reduced-motion:reduce)').matches,rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join(''),cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ez=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;let uid=0;
const PA='#f6ead2',PE='#efa67f',BR='#c5432e',TE='#2f7c7b',NA='#1f2a44',DT='#1f5c60',S1='#8f573a',S2='#6f3f2a',MU='#5e3526';
const f=(d,c,x='')=>`<path d="${d}" fill="${c}" ${x}/>`,l=(d,c,w,x='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`,o=(x,y,r,c,z='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${z}/>`;
/* the same ball in every picture: one red panel */
const fb=(x,y,r,cls='')=>{const P=(R,i,d=0)=>(x+Math.cos(i*T/5-1.571+d)*r*R).toFixed(1)+' '+(y+Math.sin(i*T/5-1.571+d)*r*R).toFixed(1);return`<g class="a ${cls}">${o(x,y,r,PA,`stroke="${NA}" stroke-width="${r*.13}"`)}${f(`M${[0,1,2,3,4].map(i=>P(.36,i)).join('L')}Z`,BR)}${rep(5,i=>l(`M${P(.36,i)}L${P(.7,i)}`,NA,r*.11)+f(`M${P(.7,i)}L${P(.95,i,.3)}L${P(.95,i,-.3)}Z`,NA))}</g>`};
const half=(x,y,w,n,m,c,up)=>rep(m,j=>rep(n,i=>{const r=2.300*(up?1-j/m:(j+1)/m);return o(x+(i+(j%2)/2)*w/n,y+j*4.300,r.toFixed(2),c)}));

const N=[['Eyes Up','Find Space','Get Stuck In','Work It Out','Your Shout']];
const RW=['Ball Hidden','The Repair Shop','Tied Hands','Mystery Manager','Manager No. 37'];
const SAY=['You only climbed up to check the score. An hour later you’re still up there, telling your dog Nutmeg who’s free.','All that street, and they’re all standing in the same bit of it.','Wellies, school shoes, your brother’s old boots. It’s a fifty-fifty and nobody’s pulling out.','The pepper’s the back four, the salt’s your midfield, and dinner’s going cold.','Somewhere behind you there’s a kid on a crate, looking over the fence. Give them something to watch.'];
/* crest shapes */
const poly=(n,r,rot,rd)=>{const P=Array.from({length:n},(_,i)=>[Math.cos(rot+i*T/n)*r,Math.sin(rot+i*T/n)*r]);return P.map((a,i)=>{const b=P[(i+1)%n],z=P[(i+n-1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]),g=(q,m)=>(a[0]+(q[0]-a[0])/L*m).toFixed(1)+' '+(a[1]+(q[1]-a[1])/L*m).toFixed(1);return`${i?'L':'M'}${g(z,rd)}Q${a[0].toFixed(1)} ${a[1].toFixed(1)} ${g(b,rd)}`}).join('')+'Z'};
const SHP=['M0 -112A112 112 0 1 1 0 112A112 112 0 1 1 0 -112Z',poly(6,118,-Math.PI/2,20),poly(8,116,Math.PI/8,17),'M-64 -104H64Q104 -104 104 -64V64Q104 104 64 104H-64Q-104 104 -104 64V-64Q-104 -104 -64 -104Z','M0 -114C30 -98 66 -95 96 -101Q106 -102 106 -91V6C106 62 54 100 0 121C-54 100 -106 62 -106 6V-91Q-106 -102 -96 -101C-66 -95 -30 -98 0 -114Z'];
const COL=[DT,BR,NA,DT,BR],RIB=[BR,NA,BR,NA,PA];
/* the scenes: things that move carry data-m, and tick() moves them */
const kid=(c,h,cls)=>`<g data-m="${cls}"><ellipse cx="15" cy="13" rx="21" ry="8" fill="#a4543c" opacity=".55" transform="rotate(38 15 13)"/><g data-m="turn"><ellipse rx="8" ry="14.500" fill="${c}"/><ellipse cx="6" cy="-13" rx="5.500" ry="3.500" fill="${S1}" transform="rotate(20 6 -13)"/><ellipse cx="6" cy="13" rx="5.500" ry="3.500" fill="${S1}" transform="rotate(-20 6 13)"/>${o(1,0,8.500,h)}${l('M-5 -5Q1 0 -5 5',c===PA?BR:PA,1.800)}${o(-.5,0,3,c===PA?BR:PA)}${f('M8 -5q6 5 0 10z',S1)}</g></g>`;
const li=(m,c,w)=>`<path data-m="${m}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const kidF=(m,sh,st,sk,hair,sock)=>`<ellipse data-m="${m}o" rx="13" ry="3.500" fill="#8c4530" opacity=".45"/><g data-m="${m}">${li(m+'a2',sk,4)}${li(m+'l2',sk,5)}${li(m+'s2',sock,5.500)}${li(m+'f2',NA,5)}${li(m+'l1',sk,5)}${li(m+'s1',sock,5.500)}${li(m+'f1',NA,5)}${f('M-8 -26H8L9.500 -16Q5 -14 1 -17L0 -19L-1 -17Q-5 -14 -9.500 -16Z',st)}${f('M-8 -25L-8 -39Q-7 -44 0 -44T8 -39L8 -25Q0 -22 -8 -25Z',sh)}${f('M3 -43.500Q8 -43 8 -39L8 -25L4 -24Z','#000','opacity=".13"')}${li(m+'a1',sk,4)}${li(m+'u1',sh,6.500)}${o(0,-51,7.500,sk)}${f('M-7.800 -50Q-9 -60 0 -60T7.800 -50Q4 -54 0 -54T-7.800 -50Z',hair)}${o(-1.800,-49.500,.95,'#1d1014')}${o(3.600,-49.500,.95,'#1d1014')}${l('M-1 -46.300Q1 -44.900 3 -46.300','#1d1014',.9)}</g>`;
const boot=(sock,hoop)=>f('M-13 -112H13L12 -52H-12Z',S1)+f('M3 -112H13L12 -52H5Z',S2)+f('M-15 -88H15L15 -44H-15Z',sock)+f('M-15 -78H15V-70H-15ZM-15 -62H15V-54H-15Z',hoop)+f('M-15 -52Q-21 -26 -16 -8 -10 4 0 4T16 -8Q21 -26 15 -52Q0 -60 -15 -52Z',NA)+f('M-8 -50Q0 -54 8 -50L7 -20Q0 -14 -7 -20Z','#0f1830')+l('M-8 -42L8 -38M-8 -34L8 -30M-7 -26L7 -22',PA,2.400)+f('M-15 -10Q-8 4 0 4T15 -10Q8 -4 0 -4T-15 -10Z',BR)+[[-16,-30],[16,-34],[-13,-14]].map(([x,y])=>o(x,y,2.500,MU)).join('');
const shaker=(b,t,h)=>`<ellipse cx="5" cy="3" rx="17" ry="6" fill="#7c2a1d" opacity=".5"/>`+f(`M-12 2L-9 -${h}H9L12 2Q0 8 -12 2Z`,b)+f(`M4 -${h}H9L12 2Q8 5 3 5Z`,'#000','opacity=".14"')+f(`M-10 -${h}q0 -11 10 -11t10 11z`,t)+o(-3,-h-5,1.200,NA)+o(3,-h-5,1.200,NA)+o(0,-h-8,1.200,NA);
const mud=a=>a.map(([x,y,q])=>o(x,y,q||2.500,MU)).join('');
const SHOE=[
()=>f('M-13 -112H13L12 -52H-12Z',S1)+f('M3 -112H13L12 -52H5Z',S2)+f('M-15 -90H15L15 -44H-15Z',BR)+f('M-15 -80H15V-72H-15ZM-15 -64H15V-56H-15Z',PA)+f('M-15 -52Q-21 -26 -16 -8 -10 4 0 4T16 -8Q21 -26 15 -52Q0 -60 -15 -52Z','#b8693a')+f('M8 -55L15 -52Q21 -26 16 -8 12 1 5 3.500 14 -20 8 -55Z','#9a5530')+f('M-8 -50Q0 -54 8 -50L7 -20Q0 -14 -7 -20Z','#5e3220')+l('M-8 -42L8 -38M-8 -34L8 -30M-7 -26L7 -22',PA,2.400)+l('M-15 -11Q0 -19 15 -11','#7c4124',2)+mud([[-16,-30],[15,-34],[-12,-5,3]]),
()=>f('M-17 -112H17L16 -58H-16Z','#4a6488')+f('M6 -112H17L16 -58H7Z','#3b5273')+f('M-17 -64Q-22 -30 -18 -10Q-13 4 0 4T18 -10Q22 -30 17 -64Q0 -70 -17 -64Z',TE)+f('M9 -67L17 -64Q22 -30 18 -10 14 1 6 3.500 16 -24 9 -67Z',DT)+l('M-17 -57Q0 -63 17 -57M-17.500 -12Q0 -3 17.500 -12',DT,2.400)+l('M-10 -47Q-13 -31 -11 -20','#7fb8ad',3)+mud([[13,-26,3],[-15,-5,3],[4,-1,2]]),
()=>f('M-12 -112H12L11 -50H-11Z','#c98f68')+f('M4 -112H12L11 -50H5Z','#b57a54')+l('M-6 -86L5 -78M4 -87L-5 -77','#f3cfae',5)+f('M-14 -58Q0 -66 14 -58L15 -46H-15Z',PA)+l('M-13 -53Q0 -59 13 -53',BR,2)+f('M-14 -50Q-19 -26 -15 -9 -10 4 0 4T15 -9Q19 -26 14 -50Q0 -44 -14 -50Z','#4a6488')+f('M8 -47L14 -50Q19 -26 15 -9 11 0 6 2 14 -22 8 -47Z','#3b5273')+f('M-15.500 -14Q0 -22 15.500 -14Q13 4 0 4T-15.500 -14Z',PA)+l('M-7 -40L7 -36M-7 -32L7 -28',PA,2.200)+l('M7 -40Q19 -42 23 -32T32 -30',PA,1.900)+mud([[9,-6],[-8,-2,3]]),
()=>f('M-13 -112H13V-52H-13Z',S1)+f('M-14 -92H14V-46H-14Z','#9aa0a6')+f('M5 -92H14V-46H5Z','#83898f')+f('M-14 -92H14V-85H-14Z',BR)+l('M-7 -80V-52M-1 -80V-52','#7a8086',1.500)+f('M-15 -50Q-20 -28 -16 -9 -10 4 0 4T16 -9Q20 -28 15 -50Q8 -34 0 -34T-15 -50Z',NA)+f('M-17 -42H17V-34H-17Z','#33405f')+f('M7 -43.500h7.500v11h-7.500z','#e0b25a')+f('M9 -41h3.500v6h-3.500z',NA)+l('M-10 -20q0 7 4 11','#6c7a9c',2.500)+mud([[14,-20],[-5,0,3]])];
const SC=[
()=>f('M-120 -120H120V120H-120Z','#f0a07c')+o(-52,-74,26,'#f7c8a2')+o(-52,-74,18,PA)+f('M-120 -78Q0 -88 120 -78V-50H-120Z','#26415c')+rep(3,j=>rep(26,i=>o(-104+i*8.400+(j%2)*4,-76+j*5.500-(1-((i-12)/13)**2)*4,2.500,[BR,PA,TE,'#e08c68',S1][(i*3+j*2)%5])))+f('M-120 -64H120V-30H-120Z','#4b9a7c')+f('M-120 -57H120V-50H-120Z','#58a888')+l('M-120 -63H120M58 -63V-30M58 -56H96',PA,1.500)+l('M74 -92V-62M-88 -96V-62',DT,2.500)+f('M64 -100h20v9h-20zM-98 -103h20v9h-20z',DT)+rep(6,i=>o(67.500+(i%3)*6.500,i<3?-98:-93.500,1.700,'#fff6d8')+o(-94.500+(i%3)*6.500,i<3?-101:-96.500,1.700,'#fff6d8'))
 +[[-70,BR],[-46,TE],[-30,BR],[30,TE],[50,BR],[78,TE]].map(([x,c],i)=>`<g data-m="g${i}">${l('M-1.500 -5L-3 0M1.500 -5L3 0',S1,1.800)}${f('M-3 -5V-10q0 -3 3 -3t3 3V-5z',c)}${o(0,-15,2.500,S2)}</g>`).join('')+`<g data-m="ball">${fb(0,0,6)}</g>`
 +rep(10,i=>{const x=-116+i*24,c=['#3a8683','#2f7c7b','#34807e'][i%3],y=-44+(i%2)*2;return f(`M${x} 120V${y+9}L${x+11.500} ${y}L${x+23} ${y+9}V120Z`,c)+f(`M${x+19.500} 120V${y+7}L${x+23} ${y+9}V120Z`,DT)+l(`M${x+7} ${y+26}q3 24 -1 50M${x+14} ${y+44}q-3 24 2 40`,DT,1.200)+o(x+8,-22,1.500,NA)+o(x+14,-22,1.500,NA)})+f('M-120 -39H120V-32H-120Z','#2a7573')+f('M-120 -33H120V-31H-120Z',DT)+f('M-120 24H120V31H-120Z','#256b69')
 +`<g transform="translate(-55 -2) rotate(-5)">${f('M-24 -9H24V13H-24Z',PA)}${l('M-24 -9H24V13H-24Z',NA,1.500)}<text y="0" text-anchor="middle" font-family="'Public Sans',sans-serif" font-weight="600" font-size="8" fill="${NA}">NO BALL</text><text y="9" text-anchor="middle" font-family="'Public Sans',sans-serif" font-weight="600" font-size="8" fill="${NA}">GAMES</text></g>`
 +f('M-120 60H120V120H-120Z','#b9654a')+rep(7,i=>l(`M${-84+i*28} 62l-3 -9M${-81+i*28} 62v-11M${-78+i*28} 62l3 -8`,'#4b9a7c',2.200))
 +f('M-30 42H32V70H-30Z','#c98a4e')+f('M-30 42H32V46H-30ZM-30 54H32V57H-30Z','#a66a38')+f('M-30 42h6v28h-6zM26 42h6v28h-6z','#a66a38')
 +`<path data-m="legs" fill="none" stroke="${S1}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/><path data-m="sox" fill="none" stroke="${PA}" stroke-width="9.500" stroke-linecap="round"/>${[0,1].map(i=>`<path data-m="so${i}" fill="#e0b27c"/><path d="M${i?7:-15} 38.500h10l1 3.500q-6 2 -12 0z" fill="${NA}"/><g data-m="sh${i}">${f('M-6 -12Q-7.500 -3 -6 0H6Q7.500 -3 6 -12Q0 -15 -6 -12Z',NA)}${f('M-6.300 -2H6.300V1H-6.300Z',PA)}${l('M0 -12V-4',BR,2)}</g>`).join('')}`
 +`<g data-m="kid">${f('M-18 -4H20L23 15Q13 19 3 14L1 8L-1 14Q-11 19 -21 15Z',NA)}${f('M10 -4H20L23 15Q18 17 13 16.500Z','#0f1830')}</g><path data-m="arms" fill="none" stroke="${BR}" stroke-width="10.500" stroke-linecap="round" stroke-linejoin="round"/><path data-m="fore" fill="none" stroke="${S1}" stroke-width="7.500" stroke-linecap="round"/>${[-27,29].map(x=>f(`M${x-6.500} -31V-39q0 -5 6.500 -5t6.500 5V-31q-6.500 4 -13 0Z`,S1)+l(`M${x-3} -42v5M${x} -43v6M${x+3} -42v5`,S2,1.200)).join('')}`
 +`<g data-m="top">${f('M-18 -1Q-21 -22 -17 -31Q-12 -37 1 -37T19 -31Q23 -22 20 -1Q1 5 -18 -1Z',BR)}${f('M-19.500 -14Q1 -9 21.500 -14L21 -7Q1 -2 -19 -7Z',PA)}${f('M12 -36Q18 -34 19 -31Q23 -22 20 -1L13 1.500Q17 -18 12 -36Z','#000','opacity=".15"')}${f('M-9 -37Q1 -31 11 -37L9 -41H-7Z',PA)}${l('M1 -36V-44',S2,8)}</g><g data-m="head">${o(-14,-53,4,S1)}${o(16,-53,4,S1)}${o(1,-54,15,S1)}${f('M-14.500 -52Q-17 -72 1 -72T16.500 -52Q15 -44 9 -43Q1 -46 -7 -43Q-13 -44 -14.500 -52Z','#3b1f17')}${l('M-6 -66Q-10 -58 -8 -49M1 -68V-49M8 -66Q12 -58 10 -49','#5a3324',1.600)}${f('M-2 -71q-2 -7 4 -8q-2 4 3 7z','#3b1f17')}</g>`
 +`<g transform="translate(58 62)"><g data-m="tail">${l('M0 0Q14 -2 15 -14','#e9b878',5.500)}</g>${f('M-14 2Q-17 -18 -7 -27H4Q14 -14 13 2Z','#e9b878')}${f('M2 -26Q14 -14 13 2H5Q9 -12 2 -26Z','#c98a4e')}<g data-m="dog">${f('M-13 -29Q-15 -43 -4 -44Q7 -44 7 -33Q6 -25 -3 -24Q-11 -24 -13 -29Z','#e9b878')}${f('M-13 -37Q-21 -39 -22 -34Q-20 -29 -12 -30Z','#f3d3a0')}${o(-21,-35.500,2.200,NA)}${o(-9,-38,1.500,NA)}${f('M0 -44Q9 -45 11 -35Q11 -28 6 -27Q1 -33 0 -44Z','#8a5030')}</g>${l('M-10 -24Q-2 -20 5 -25',BR,3.500)}</g>`,
()=>f('M-120 -120H120V120H-120Z','#f3b48e')+o(44,-84,30,'#f9d3ae')+o(44,-84,20,PA)+rep(5,i=>{const x=-128+i*52,c=['#dc9a7a','#d38d6d'][i%2];return f(`M${x} -58L${x+26} -76L${x+52} -58V4H${x}Z`,c)+f(`M${x-2} -56L${x+26} -77L${x+54} -56L${x+52} -52L${x+26} -69L${x} -52Z`,NA)+f(`M${x+36} -86h9v18h-9z`,'#b9694d')+f(`M${x+35} -88h11v4h-11z`,NA)+f(`M${x+8} -46h13v17h-13zM${x+31} -46h13v17h-13z`,PA)+f(`M${x+10} -44h9v13h-9zM${x+33} -44h9v13h-9z`,i%2?'#efb45c':'#3d6480')+f(`M${x+30} -22h15v18h-15z`,PA)+f(`M${x+32} -20h11v14h-11z`,i%2?'#3d6480':'#efb45c')+f(`M${x+8} -22h14v26h-14z`,[TE,NA,'#efb45c'][i%3])+o(x+19,-8,1.200,PA)+l(`M${x+3} -26h5M${x+24} -34h6M${x+24} -12h5M${x+46} -28h5`,'#c27a5c',1.500)})+f('M-120 2H120V9H-120Z','#e2c9a0')+f('M-120 8H120V12H-120Z','#a9684e')+f('M-120 11H120V120H-120Z','#dd9269')+half(-114,40,228,38,9,'#cf7f58')
 +l('M-90 -50Q-20 -34 52 -52',NA,1.400)+[[-66,-45,PA],[-48,-42,BR],[-29,-40,TE],[-8,-41,PA],[14,-43,BR]].map(([x,y,c])=>f(`M${x} ${y}h11l3 4l-3 2v10h-11v-10l-3 -2z`,c)).join('')
 +`<ellipse cx="44" cy="45" rx="46" ry="18" fill="#ffe9bd" opacity=".62"/><ellipse cx="44" cy="45" rx="34" ry="12" fill="#fff3d2" opacity=".55"/>`+l('M-8 52Q30 74 80 58',PA,2,'stroke-dasharray="6 4" opacity=".8"')
 +rep(7,i=>`<circle data-m="p${i}" r="8" fill="#f6dcb4"/>`)+kidF('k0',TE,NA,S2,'#1d1420',PA)+kidF('k1',PA,TE,S1,'#3b1f17',BR)+kidF('k2',NA,PA,'#c98f68','#7a4327',PA)+kidF('k3',PA,NA,S2,'#1d1420',TE)+kidF('k4',TE,PA,'#c98f68','#3b1f17',NA)+`<g data-m="in">${fb(0,0,6.500)}</g>`+kidF('k5',NA,PA,S1,'#1d1420',PA)+`<g data-m="cal">${l('M0 0l-5 -7M7 -3l0 -8M14 0l5 -7',NA,2.400)}</g>`+kidF('red',BR,NA,S1,'#3b1f17',PA)+`<g data-m="ball">${fb(0,0,7.500)}</g>`,
()=>f('M-120 -120H120V120H-120Z','#7a4a36')+half(-114,-114,228,38,56,'#6b3e2d')+rep(26,i=>{const x=-104+(i*61)%210,y=-100+(i*43)%190;return l(`M${x} ${y}l-3 -7M${x+3} ${y}v-8M${x+6} ${y}l3 -7`,'#5f8d5f',2)})+f('M-46 -16Q-44 -46 -12 -48 24 -58 44 -34 62 -10 38 10 14 32 -18 22 -48 14 -46 -16Z','#6da793')+f('M-36 -18Q-32 -38 -8 -40 22 -46 36 -28 48 -10 28 4 8 20 -14 12 -38 6 -36 -18Z','#9cc4ae')+`<g transform="translate(0 -15)">${[0,1,2,3].map(i=>`<g transform="rotate(${[-17,76,194,281][i]})"><g data-m="b${i}">${SHOE[i]()}</g></g>`).join('')}<g data-m="ball">${fb(0,0,17)}</g>${rep(14,i=>`<circle data-m="s${i}" r="${2+i%3}" fill="${i%2?MU:'#9cc4ae'}"/>`)}</g>`,
()=>f('M-120 -120H120V120H-120Z',PA)+rep(13,i=>f(`M${-117+i*18} -120h9V120h-9zM-120 ${-117+i*18}H120v9H-120z`,BR,'opacity=".5"'))+`<ellipse cx="0" cy="-20" rx="100" ry="82" fill="#fff3d0" opacity=".28"/>`+`<g transform="translate(66 -66)"><ellipse cx="4" cy="6" rx="28" ry="22" fill="#7c2a1d" opacity=".45"/>${o(0,0,24,PA)}${l('M24 -6q13 0 11 10t-14 6',PA,6)}${o(0,0,20,TE)}${o(0,0,17,'#a65f35')}${l('M-9 -5q5 -7 12 -5','#d9986a',2.500)}<g class="steam">${l('M-6 -14q-6 -7 0 -14t0 -14M6 -14q-6 -7 0 -14t0 -14','#fff',3,'opacity=".75"')}</g></g><g transform="translate(-66 -72) rotate(-14)">${f('M-22 -14H22V16H-22Z','#7c2a1d','opacity=".4"')}${f('M-24 -18H20V12H-24Z','#fdf6e4')}${l('M-18 -10H14M-18 -3H10M-18 4H4','#8aa0b8',1.500)}</g>`
 +`<path data-m="way" fill="none" stroke="${NA}" stroke-width="3.500" stroke-linecap="round" stroke-dasharray="7 6"/><path data-m="tip" d="M-6 -7L7 0L-6 7Z" fill="${NA}"/>`+['a0','a1','a2','a3','p0','p1','p2'].map((m,i)=>`<g data-m="${m}">${i<4?shaker(NA,'#8b96ab',22):shaker('#fffaf0',BR,22)}</g>`).join('')+`<g data-m="ball">${fb(0,0,8)}</g>`,
()=>f('M-120 -120H120V120H-120Z','#26415c')+f('M-60 -120L-106 10H-10ZM60 -120L106 10H10Z',PA,'opacity=".1"')+rep(4,j=>rep(17,i=>{const x=-112+i*14+(j%2)*7,y=-76+j*10,c=['#b4503c',TE,PA,'#e08c68','#3d6480'][(i*3+j*2)%5];return o(x,y,4.200,(i+j)%3?S1:S2)+f(`M${x-6} ${y+11}q0 -8 6 -8t6 8z`,c)}))+f('M-120 -36H120V-27H-120Z',PA)+rep(8,i=>f(`M${-112+i*30} -34h20v5h-20z`,i%2?BR:TE))+f('M-120 -27H120V120H-120Z',TE)+f('M-120 -14H120V2H-120ZM-120 22H120V44H-120Z','#3b8d84')+l('M-60 -27A60 30 0 0 0 60 -27',PA,2)
 +[[-84,-8],[-56,-16],[-30,-6],[34,-14],[60,-4],[86,-16],[-72,20],[-44,30],[52,26],[82,18]].map(([x,y],i)=>`<g data-m="t${i}">${`<ellipse cx="0" cy="17" rx="8" ry="2.500" fill="${DT}"/>`+l('M-2 8L-5 16M2 8L6 15',S1,3)+f('M-6 9V0q0 -6 6 -6t6 6V9z',BR)+f('M-6 6h12v5H-6z',PA)+o(0,-10,4.200,S2)}</g>`).join('')+`<g data-m="ball">${fb(0,0,5.500)}</g>`
 +f('M-32 -8Q-29 -30 0 -30T32 -8L44 100H-44Z',NA)+f('M10 -29Q29 -26 32 -8L44 100H18L15 0Z','#17203a')+l('M0 0V80M-20 34Q-24 60 -26 90M22 34Q26 60 28 90','#43547c',1.800)+l('M-30 -2Q-46 24 -34 48',NA,16)+f('M-32 44l14 -5v7l-12 5z','#43547c')
 +`<g data-m="arm">${l('M0 0L28 -22L50 -40',NA,16)}${l('M6 -9L30 -28','#43547c',1.500)}${o(55,-44,6.500,S1)}${l('M57 -46L69 -55',S1,5)}</g>`+o(0,-46,16,S2)+f('M-18 -44Q-21 -70 0 -70T18 -44Q16 -35 10 -31H-10Q-16 -35 -18 -44Z','#dcd5c6')+l('M-9 -60q-3 12 0 25M0 -65v32M9 -60q3 12 0 25','#a9a294',1.600)+f('M-20 -36H20L24 -22Q0 -14 -25 -22Z',BR)+f('M-13 -36h8l1 16 -8 -1zM5 -36h8l2 14 -9 1z',PA)+`<g class="sway">${f('M-19 -28Q-40 -34 -52 -21L-61 -27 -63 -10 -47 -8Q-35 -19 -18 -17Z',BR)}${f('M-42 -28l8 -2 1 13 -8 4z',PA)}</g>`];
function badge(k,set,small,cls=''){const i='b'+uid++,nm=N[set][k],W=Math.min(98,Math.max(70,nm.length*6.300+16)),fs=Math.min(25,W*2/nm.length*1.62),dark=RIB[k]===PA,R=(s,at)=>`<path d="${SHP[k]}" transform="scale(${s})" ${at}/>`;
 return`<svg class="${cls}" viewBox="-126 -126 252 258" role="img" aria-label="${nm} badge"><defs><clipPath id="${i}">${R(.865,'')}</clipPath>${small?'':`<filter id="${i}g" x="-126" y="-126" width="252" height="256" filterUnits="userSpaceOnUse"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="2" seed="${k+3}"/><feColorMatrix values="0 0 0 0 .97  0 0 0 0 .92  0 0 0 0 .82  0 0 0 9 -5.500"/><feComposite in2="SourceGraphic" operator="in"/></filter>`}</defs>
 <g transform="translate(0 5)">${R(1.045,`fill="${NA}" opacity=".3"`)}</g>${R(1.045,`fill="${PA}"`)}${small?'':R(1.026,`fill="none" stroke="#d6bf92" stroke-width="4.600" stroke-linejoin="round" stroke-dasharray=".9 1.500"`)}${R(1.005,`fill="${COL[k]}"`)}${R(.945,`fill="none" stroke="${PA}" stroke-width="1.700" stroke-dasharray="4.500 3.500" opacity=".9"`)}${R(.89,`fill="${PA}"`)}
 <g clip-path="url(#${i})"><g class="scene">${SC[k]().replaceAll('CLIP',i+'e')}</g>${R(.865,`fill="none" stroke="${NA}" stroke-width="7" opacity=".2"`)}<path d="${SHP[k]}" transform="translate(0 5) scale(.9)" fill="none" stroke="${NA}" stroke-width="12" opacity=".16"/></g>
 <g transform="translate(0 57)"><g class="rib">${f(`M${-W+2} 9Q0 18 ${W-2} 9V37Q0 47 ${-W+2} 37Z`,NA,'opacity=".28"')}${f(`M${-W+4} 8L${-W-15} 12 ${-W-7} 26 ${-W-15} 42 ${-W+12} 38ZM${W-4} 8L${W+15} 12 ${W+7} 26 ${W+15} 42 ${W-12} 38Z`,dark?'#cdb98f':'#8f2d20',`stroke="${dark?NA:PA}" stroke-width="2" stroke-linejoin="round"`).replaceAll('#8f2d20',RIB[k]===NA?'#0f1830':'#8f2d20')}${f(`M${-W} 0Q0 9 ${W} 0V33Q0 42 ${-W} 33Z`,RIB[k],`stroke="${dark?NA:PA}" stroke-width="2.200" stroke-linejoin="round"`)}${small?'':`<path d="M${-W+5} 4.500Q0 13 ${W-5} 4.500M${-W+5} 29.500Q0 38 ${W-5} 29.500" fill="none" stroke="${dark?NA:PA}" stroke-width="1" stroke-dasharray="3.500 2.800" opacity=".7"/>`}<path id="${i}t" d="M${-W} ${15+fs*.33}Q0 ${24+fs*.33} ${W} ${15+fs*.33}" fill="none"/><text text-anchor="middle" font-family="Shrikhand,Georgia,serif" font-size="${fs.toFixed(1)}" fill="${dark?NA:PA}"><textPath href="#${i}t" startOffset="50%">${nm}</textPath></text></g></g>
 ${small?'':R(1.045,`fill="#fff" filter="url(#${i}g)" opacity=".26"`)}</svg>`}
/* every scene acts out its idea */
const run=t=>[Math.sin(t*.62)*62,-12+Math.sin(t*.93+.6)*36],D0=[[-66,-50],[-22,-56],[26,-52],[68,-44],[-84,-6],[-38,-14],[8,-12],[50,-4],[86,8],[-60,30],[-10,28],[36,34],[74,46],[-88,54]],P0=[[-84,-8],[-56,-16],[-30,-6],[34,-14],[60,-4],[86,-16],[-72,20],[-44,30],[52,26],[82,18]];
const lerp2=(a,b,u)=>a+(b-a)*u;
function tick(k,root,t){const M=root._m||(root._m=Object.fromEntries([...root.querySelectorAll('[data-m]')].filter(e=>e.dataset.m!=='turn').map(e=>[e.dataset.m,e]))),tr=(m,v)=>M[m].setAttribute('transform',v);
const P=(m,d)=>M[m].setAttribute('d',d);
 if(k===0){const c=t%6.500,up=ez(cl((c-.5)/.7))*(1-ez(cl((c-5.300)/.6))),wob=up*Math.sin(t*7)*.5,u=9*(1-up)-1+wob,look=Math.sin(t*.97)*up;
  /* feet stay on the crate, heels lift, everything above rises */
  const hy=40-up*10;[-10,12].forEach((x,i)=>{tr('sh'+i,`translate(${x} ${hy})`);P('so'+i,`M${x-6} ${hy}H${x+6}L${x+4.500} 41H${x-4.500}Z`)});P('legs',`M-9 ${8+u}L-10.500 ${19+u*.6}L-10 ${hy-12}M11 ${8+u}L12.500 ${19+u*.6}L12 ${hy-12}`);P('sox',`M-10 ${hy-15}V${hy-11}M12 ${hy-15}V${hy-11}`);
  tr('kid',`translate(0 ${u})`);tr('top',`translate(0 ${u})`);tr('head',`translate(${look*2.500} ${u}) rotate(${look*9} 1 -40)`);P('arms',`M-14 ${-28+u}L-34 ${-15+u*.4}M16 ${-28+u}L36 ${-15+u*.4}`);P('fore',`M-34 ${-16+u*.4}L-28 -33M36 ${-16+u*.4}L30 -33`);
  tr('tail',`rotate(${Math.sin(t*11)*(8+up*12)})`);tr('dog',`rotate(${-4+up*7+Math.sin(t*1.300)*2} -4 -26)`);
  const q=(Math.sin(t*.97-.35)+1)/2,bx=-84+q*168;tr('ball',`translate(${bx} ${-60-Math.sin(q*Math.PI)*32}) rotate(${bx*5})`);[[-70],[-46],[-30],[30],[50],[78]].forEach(([x],i)=>tr('g'+i,`translate(${x+Math.sin(t*.97-.6+i*.3)*9} ${-48+(i%3)*2-Math.abs(Math.sin(t*7+i))*1.300})`))}
 if(k===1){const c=t%8,go=ez(cl((c-3.100)/1.100)),bk=ez(cl((c-6.300)/1.100)),has=go*(1-bk),turn=ez(cl((c-3.900)/.9))*(1-bk),w=(1-cl((c-3.500)/.4))+cl((c-7.300)/.4),cx=-44+turn*17,cy=44;
  const fig=(m,x,y,s,p,A,face,arm)=>{tr(m,`translate(${x.toFixed(1)} ${(y-Math.abs(Math.sin(p))*2.500*A).toFixed(1)}) scale(${s*face} ${s})`);M[m+'o'].setAttribute('cx',x+4);M[m+'o'].setAttribute('cy',y+1);[[1,p,-3.500],[2,p+Math.PI,3.500]].forEach(([n,q,h])=>{const fx=h+Math.sin(q)*9*A,fy=-2-Math.max(0,Math.cos(q))*7*A,kx=(h+fx)/2+2.500*A,ky=-11-Math.max(0,Math.cos(q))*3*A;P(m+'l'+n,`M${h} -18L${kx} ${ky}L${fx} ${fy}`);P(m+'s'+n,`M${(kx+fx*2)/3} ${(ky+fy*2)/3}L${fx} ${fy}`);P(m+'f'+n,`M${fx} ${fy+1}h4.500`)});const h1=arm||[-8-Math.sin(p)*7*A,-25-Math.cos(p)*3*A],h2=[9+Math.sin(p)*7*A,-26];const e=[(-6.500+h1[0])/2-(arm?1:3),(-39+h1[1])/2];P(m+'a1',`M-6.500 -39L${e}L${h1}`);P(m+'u1',`M-6.500 -39L${(-6.500+e[0])/2} ${(-39+e[1])/2}`);P(m+'a2',`M6.500 -39L${(6.500+h2[0])/2+3} ${(-39+h2[1])/2}L${h2}`)};
  [[-27,-13],[-9,-19],[11,-17],[27,-9],[-20,5],[17,9]].forEach(([x,y],i)=>{const face=turn>.5?1:x>0?-1:1;fig('k'+i,cx+x+Math.sin(t*5.300+i*2.100)*2.600,cy+y+Math.sin(t*4.100+i)*1.200,1.020,t*10+i*1.300,.75,face)});
  const wv=Math.sin(t*9)*4*w,jg=t*5.200;fig('red',48,51,1.330,has>.9?jg:0,has>.9?.45:.12,-1,[lerp2(-9,-14+wv,w),lerp2(-26,-66,w)]);
  const inb=[cx-2+Math.sin(t*6)*8,cy+3-Math.abs(Math.sin(t*7))*5],rd=[34,49-Math.abs(Math.sin(jg))*7],air=(u,A,B,h)=>[A[0]+(B[0]-A[0])*u,A[1]+(B[1]-A[1])*u-Math.sin(u*Math.PI)*h],g=bk>0?air(bk,rd,inb,54):go>0?air(go,inb,rd,58):inb,out=(go>0&&bk<1);tr('ball',`translate(${g[0].toFixed(1)} ${g[1].toFixed(1)}) rotate(${t*260})`);tr('in',`translate(${inb[0]} ${inb[1]}) rotate(${t*260})`);M.ball.setAttribute('opacity',out?1:0);M.in.setAttribute('opacity',out?0:1);
  tr('cal',`translate(56 -47) scale(${.9+.15*Math.sin(t*9)})`);M.cal.setAttribute('opacity',w>.9?1:0);for(let i=0;i<7;i++){const u=(t*.9+i/7)%1;tr('p'+i,`translate(${cx-36+i*12+(i-3)*u*5} ${cy+7-u*13}) scale(${.4+u*.8})`);M['p'+i].setAttribute('opacity',.75*(1-u))}}
 if(k===2){const s=(1-Math.cos(t*1.35))/2,e=ez(s),g=46-e*27,q=cl((e-.9)*10);for(let i=0;i<4;i++)tr('b'+i,`translate(0 ${-g+[0,3,-2,2][i]*(1-e)}) scale(.92)`);tr('ball',`rotate(${Math.sin(t*1.35)*40}) scale(${1-q*.05})`);const c=(t*1.35)%T,h=cl((c-Math.PI*.82)/1.5);for(let i=0;i<14;i++){const a=i*T/14+.2,r=18+h*(42+(i%4)*9);tr('s'+i,`translate(${Math.cos(a)*r} ${Math.sin(a)*r})`);M['s'+i].setAttribute('opacity',h>0&&h<1?1-h:0)}}
 if(k===3){const c=t%9,a=ez(cl((c-.6)/1.5)),w=cl((c-2.300)/1.500),g=ez(cl((c-4.100)/1.300)),z=1-ez(cl((c-8.100)/.8)),mix=(p,q)=>[p[0]+(q[0]-p[0])*a*z,p[1]+(q[1]-p[1])*a*z],pos={a0:mix([-24,-46],[-66,-18]),a1:mix([34,-22],[-20,-26]),a2:mix([-54,6],[30,-26]),a3:mix([10,-2],[72,-3]),p0:mix([64,24],[-50,34]),p1:mix([-18,36],[4,42]),p2:mix([-78,-28],[60,30])},from=[4,44],to=[6,-62],pt=u=>{const m=[14,-10];return[(1-u)**2*from[0]+2*u*(1-u)*m[0]+u*u*to[0],(1-u)**2*from[1]+2*u*(1-u)*m[1]+u*u*to[1]]};for(const m in pos)tr(m,`translate(${pos[m][0].toFixed(1)} ${pos[m][1].toFixed(1)})`);const n=w*z,L=Array.from({length:21},(_,i)=>pt(.16+i/20*.84*n));M.way.setAttribute('d',n>.02?L.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(''):'');const e=L[20],d=L[18];tr('tip',`translate(${e[0]} ${e[1]}) rotate(${Math.atan2(e[1]-d[1],e[0]-d[0])*57.3||0})`);M.tip.setAttribute('opacity',n>.3?1:0);const b=pt(g*z),hop=Math.sin(Math.PI*g)*4;tr('ball',`translate(${b[0]+(1-g*z)*19} ${b[1]-hop}) rotate(${g*500})`)}
 if(k===4){const s=Math.sin(t*.85),e=Math.sign(s)*ez(cl(Math.abs(s)*1.25)),lag=Math.sin(t*.85-.35);tr('arm',`translate(${22*1} -10) rotate(${-28+e*30}) scale(.86)`);P0.forEach(([x,y],i)=>{const r=Math.sin(t*9+i*1.7);tr('t'+i,`translate(${(x+lag*9).toFixed(1)} ${(y+lag*6+r*.9).toFixed(1)}) rotate(${(lag>0?1:-1)*Math.abs(Math.cos(t*.85-.35))*9*(Math.cos(t*.85-.35)*lag>0?1:-1)})`)});tr('ball',`translate(${lag*46+(lag>0?18:-18)} ${10+Math.abs(Math.sin(t*3))*-3}) rotate(${lag*300})`)}}
const START=[2.2,1.2,1.7,5.6,1.3];
return{badge,tick,START,NAME:N[0],SAY,OPENS:RW}})();
/* The challenge that ends each level, and its badge. Ten slots with two situations each: a second try shows the ten not seen yet.
   Kept in pt-learn, the same place as the rest of the course: badges {level: time}, t1 {ids, res}, seen1 [ids] (t2, seen2...), done {lesson: 1}.
   Level 4 is different: its ten are one team, looked at in order (cases names the teams), and each answer adds a line to the reader's notes.
   Level 5 is one match against a real manager. The reader's three instructions (later: true) are locked in unmarked, with null in res, and marked when the match shows them.
   FINAL has every way the match can go (tools/build_final.mjs). The last two questions are written here, because they depend on it.
   A new level needs its questions in QS, an entry in LEVELS and a line in WHY for each lesson. */
const openPage=(()=>{
const LEVELS={
1:{can:'follow a match without just following the ball.',opens:'Goals with the ball taken out of the picture. You work out where it is from everybody else.',next:'Level 2, Understand the principles'},
2:{can:'spot who’s free, and say how they got there.',opens:'Six teams, each with something wrong. You find it and you fix it.',next:'Level 3, Master the phases'},
3:{can:'tell when a team should press, when it should wait, and what to do once the ball is won.',opens:'Beat a manager with one rule against you, such as no crosses or a tired front line.',next:'Level 4, Decode the systems'},
4:{can:'work out what a team is trying to do, and where it will come apart.',opens:'You get the shape and nothing else. You name the manager.',next:'Level 5, Think like a manager',cases:{a:'Canal Street',b:'Hilltop'},
 about:['One team, and nobody at the table has seen them before. You get ten looks at them: a few clips, a few numbers, and the shape they play in. Work out what they’re trying to do, and where it comes apart.','If you miss, you get a different team next time. Both teams are made up.'],card:'One team you’ve never seen, and ten looks at them.'},
5:{can:'build a plan, change it during a match and explain why.',opens:'Your own page, next to the thirty-six managers on the site. Your shape, your plan, your name at the top.',cases:{a:'Aston Villa',b:'Chelsea'},
 about:['One match, and you’re the manager. Scout a real team, choose your shape, give three instructions, and see what they do on Saturday. Then say honestly why it went the way it did.','You can lose the match and still win the badge. The team is real, the moves are drawn by us, and the result comes from the same rules as Build your tactics.'],card:'One match, and you’re the manager.'}};
const BUILD='/build-your-tactics/?t=';
const PASS=8,KEY='pt-learn';let kept={};
const load=()=>{try{return JSON.parse(localStorage.getItem(KEY))||kept}catch{return kept}};
const save=f=>{kept=load();f(kept);try{localStorage.setItem(KEY,JSON.stringify(kept))}catch{/* private window: it works until the page is closed */}};
const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
let N=1;const LV=()=>LEVELS[N],my=p=>p['t'+N],seenOf=p=>p['seen'+N]||[],BN=()=>Badges.NAME[N-1];
const nameOf=k=>TITLES[k][0],num2=['None','One','Two','Three','Four','Five','Six','Seven','Eight','Nine','Ten'];
const team=ids=>LV().cases?.[ids[0].slice(-1)];
function deal(){const seen=seenOf(load()),Q=QS[N];if(LV().cases){const all=Object.keys(LV().cases),fresh=all.filter(c=>!seen.some(i=>i.endsWith(c))),last=my(load())?.ids[0].slice(-1),c=mix(fresh.length?fresh:all.filter(c=>c!==last))[0];return Q.filter(q=>q.id.endsWith(c)).map(q=>q.id)}
 const ids=[...new Set(Q.map(q=>parseInt(q.id)))].map(n=>{const two=Q.filter(q=>parseInt(q.id)===n),fresh=two.filter(q=>!seen.includes(q.id));return mix(fresh.length?fresh:two)[0].id});return mix(ids)}

/* a badge on the page; the big ones move while they can be seen */
let moving=[];
function pin(h,k,{small,off,earn,move}={}){h.classList.add('bdg');h.classList.toggle('off',!!off);h.innerHTML=Badges.badge(k,0,small,earn&&!reduce?'earn':small==='tiny'?'tiny':'');const e=h.firstElementChild,t0=performance.now()/1000-(earn?0:Badges.START[k]);Badges.tick(k,e,Badges.START[k]);if(move&&!off&&!reduce)moving.push({h,k,e,t0});return e}
let ticking=false;const spin=now=>{moving=moving.filter(m=>m.h.isConnected&&m.h.firstElementChild===m.e&&m.h.offsetParent);if(!moving.length){ticking=false;return}moving.forEach(m=>Badges.tick(m.k,m.e,Math.max(0,now/1000-m.t0)));requestAnimationFrame(spin)};
const wake=()=>{if(!ticking&&moving.length){ticking=true;requestAnimationFrame(spin)}};

const TL=()=>document.querySelector(`main[data-k="level-${N}-challenge"]`).firstElementChild;let board1=null;
const page=(html,focus='h1')=>{if(board1){board1.stop();board1=null}TL().innerHTML=html;const f=TL().querySelector(focus);if(f&&page.used){f.tabIndex=-1;f.focus({preventScroll:true});scrollTo(0,0)}page.used=true};

/* scroll just far enough to see the next button, above the phone's tab bar, without losing the start of the answer */
const reach=(nx,out)=>{const low=innerHeight-(document.querySelector('.tabbar')?.offsetHeight||0),e=nx.getBoundingClientRect().bottom;if(e>low-12)scrollBy({top:Math.min(e-low+20,out.getBoundingClientRect().top-90),behavior:reduce?'auto':'smooth'})};
function intro(){const p=load(),won=p.badges?.[N],on=my(p)&&my(p).res.length<10;
 page(`<div class="sheet"><div class="t-in"><div><h1>The Level ${N} challenge</h1>${LV().cases?`<p>${LV().about[0]}</p><p>Get eight right and the ${BN()} badge is yours. There is no clock. ${LV().about[1]}</p>`:`<p>Ten new moments, drawn for this challenge. ${N>1?'Some you watch first, and in some you move a player yourself.':'Look at each one and decide.'} Get eight right and the ${BN()} badge is yours.</p><p>There is no clock. If you miss, you get ten different ones next time.</p>`}<button type="button" class="big">${on?`Carry on from ${my(p).res.length+1} of 10`:won?'Play it again':'Start'}</button></div><div></div></div></div>`);
 pin(TL().querySelector('.t-in').lastElementChild,N-1,{off:!won,move:true});wake();
 TL().querySelector('.big').onclick=()=>{if(!on)begin();else ask1()}}
const begin=()=>{save(p=>{p['t'+N]={ids:deal(),res:[],picks:{},luck:[Math.random(),Math.random()]}});ask1()};

/* the numbers from one match, and the notes the reader has made on the team */
const table=q=>`<table class="t-nums"><thead><tr><td></td><th scope="col">${esc(q.who2)}</th><th scope="col">The others</th></tr></thead><tbody>${q.nums.map(([k,a,b])=>`<tr><th scope="row">${esc(k)}</th><td>${esc(a)}</td><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`;
const notes=(ids,r=my(load()))=>`<dl>${ids.map(i=>noteOf(QS[N].find(x=>x.id===i),r)).map(([a,b])=>`<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>`;
const noteOf=(q,r)=>q.later?[q.note[0],q.opts[r.picks[parseInt(q.id)]][0]+'.']:q.review?[q.note[0],review(q,r).keep]:q.note;

/* Level 5: the match. Chances come from FINAL, and two numbers kept from the start turn them into goals, so the score stays the same after a reload */
const goals=(x,u)=>{let k=0,p=Math.exp(-x),sum=p;while(u>sum&&k<5){k++;p*=x/k;sum+=p}return k};
const sign=v=>(v<0?'−':'+')+Math.abs(v).toFixed(2);
function game(r){const c=r.ids[0].slice(-1),[you,them,a,b,d,code]=FINAL[c][[5,6,7,8].map(n=>r.picks[n]).join('')],g=[goals(you,r.luck[0]),goals(them,r.luck[1])],gap=you-them;
 return{who:LEVELS[5].cases[c],you,them,code,g,worth:[a,b,d],best:gap>.12?1:gap<-.12?-1:0,res:Math.sign(g[0]-g[1])}}
const sheet=(m,all)=>`<p class="t-score"><span>You</span><b>${m.g[0]}<i>–</i>${m.g[1]}</b><span>${m.who}</span></p><table class="t-nums"><thead><tr><td></td><th scope="col">You</th><th scope="col">${m.who}</th></tr></thead><tbody><tr><th scope="row">Chances (xG)</th><td>${m.you.toFixed(2)}</td><td>${m.them.toFixed(2)}</td></tr></tbody></table>
 ${all?`<table class="t-nums t-worth"><thead><tr><th scope="col">What each instruction was worth</th><th scope="col">In goals</th></tr></thead><tbody>${all.map((n,i)=>`<tr><th scope="row">${esc(n)}</th><td>${sign(m.worth[i])}</td></tr>`).join('')}</tbody></table><p class="t-key">Compared with the other two things you could have said. Plus helped you, minus hurt you.</p>`:''}`;
/* the last two questions; the right answer always comes first here, and the page mixes them */
function review(q,r){const m=game(r),three=[5,6,7].map(n=>QS[N].find(x=>x.id===n+q.id.slice(-1))),end=`Full time: ${m.g.join('–')}.`;
 if(q.review==='why'){const w=m.worth,top=m.best>0?Math.max(...w):m.best<0?Math.min(...w):w.reduce((a,b)=>Math.abs(b)>Math.abs(a)?b:a),look=['the lowest number','the number furthest from zero','the highest number'][m.best+1],did=i=>three[i].opts[r.picks[5+i]][4],name=three.map(x=>x.note[1]);
  const mine=[0,1,2].map(i=>[did(i)+'.',w[i]===top?2:0,w[i]===top?`“${name[i]}” was worth ${sign(top)}, and that’s ${look}. ${top>0?'It’s the first thing to keep.':'It’s the first thing to look at on Monday.'}`:`“${name[i]}” was worth ${sign(w[i])}. You’re looking for ${look}.`]).sort((a,b)=>b[1]-a[1]);
  return{...q,q:`${end} ${m.best>0?'You made the better chances. What helped you most?':m.best<0?'They made the better chances. What hurt you most?':'The chances were about even. What made the biggest difference, good or bad?'}`,side:sheet(m,name),keep:mine[0][0],
   opts:[...mine,m.res>0?['Nothing special. We won, and that’s what counts.',0,'The score says who won. It doesn’t say why, and next week you’ll need the why.']:['Nothing in the plan. It was just bad luck.',0,'Luck decides which chances go in. It has much less to say about who gets them.']]}}
 const won=m.res>0,lost=m.res<0,all=['Change all three, so that they can’t prepare for us.',0,'You’d throw away what helped, together with what didn’t. And you’d never find out which was which.'];
 const opts=m.best>0?[['Keep most of the plan. We made the better chances.',2,`${won?'You won, but that isn’t the reason.':lost?'You lost, and it was still a good plan.':'A draw feels like nothing, but look at the chances.'} Make better chances than them every week, and most weeks it ends well.`],won?['Keep the plan, because we won.',0,'The right thing to do, for the wrong reason. One day you’ll win with a bad plan, and you’ll keep that one too.']:['Throw the plan away, because we didn’t win.',0,'You made the better chances. If you throw away every plan that doesn’t win once, you’ll run out of plans by Christmas.'],all]
  :m.best<0?[['Change what hurt us most. They made the better chances.',2,`${won?'You won, and it’s hard to be strict on a day like that. But they had the better chances.':'It isn’t the score that tells you, it’s the chances.'} Begin with the instruction that cost the most.`],won?['Change nothing, because we won.',0,'It would be nice. But they made the better chances, and next time they might take them.']:['Change nothing. We were unlucky.',0,'If you’d had the better chances, yes. You didn’t, so this time the luck isn’t the story.'],all]
  :[['Keep what helped, and work on the weakest part.',2,`The chances were about even, so ${won?'you won a match that could have gone either way':lost?'you lost a match that could have gone either way':'a draw is a fair story'}. Small things will decide the next one.`],won?['Change nothing. We were clearly better.',0,'The score was better. The chances were about the same, so don’t get too comfortable.']:lost?['Start again. They were clearly better.',0,'The score was better. The chances were about the same, so there’s no need to begin from nothing.']:['Nothing to learn here. A draw is a draw.',0,'There are three numbers next to your three instructions, and they aren’t all the same.'],all];
 return{...q,q:`${end} Next month you play ${m.who} again. What do you do with the plan?`,side:sheet(m,three.map(x=>x.note[1])),keep:opts[0][0],opts}}
/* an instruction, played out on the board and then marked */
function match(n){const r=my(load()),q=QS[N].find(x=>x.id===r.ids[n]),x=q.opts[r.picks[n+1]],ok=x[1]===2,last=r.res.indexOf(null,n+1)<0;
 page(`<div class="sheet"><div class="t-top"><span>${team(r.ids)}, minute ${q.minute}</span>${pips(r,n)}</div><div class="t-q"><h2>You said: ${esc(x[0][0].toLowerCase()+x[0].slice(1))}.</h2><div class="t-bd"><div></div><p class="t-key">${esc(q.board.key)}</p><p class="t-say" aria-live="polite"></p></div><div class="t-a"><div class="t-ch"><p class="t-hint">Watch what happens.</p></div><div class="t-out" aria-live="polite"></div></div></div></div>`,'h2');
 const b=board1=new Board(TL().querySelector('.t-bd').firstElementChild,q.board,{max:innerWidth<=760?innerHeight*.42:470}),cap=TL().querySelector('.t-say'),out=TL().querySelector('.t-out');
 (async()=>{await wait(reduce?0:900);if(board1!==b||!await b.play(run(q.board,x[3]).slice(1),t=>{cap.textContent=t})||board1!==b)return;TL().querySelector('.t-ch').innerHTML='';TL().querySelectorAll('.t-pips i')[n].className=ok?'y':'n';
  out.innerHTML=`<div class="t-why${ok?'':' n'}"><b>${ok?'Yes.':'Not this time.'}</b><p>${esc(x[2])}</p>${ok?'':`<p><b>What would have worked.</b> ${esc(q.opts.find(o=>o[1]===2)[0])}. ${esc(q.because)}</p>`}</div><button type="button" class="big">Play on</button>`;
  const nx=out.querySelector('.big');nx.onclick=()=>{save(p=>{my(p).res[n]=ok?1:0});ask1()};nx.focus({preventScroll:true});reach(nx,out)})()}
const pips=(r,n)=>`<span class="t-pips" role="img" aria-label="${r.res.filter(Boolean).length} right so far">${r.ids.map((_,i)=>`<i class="${i<r.res.length&&r.res[i]!==null?(r.res[i]?'y':'n'):i===n?'now':i<r.res.length?'set':''}"></i>`).join('')}</span>`;
function ask1(){const run1=my(load()),n=run1.res.length,q0=QS[N].find(x=>x.id===run1.ids[n]),due=run1.res.indexOf(null);if(!q0)return intro();
 if(due>=0&&!q0.later)return match(due);const q=q0.review?review(q0,run1):q0;
 const tap=q.type==='tap',zone=q.type==='zone',sc=q.board,st0=sc&&(q.watch?run(sc,q.watch).pop():start(sc));
 page(`<div class="sheet"><div class="t-top"><span>${team(run1.ids)?team(run1.ids)+', ':''}${n+1} of 10</span>${pips(run1,n)}</div>
 <div class="t-q${sc||q.nums||q.squad||q.side?'':' solo'}"><h2>${esc(q.q)}</h2>${sc?`<div class="t-bd"><div></div><p class="t-key">${esc(sc.key||'You are green, and you attack this way →')}</p>${q.watch?'<p class="t-say" aria-live="polite"></p>':''}</div>`:q.nums?`<div class="t-bd">${table(q)}</div>`:q.squad?`<div class="t-bd"><table class="t-nums t-squad"><tbody>${q.squad.map(([a,b])=>`<tr><th scope="row">${esc(a)}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div>`:q.side?`<div class="t-bd">${q.side}</div>`:''}<div class="t-a"><div class="t-ch"></div><div class="t-out" aria-live="polite"></div></div></div>${n&&q.note?`<details class="t-notes"><summary>Your notes so far</summary>${notes(run1.ids.slice(0,n))}</details>`:''}</div>`,'h2');
 const box=TL().querySelector('.t-ch'),out=TL().querySelector('.t-out');let b=null,over=false;
 if(sc){b=board1=new Board(TL().querySelector('.t-bd').firstElementChild,sc,{max:innerWidth<=760?innerHeight*.42:470})}
 const finish=(ok,why,best)=>{over=true;TL().querySelector('.t-again')?.remove();save(p=>{my(p).res.push(ok?1:0);p['seen'+N]=[...new Set([...seenOf(p),q.id])]});
  const pip=TL().querySelectorAll('.t-pips i')[n];pip.className=ok?'y':'n';
  out.innerHTML=`<div class="t-why${ok?'':' n'}"><b>${ok?'Yes.':'Not this time.'}</b><p>${esc(why)}</p>${best?`<p>${best}</p>`:''}${q.note?`<p class="t-note"><b>In your notes</b>${esc(noteOf(q,my(load()))[1])}</p>`:''}</div><button type="button" class="big">${n===9?'See how you did':'Next'}</button>`;
  const nx=out.querySelector('.big');nx.onclick=()=>n===9?result():ask1();nx.focus({preventScroll:true});
  reach(nx,out)};
 const play=(st,list,say)=>{const go=b;setTimeout(()=>{if(board1===go){go.clear();go.play(run(null,list,st).slice(1),t=>{if(say)TL().querySelector('.t-say').textContent=t})}},reduce?0:900)};
 const answers=()=>{if(zone){box.innerHTML='<p class="t-hint">Tap one of the fifteen parts of the pitch.</p>';const right=Object.keys(q.right)[0];
  b.tapZones(k=>{if(over)return;const ok=k===right;b.markCell(right,'yes');if(!ok)b.markCell(k,'no');b.gh.onclick=b.gh.onkeydown=null;b.gh.querySelectorAll('.cb-cell').forEach(e=>e.removeAttribute('tabindex'));finish(ok,ok?q.right[right][1]:q.wrong[k]||q.wrong[''],ok?'':'<b>It was here.</b> '+esc(q.right[right][1]))})}
 else if(tap){const ids=q.opts.map(x=>x.on),label=i=>sc.T[i][2],best=q.opts.find(x=>x.ok===2);box.innerHTML='<p class="t-hint">Tap the player on the board, or choose here.</p><div class="t-ids">'+ids.map(i=>btn(i,label(i))).join('')+'</div>';
  const pick=k=>{if(over)return;const x=q.opts.find(x=>x.on===k),ok=x.ok===2;box.querySelectorAll('button').forEach(e=>{e.disabled=true;e.classList.toggle('right',e.dataset.b===best.on);e.classList.toggle('wrong',!ok&&e.dataset.b===k)});
   b.gh.onclick=b.gh.onkeydown=null;b.gh.querySelectorAll('[data-k]').forEach(e=>{e.removeAttribute('tabindex');e.classList.toggle('yes',e.dataset.k===best.on);e.classList.toggle('no',!ok&&e.dataset.k===k)});
   finish(ok,x.why,ok?'':`<b>It was the ${esc(label(best.on))}.</b> ${esc(best.why)}`.replace(/It was the ([A-D])\./,'It was $1.'));
   const pl=x.play||best.play;if(pl)play(st0,pl)};
  b.tapPlayers(ids,pick);on(box,pick)}
 else if(q.type==='drag'){const who=sc.T[q.who][2],best=q.spots.find(x=>x.ok===2),at=(st,p)=>({...st,P:{...st.P,[q.who]:{...st.P[q.who],p}}});
  box.innerHTML=`<p class="t-hint">Drag the ${esc(who)}, tap where they should go, or use the arrow keys.</p><div class="t-ids"><button type="button" disabled>Put them here</button></div>`;
  const go=box.querySelector('button'),d=b.drag(q.who,()=>{go.disabled=false});
  go.onclick=()=>{if(over)return;const s=spotFor(q.spots,d.at),ok=!!s&&s.ok===2,held=b.st;d.stop();go.disabled=true;go.hidden=true;
   finish(ok,s?s.why:q.miss,ok?'':'<b>Here is a good place.</b> '+esc(best.why));
   if(ok){if(s.play)play(held,s.play)}else{const me=b;setTimeout(async()=>{if(board1!==me)return;const st={...at(held,best.at),arrows:[[held.P[q.who].p,best.at,'run',q.who]],ghosts:[held.P[q.who].p],n:1};if(await me.to(st)&&best.play)play({...st,arrows:[],ghosts:[]},best.play)},reduce?0:1100)}}}
 else{const order=mix(q.opts.map((_,i)=>i));box.innerHTML='<div class="t-opts">'+order.map(i=>btn(i,esc(q.opts[i][0]))).join('')+'</div>';
  on(box,k=>{if(over)return;if(LV().cases)save(p=>{(my(p).picks??={})[parseInt(q.id)]=+k});
   if(q.later){over=true;save(p=>{my(p).res.push(null);p['seen'+N]=[...new Set([...seenOf(p),q.id])]});box.querySelectorAll('button').forEach(e=>{e.disabled=true;e.classList.toggle('kept',e.dataset.b===k)});TL().querySelectorAll('.t-pips i')[n].className='set';
    out.innerHTML=`<p class="t-lock">${['That’s one. Two to go.','That’s two. One to go.','That’s your team talk. Now you’ll see if it was a good one.'][n-4]}</p><button type="button" class="big">${n===6?'Kick off':'Next'}</button>`;const nx=out.querySelector('.big');nx.onclick=ask1;nx.focus({preventScroll:true});reach(nx,out);return}
   const x=q.opts[k],ok=x[1]===2,bi=q.opts.findIndex(o=>o[1]===2);box.querySelectorAll('button').forEach(e=>{e.disabled=true;e.classList.toggle('right',+e.dataset.b===bi);e.classList.toggle('wrong',!ok&&e.dataset.b===k)});finish(ok,x[2],ok?'':'<b>The better answer.</b> '+esc((q.board&&q.opts[bi][3]||q.review?q.opts[bi][0].replace(/\.?$/,'. '):'')+q.opts[bi][2]));if(sc&&x[3])play(st0,x[3],true)})}};
 if(!q.watch)return answers();
 /* watch first, answer afterwards */
 const cap=TL().querySelector('.t-say'),show=async()=>{const me=b;b.clear();b.show(start(sc));cap.textContent='Watch…';await wait(900);if(board1!==me)return;return me.play(run(sc,q.watch).slice(1),t=>{cap.textContent=t})};
 box.innerHTML='<p class="t-hint">Watch it first. Then you can answer.</p>';
 show().then(done=>{if(!done||board1!==b)return;answers();const again=document.createElement('button');again.type='button';again.className='t-again';again.textContent='Watch again';cap.after(again);
  again.onclick=async()=>{if(over)return;again.disabled=true;const on=b.gh.innerHTML&&tap;await show();if(board1!==b)return;again.disabled=over;if(on&&!over)b.tapPlayers(q.opts.map(x=>x.on),k=>box.querySelector(`[data-b="${k}"]`).click())}})
}

const reread=ids=>{const by={};ids.forEach(i=>{const q=QS[N].find(x=>x.id===i);by[q.idea]=(by[q.idea]||0)+1});return '<ul>'+Object.keys(by).map(k=>`<li><a href="/course/${k}/">${esc(nameOf(k))}</a><span>${esc(nameOf.why[k])}</span></li>`).join('')+'</ul>'};
nameOf.why={'space-time-numbers':'Who has room, and where the extra player is.','pitch-map':'Naming a place on the pitch, whichever way a team is going.','centre-and-half-spaces':'The gap between defenders, and what opens when one of them leaves.','positions-and-roles':'Where a player starts, and the job they do from there.','reading-a-formation':'Counting the rows from the back.','why-the-shape-keeps-changing':'One team, two shapes, and the player who moves.','the-four-moments':'Who has just won it, who has just lost it, and what to do about it.','how-to-watch-a-match':'Looking where the ball isn’t.',
'make-the-pitch-big':'Standing far apart, so the defenders have to as well.','help-the-player-on-the-ball':'A clear straight line to the ball, and not too much company.','when-to-go-forward':'What a pass wins, and what it costs if it goes wrong.','press-delay-cover':'One goes to the ball, the next one waits behind.','compact-and-balanced':'Staying close together, and one eye on the far side.','offside-as-a-weapon':'Where the line is, and who decides.','more-better-placed-or-better':'The three ways to have the upper hand.','two-against-one':'Making one defender choose, and which way to run.','third-man':'Reaching the player you can’t pass to.','what-formations-give-and-cost':'Laying one shape over another, and counting.',
'the-spare-player':'Having one more than the players who press, keeper included.','through-around-or-over':'Three ways past a press, and how they stand tells you which.','between-the-lines':'The space behind their midfield, and how to be found in it.','overload-and-switch':'Crowd one side, then get the ball to the other in time.','breaking-a-low-block':'Moving a packed defence until somebody is late.','cutbacks-and-crosses':'Which last pass leads to the better shot.','high-mid-or-low':'Where the whole team defends, and what it gives away.','triggers-and-traps':'When to press, and which pass to block on the way.','man-or-zone':'Following a person, or guarding a place.','counter-press-or-drop':'Win it straight back, or get home.','rest-defence':'Who stays behind while the others attack.','the-counter-attack':'The first pass after you win it, and the runs around it.','attacking-set-plays':'Running one way so that somebody else is free.','defending-set-plays':'Who guards what, and where the ball lands next.',
'the-game-model':'The one idea behind everything a team does.','positional-play':'Players who keep their places, so the others have to spread out.','relational-play':'Players who go to the ball, and play off each other.','the-high-press':'What it wins you, and the room it leaves behind.','control-without-the-ball':'Deciding where the other side can’t go.','system-against-system':'Laying one shape over the other, to find who is left over.','shots-and-xg':'What the chances were worth, and what that can’t tell you.','choosing-the-right-number':'Asking the question first, then finding the number that answers it.','how-tactics-evolved':'What problem an idea was meant to solve.',
'build-around-your-players':'First the players, then the shape.','scout-the-opponent':'One strength, one weakness, and one pattern.','the-plan-and-plan-b':'Three instructions that fit these opponents.','change-the-match':'The smallest change that helps, and what it costs.','review-it-honestly':'Judging the decision apart from the score.'};
function result(){const r=my(load()),got=r.res.filter(Boolean).length,miss=r.ids.filter((_,i)=>!r.res[i]),first=!load().badges?.[N];
 if(got<PASS){const more=QS[N].some(q=>!seenOf(load()).includes(q.id));
  page(`<div class="sheet t-back"><h1>${num2[got]} out of ten</h1><p class="sub" style="border:0;padding:0;margin-bottom:26px">${got>=6?`Close. You need eight for the badge.`:'You need eight for the badge, and there is no hurry.'} ${LV().cases?(more?'The next team is a different one.':'You have now seen both teams, so you’ll meet one of them again.'):more?'The next ten are all new.':'You have now seen all twenty, so some will come round again.'}</p><h2>Worth another look first</h2>${reread(miss)}<button type="button" class="big">${LV().cases?(more?'Try a different team':'Try again'):more?'Try ten new ones':'Try again'}</button></div>`);
  TL().querySelector('.big').onclick=begin;return}
 if(first)save(p=>{p.badges={...(p.badges||{}),[N]:Date.now()}});won(true,got,miss);shelfBadges()}
const after=m=>`<p class="t-after">It finished ${m.g.join('–')}, with chances of ${m.you.toFixed(2)} to ${m.them.toFixed(2)}. ${m.res<0?'You lost, and you know why. That’s what the badge is for.':m.res>0?'You won, and you know why. The second part is the harder one.':'A draw, and you know why.'}</p>`;
function won(earn,got,miss){
 page(`<div class="won"><div></div><div><small>${num2[got]} out of ten. Badge earned.</small><h1>${BN()}</h1><p class="say2">${esc(Badges.SAY[N-1])}</p><p class="can"><b>You can now</b> ${LV().can}</p><button type="button">See it again</button></div></div>
 <div class="sheet">${LV().cases?`<div class="t-notes t-full"><h2>Your notes on ${team(my(load()).ids)}</h2>${notes(my(load()).ids)}${N===5?after(game(my(load()))):''}</div>`:''}<div class="t-two"><div><h2>What it opens: ${Badges.OPENS[N-1]}</h2><p>${LV().opens} It isn’t ready yet, and it will open here when it is.</p></div>${LV().next?`<div><h2>What’s next</h2><p>${LV().next}, and the ${Badges.NAME[N]} badge.${FIRST[N+1]?'':' It isn’t ready yet.'}</p>${FIRST[N+1]?`<p><a class="big" href="/course/${FIRST[N+1]}/">Go to Level ${N+1}</a></p>`:''}</div>`:`<div><h2>That was the last level</h2><p>Here is your plan, the way you finished the match. Open it in Build your tactics, change what you like, and try it on anybody you want.</p><p><a class="big" href="${BUILD}${game(my(load())).code}">Take your plan with you</a></p></div>`}</div>${miss.length?`<div class="t-back" style="margin-top:34px"><h2>The ${miss.length===1?'one':'two'} you missed</h2>${reread(miss)}</div>`:''}</div>`);
 const h=TL().querySelector('.won').firstElementChild,go=()=>{pin(h,N-1,{earn:true,move:true});wake()};go();TL().querySelector('.won button').onclick=go}

/* the lesson picker: the challenge card, all five badges, and which lessons have been read */
function shelfBadges(){if(!document.querySelector('.mine'))return;const p=load(),b=p.badges||{};
 document.querySelectorAll('.chal').forEach(c=>{const n=+c.dataset.lv,t=p['t'+n],L=LEVELS[n],name=Badges.NAME[n-1];pin(c.querySelector('[data-pin]'),n-1,{small:true,off:!b[n]});
 c.querySelector('h3').textContent=b[n]?name+', earned':`The Level ${n} challenge`;c.querySelector('p').textContent=b[n]?'You can '+L.can:L.cases?`${L.card} Get eight right and the ${name} badge is yours.`:`Ten new moments. Get eight right and the ${name} badge is yours.`;c.querySelector('.go2').textContent=b[n]?'See the challenge':t&&t.res.length&&t.res.length<10?'Carry on':'Take the challenge'});
 document.querySelector('.mine ul').innerHTML=Badges.NAME.map((n,k)=>`<li><div></div>${n}<small>${b[k+1]?'Earned':'Level '+(k+1)}</small></li>`).join('');document.querySelectorAll('.mine li>div').forEach((h,k)=>pin(h,k,{small:true,off:!b[k+1]}));
 document.querySelectorAll('.pick a[href]').forEach(a=>a.classList.toggle('done',!!(p.done||{})[a.pathname.split('/')[2]]))}
/* a lesson counts as read once the reader reaches its end */
const ends=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&scrollY>400){const k=e.target.closest('main').dataset.k;save(p=>{p.done={...(p.done||{}),[k]:1}});ends.unobserve(e.target)}}));
document.querySelectorAll('main[data-k] .next').forEach(e=>ends.observe(e));
return k=>{const m=k.match(/^level-(\d)-challenge$/);if(board1){board1.stop();board1=null}if(m){N=+m[1];page.used=false;intro()}else if(!k)shelfBadges()};
})();

/* on the website every lesson is its own page */
const here=document.querySelector('main').dataset.k,saved0=()=>{try{return JSON.parse(localStorage.getItem('pt-learn'))||{}}catch{return{}}};
/* one clear next step: the first lesson not read yet, or the challenge that closes the level */
const nextUp=()=>{const p=saved0(),done=p.done||{},won=p.badges||{},now=document.querySelector('.now');if(!now)return;let to=null;
 for(const[n,ks]of Object.entries(PAGE.LEVELS)){if(won[n])continue;const k=ks.find(k=>!done[k]);to=k?[`/course/${k}/`,TITLES[k][0]]:[`/course/level-${n}-challenge/`,`The Level ${n} challenge`];break}
 const begun=Object.keys(done).length||Object.keys(won).length;now.hidden=!to;if(to){now.href=to[0];now.firstElementChild.textContent=begun?'Carry on':'Start here';now.lastElementChild.textContent=to[1]}};
if(PAGE.TITLES[here])plates(document.querySelector('main'));
nextUp();openPage(here);
/* a page brought back with the Back button shows what has been read since */
addEventListener('pageshow',e=>{if(e.persisted){nextUp();openPage(here)}});
/* the site's own light and dark button */
document.getElementById('themeBtn').onclick=()=>{const m=root.dataset.theme==='dark'?'light':'dark',go=()=>{root.dataset.theme=m};try{localStorage.setItem('pt-theme',m)}catch{}if(document.startViewTransition&&!reduce)document.startViewTransition(go);else go()};
/* leaving before the fade between two pages has finished is fine, not an error */
addEventListener('pageswap',e=>{const v=e.viewTransition;if(v)[v.ready,v.finished].forEach(p=>p.catch(()=>{}))});
/* a caption's new words fade in under the board */
if(!reduce)new MutationObserver(l=>{const seen=new Set();for(const m of l){const p=(m.target.nodeType===1?m.target:m.target.parentNode)?.closest?.('.cap p,.t-say');if(p&&!seen.has(p)&&p.animate){seen.add(p);p.animate([{opacity:.15,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'})}}}).observe(document.querySelector('main'),{childList:true,subtree:true});
/* the glossary's search box */
{const f=document.getElementById('find');if(f)f.oninput=()=>{const q=f.value.trim().toLowerCase();let n=0;document.querySelectorAll('.list dl>div').forEach(d=>{d.hidden=!!q&&!d.textContent.toLowerCase().includes(q);n+=!d.hidden});document.getElementById('none').hidden=n>0}}
fieldArt(document.querySelector('.lx-bg'),2);
