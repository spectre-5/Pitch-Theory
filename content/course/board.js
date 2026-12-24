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

