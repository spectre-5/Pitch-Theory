import { dist, clamp } from './util.js';

/* ===================== WHITEBOARD: draw a move on the builder pitch =====================
   A coach's pen for the on-the-ball phases. With the run pen, a stroke that starts on one of your players is his run;
   with the pass pen, a stroke from the player on the ball is a pass, to whoever is nearest where it ends (or into
   space, or a shot if it ends in the goal). The strokes are read in the order they were drawn and turned into the
   same step list the engine plays for every other move, so the opponents defend it as they would any move.
   Prototype: the engine still draws its own curves for runs, not the exact line you drew. */

const NS = 'http://www.w3.org/2000/svg';
const VB = '-16.5 -6.8 138 77.6';
const NEAR_RUN = 4, NEAR_PASS = 6, CATCH = 5.5;
const INK = { run: '#1f2328', pass: '#2456c9' };

const CSS = `
.screen svg.wb{position:absolute;inset:0;width:100%;height:100%;z-index:3;touch-action:none;cursor:crosshair}
.screen svg.wb[hidden]{display:none}
.screen.wb-on svg.drag{display:none}
.wbbar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:10px}
.wbbar[hidden],.wbbar .wbtools[hidden]{display:none}
.wbbar .wbtools{display:flex;flex-wrap:wrap;align-items:center;gap:8px}
.wbbar .seg button{min-height:40px}
.wbhint{flex-basis:100%;margin:2px 0 0;min-height:1.4em}
.wbhint.warn{color:#c62a1f}
`;

const simplify = (pts, min = 0.9) => pts.reduce((out, p, k) => { if (!out.length || k === pts.length - 1 || dist(p, out[out.length - 1]) >= min) out.push(p); return out; }, []);
const pathD = pts => pts.map((p, k) => (k ? 'L' : 'M') + p.x.toFixed(2) + ' ' + p.y.toFixed(2)).join(' ');
const R = p => ({ x: clamp(p.x, 1, 104), y: clamp(p.y, 1, 67) });

/* what a run looks like, in words a coach would use (your team attacks left to right) */
function runWords(a, z) {
  const dx = z.x - a.x, inside = Math.abs(z.y - 34) < Math.abs(a.y - 34) - 4, wide = Math.abs(z.y - 34) > Math.abs(a.y - 34) + 4;
  if (z.x > 88 && Math.abs(z.y - 34) < 20 && dx > 4) return 'attacks the box';
  if (dx > 10) return inside ? 'runs inside and forward' : wide ? 'runs forward and wide' : 'runs forward';
  if (dx < -6) return 'drops to come short';
  return inside ? 'moves inside' : wide ? 'moves out wide' : 'shifts across';
}

/* a point half way along a stroke, by length, so the engine's curve can pass through it */
function midOf(pts) {
  let L = 0; for (let k = 1; k < pts.length; k++) L += dist(pts[k - 1], pts[k]);
  let d = L / 2; for (let k = 1; k < pts.length; k++) { const l = dist(pts[k - 1], pts[k]); if (d <= l) { const u = l ? d / l : 0; return { x: pts[k - 1].x + (pts[k].x - pts[k - 1].x) * u, y: pts[k - 1].y + (pts[k].y - pts[k - 1].y) * u }; } d -= l; }
  return pts[pts.length - 1];
}
/* the engine draws a run as a curve with one control point: choose it so the curve passes through the drawn middle */
const ctlFor = (a, z, m) => {
  const mx = (a.x + z.x) / 2, my = (a.y + z.y) / 2, dx = 2 * (m.x - mx), dy = 2 * (m.y - my), d = Math.hypot(dx, dy), k = d > 14 ? 14 / d : 1; /* a sweeping scribble becomes a gentle arc */
  return { x: clamp(mx + dx * k, -2, 107), y: clamp(my + dy * k, -2, 70) };
};
const MEET = 8, MAX_RUN = 22;

/* turn the strokes into the engine's step list, and say what each stroke did.
   steps[n].meta says which strokes made the step, for the checks that run after the engine has played it */
export function readStrokes(strokes, start, snaps = {}) {
  const pos = start.team.map(p => ({ ...p })), L = start.labels;
  const nm = i => i === 0 ? 'keeper' : (L[i] || 'player');
  let holder = start.holder, ball = { ...pos[holder] }, pending = {}, ctl = {}, pendingTxt = [], pendingK = [], done = false;
  const steps = [{ b: holder, beat: 'Your move', cap: `The ${nm(holder)} has the ball.`, meta: { k: [] } }], notes = [], warns = [];
  const mvs = o => Object.entries(o).map(([i, p]) => `${i}:${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const flush = (b, beat, cap, meta = {}) => { steps.push({ b, mv: mvs(pending), ctl: Object.keys(ctl).length ? ctl : undefined, beat, cap: [cap, ...pendingTxt].filter(Boolean).join(' '), meta: { ...meta, k: pendingK } }); pending = {}; ctl = {}; pendingTxt = []; pendingK = []; };
  const nearest = (p, skip) => { let bi = -1, bd = Infinity; pos.forEach((q, i) => { if (i === skip) return; const d = dist(p, q); if (d < bd) { bd = d; bi = i; } }); return { i: bi, d: bd }; };
  const run = (i, s, z) => { const a = pos[i]; if (dist(a, z) > 3) ctl[i] = ctlFor(a, z, midOf(s.pts)); pending[i] = z; pos[i] = z; };
  let curM = 0;
  strokes.forEach((s, k) => {
    /* a new move: whatever was still moving in the last one is over before this one starts */
    if ((s.m || 0) !== curM) { if (Object.keys(pending).length && !done) flush(holder ?? [ball.x, ball.y], 'Off the ball', ''); curM = s.m || 0;
      /* each move starts from the board as the last one left it (the engine moves everyone, not only the people you drew) */
      const sn = snaps[curM]; if (sn) { sn.team.forEach((p, i) => { pos[i] = { ...p }; }); ball = holder != null ? { ...pos[holder] } : { ...sn.ball }; } }
    const a = s.pts[0], z = R(s.pts[s.pts.length - 1]);
    if (done) { notes.push({ ok: false, t: 'The move already ended with a shot. Undo it to keep drawing.' }); return; }
    if (s.kind === 'run') {
      const { i, d } = nearest(a, 0);
      if (i < 1 || d > NEAR_RUN) { notes.push({ ok: false, t: 'Start a run on one of your players.' }); return; }
      if (dist(pos[i], z) > MAX_RUN) warns.push({ k, t: `The ${nm(i)}'s run is ${Math.round(dist(pos[i], z))} m: further than a player can sprint in one move.` });
      pendingK.push(k);
      if (holder === i) { /* the man on the ball carries it: his run is a step of its own */
        if (Object.keys(pending).length) { const k0 = pendingK.pop(); flush(holder, 'Off the ball', ''); pendingK.push(k0); }
        run(i, s, z); ball = { ...z };
        flush(i, 'Carry', `The ${nm(i)} carries it ${runWords(a, z).replace(/^runs |^moves /, '')}.`);
        notes.push({ ok: true, t: `${nm(i)} carries the ball` });
      } else if (holder == null && dist(z, ball) <= MEET) { /* the ball is loose and this run ends beside it: he gets there */
        const zz = { ...ball };
        if (Object.keys(pending).length) { const k0 = pendingK.pop(); flush([ball.x, ball.y], 'Off the ball', ''); pendingK.push(k0); }
        run(i, s, zz);
        flush(i, `The ${nm(i)} gets there`, `The ${nm(i)} runs onto the loose ball.`, { meets: i });
        holder = i; notes.push({ ok: true, t: `${nm(i)} runs onto the ball` });
      } else {
        run(i, s, z); pendingTxt.push(`The ${nm(i)} ${runWords(a, z)}.`);
        notes.push({ ok: true, t: `${nm(i)} ${runWords(a, z)}` });
      }
    } else {
      if (holder == null) { notes.push({ ok: false, t: 'The ball is loose. Run a player onto it before the next pass.' }); return; }
      if (dist(a, ball) > NEAR_PASS) { notes.push({ ok: false, t: 'Start a pass from the player on the ball (circled).' }); return; }
      const from = holder;
      if (dist(a, z) < 3) { notes.push({ ok: false, t: 'Draw a longer pass.' }); return; }
      pendingK.push(k);
      if (z.x > 101 && z.y > 27 && z.y < 41) {
        if (ball.x < 70) { pendingK.pop(); notes.push({ ok: false, t: 'Too far out to shoot. Move the ball forward first.' }); return; }
        flush([105, clamp(z.y, 30.5, 37.5)], 'Shot', `${from != null ? `The ${nm(from)}` : 'He'} shoots.`, { shot: true });
        done = true; holder = null; notes.push({ ok: true, t: 'Shot' }); return;
      }
      /* a runner whose run (drawn before this pass) ends near where it lands is the receiver: he arrives onto it */
      let recv = -1; { let bd = Infinity; for (const i in pending) { const n = +i; if (n === from || n === 0) continue; const d = dist(pending[i], z); if (d <= MEET && d < bd) { bd = d; recv = n; } } }
      if (recv > 0) { const pz = pending[recv]; if (dist(pz, z) > 0.1) { run(recv, { pts: [pos[recv], midOf([pos[recv], z]), z] }, z); } }
      const { i, d } = recv > 0 ? { i: recv, d: 0 } : nearest(z, from);
      if (i >= 0 && d <= CATCH) {
        flush(i, `To the ${nm(i)}`, `${from != null ? `The ${nm(from)}` : 'It'} finds the ${nm(i)}.`, { pass: { from, to: i } });
        holder = i; ball = { ...pos[i] }; notes.push({ ok: true, t: `pass to the ${nm(i)}` });
      } else {
        flush([z.x, z.y], 'Into space', `${from != null ? `The ${nm(from)} plays` : 'It goes'} it into space.`, { pass: { from, to: null } });
        holder = null; ball = { ...z }; notes.push({ ok: true, t: 'pass into space' });
      }
    }
  });
  if (Object.keys(pending).length) flush(holder ?? [ball.x, ball.y], 'Off the ball', '');
  return { steps, notes, warns, holder, ball };
}

/* after the engine has played the move against their defence: was it a move that could happen?
   The move stops at the first pass that fails, as a real one would. */
export function judge(states, read, start) {
  const L = start.labels, nm = i => i === 0 ? 'keeper' : (L[i] || 'player'), out = [], verdicts = [];
  read.warns.forEach(w => verdicts.push({ ok: false, stop: false, k: w.k, t: w.t }));
  let cut = states.length;
  for (let j = 1; j < states.length && cut === states.length; j++) {
    const st = read.steps[j], meta = st.meta || {}, prev = states[j - 1], cur = states[j];
    if (meta.pass) {
      const a = prev.ball, z = cur.ball, len = dist(a, z), k = meta.k[meta.k.length - 1];
      /* offside: past the second-last defender and the ball when it is played */
      if (typeof st.b === 'number' && st.b !== meta.pass.from) {
        const xs = prev.opp.map(p => p.x).sort((p, q) => q - p), line = xs[1], r = prev.team[st.b];
        if (r.x > 52.5 && r.x > line + 0.3 && r.x > a.x + 1) { cur.beat = 'Offside'; cur.cap = `Offside: the ${nm(st.b)} is past their last defender when the pass is played. The flag goes up and the move ends.`; verdicts.push({ ok: false, stop: true, k, t: `Offside: the ${nm(st.b)} was ${(r.x - line).toFixed(1)} m past their line.` }); cut = j + 1; break; }
      }
      /* a ground pass is cut out by a defender standing in the lane (the lane check Manager vs Manager uses) */
      if (len > 6 && len <= 30) {
        const vx = (z.x - a.x) / len, vy = (z.y - a.y) / len; let best = null;
        prev.opp.forEach((o, i) => { if (!i) return; const t = (o.x - a.x) * vx + (o.y - a.y) * vy; if (t < 2.5 || t > len - 2) return; const off = Math.abs((o.x - a.x) * vy - (o.y - a.y) * vx); if (off < 1.6 && (!best || t < best.t)) best = { i, t, at: { x: a.x + vx * t, y: a.y + vy * t } }; });
        if (best) { cur.ball = { ...best.at }; cur.beat = 'Cut out'; cur.cap = `Cut out. Their defender steps into the passing lane and the move ends.`; verdicts.push({ ok: false, stop: true, k, t: 'The pass is cut out: a defender stands in the lane.' }); cut = j + 1; break; }
      }
      /* a pass into space: was the runner offside when it was played, and can he get there before their nearest defender? */
      if (!meta.pass.to && read.steps[j + 1]?.meta?.meets) {
        const rn = read.steps[j + 1].meta.meets, da = dist(prev.team[rn], cur.ball), line = prev.opp.map(p => p.x).sort((p, q) => q - p)[1], r = prev.team[rn];
        if (rn !== meta.pass.from && r.x > 52.5 && r.x > line + 0.3 && r.x > a.x + 1) { cur.beat = 'Offside'; cur.cap = `Offside: the ${nm(rn)} is past their last defender when the ball is played through. The flag goes up and the move ends.`; verdicts.push({ ok: false, stop: true, k, t: `Offside: the ${nm(rn)} was ${(r.x - line).toFixed(1)} m past their line.` }); cut = j + 1; break; }
        let dd = Infinity, who = 0; prev.opp.forEach((o, i) => { if (!i) return; const d = dist(o, cur.ball); if (d < dd) { dd = d; who = i; } });
        if (dd < da * 0.8) { const nx = states[j + 1]; if (nx) { nx.beat = 'Beaten to it'; nx.cap = `Their defender gets there first: the ball is ${dd.toFixed(0)} m from him and ${da.toFixed(0)} m from the ${nm(rn)}. The move ends.`; nx.ball = { ...cur.ball }; } verdicts.push({ ok: false, stop: true, k, t: `Their nearest defender reaches the pass first (${dd.toFixed(0)} m against ${da.toFixed(0)} m).` }); cut = j + 2; break; }
      }
    }
  }
  const last = states[Math.min(cut, states.length) - 1];
  if (cut === states.length && read.steps[read.steps.length - 1].meta?.shot) verdicts.push({ ok: true, k: -1, t: 'It ends in a shot.' });
  else if (!verdicts.some(v => v.stop)) verdicts.push({ ok: true, k: -1, t: 'Clean: no pass cut out, nobody offside.' });
  return { states: states.slice(0, cut), verdicts, last };
}

export function mountWhiteboard(o) {
  if (!document.getElementById('wb-css')) { const st = document.createElement('style'); st.id = 'wb-css'; st.textContent = CSS; document.head.appendChild(st); }
  const screen = o.screen;
  screen.querySelector('svg.wb')?.remove();
  const ov = document.createElementNS(NS, 'svg'); ov.setAttribute('viewBox', VB); ov.setAttribute('class', 'wb'); ov.setAttribute('aria-hidden', 'true'); ov.toggleAttribute('hidden', true);
  screen.appendChild(ov);
  o.after.parentNode.querySelector('.wbbar')?.remove();
  const bar = document.createElement('div'); bar.className = 'wbbar';
  bar.innerHTML = `<button class="btn" data-wb="toggle" aria-pressed="false">Draw a move</button>
    <span class="wbtools" hidden><span class="seg" role="group" aria-label="Pen"><button data-pen="run" aria-pressed="true">Run</button><button data-pen="pass" aria-pressed="false">Pass</button></span>
    <button class="btn solid" data-wb="next">Next move</button><button class="btn" data-wb="undo">Undo</button><button class="btn" data-wb="clear">Clear</button><button class="btn" data-wb="play">Play it all</button></span>
    <p class="small wbhint" aria-live="polite"></p>`;
  o.after.insertAdjacentElement('afterend', bar);
  const $b = q => bar.querySelector(q), hint = $b('.wbhint');
  /* strokes per formation and phase, kept in this browser so a reload does not lose them */
  let store = {}; try { store = JSON.parse(localStorage.getItem('pitchtheory.whiteboard')) || {}; } catch (_) {}
  if (!store || typeof store !== 'object') store = {};
  const save = () => { try { localStorage.setItem('pitchtheory.whiteboard', JSON.stringify(store)); } catch (_) {} };
  let notice = '', on = false, pen = 'run', cur = null, start = null, verdict = null, stay = false, rev = 0, memo = null, lastKey = null, fb = null;
  const key = () => o.key();
  const strokes = () => { const a = store[key()]; return Array.isArray(a) ? a : (store[key()] = []); };
  const mk = () => 'm:' + key(), moves = () => store[mk()] | 0, setMoves = n => { store[mk()] = n; save(); };
  const inMove = () => strokes().filter(s => (s.m || 0) === moves());
  const sigOf = st => st.team.map(p => Math.round(p.x) + ',' + Math.round(p.y)).join(' ') + '|' + st.holder;
  const seqOf = (read, st) => ({ ...st.seq, base: st.team.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' '), steps: read.steps, fix: undefined });
  const say = (t, warn) => { hint.textContent = t; hint.classList.toggle('warn', !!warn); };
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (p || ov).appendChild(e); return e; };
  const changed = () => { rev++; memo = null; save(); verdict = null; notice = ''; };

  /* the board as each move left it: your players and theirs, so the next move is drawn from where they really are.
     Worked out once per change to the drawing, not on every pen movement. */
  function snapsFor() {
    if (!start) return {};
    const id = key() + '|' + moves() + '|' + rev + '|' + sigOf(start); if (memo && memo.id === id) return memo.sn;
    const sn = {};
    for (let M = 1; M <= moves(); M++) { const list = strokes().filter(s => (s.m || 0) < M); if (!list.length) break; const r = readStrokes(list, start, sn); sn[M] = judge(o.simulate(seqOf(r, start)), r, start).last; }
    memo = { id, sn }; return sn;
  }
  const frozen = () => snapsFor()[moves()] || null;
  const readAll = () => readStrokes(strokes(), start, snapsFor());

  function paint() {
    ov.innerHTML = '';
    if (!on || !start) return;
    const defs = el('defs', {});
    for (const k in INK) { const m = el('marker', { id: 'wbh-' + k, viewBox: '0 0 6 6', refX: 4.6, refY: 3, markerWidth: 4.2, markerHeight: 4.2, orient: 'auto-start-reverse' }, defs); el('path', { d: 'M.6 .6 L5 3 L.6 5.4', fill: 'none', stroke: INK[k], 'stroke-width': 1.1, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, m); }
    const read = readAll();
    strokes().forEach((s, k) => {
      const bad = read.notes[k] && !read.notes[k].ok, old = (s.m || 0) < moves();
      el('path', { d: pathD(s.pts), fill: 'none', stroke: INK[s.kind], 'stroke-width': s.kind === 'run' ? .42 : .38, 'stroke-dasharray': s.kind === 'pass' ? '1.1 .8' : 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: bad ? .3 : old ? .22 : .9, 'marker-end': `url(#wbh-${s.kind})` });
      const m = midOf(s.pts);
      const g = el('g', { transform: `translate(${m.x.toFixed(2)} ${(m.y - 1.6).toFixed(2)})`, opacity: bad ? .35 : old ? .3 : 1 });
      el('circle', { r: 1.15, fill: '#fdfdfb', stroke: INK[s.kind], 'stroke-width': .16 }, g);
      const t = el('text', { y: .48, 'text-anchor': 'middle', 'font-family': 'Kalam,cursive', 'font-weight': 700, 'font-size': 1.4, fill: INK[s.kind] }, g); t.textContent = k + 1;
    });
    /* who has the ball now: the next pass starts here */
    const rb = !inMove().length && fb ? fb : read.ball;
    if (rb && read.holder != null && !read.steps.some(st => st.meta?.shot)) el('circle', { cx: rb.x.toFixed(2), cy: rb.y.toFixed(2), r: 2.9, fill: 'none', stroke: INK.pass, 'stroke-width': .26, 'stroke-dasharray': '.7 .55' });
    if (cur) el('path', { d: pathD(cur.pts), fill: 'none', stroke: INK[cur.kind], 'stroke-width': .4, 'stroke-dasharray': cur.kind === 'pass' ? '1.1 .8' : 'none', 'stroke-linecap': 'round', opacity: .7 });
  }
  function status() {
    if (!start) return;
    if (notice) return say(notice, true);
    if (verdict) return say(verdict.map(v => (v.ok ? '✓ ' : v.stop ? '✗ ' : '⚠ ') + v.t).join('  '), verdict.some(v => !v.ok));
    const n = strokes().length, mine = inMove().length, mv = `Move ${moves() + 1}: `;
    if (!n) return say(pen === 'run' ? 'Run pen: drag from one of your players to where he should run. Switch to Pass to move the ball from the circled player.' : 'Pass pen: drag from the circled player to a team-mate, into space, or into the goal to shoot.');
    if (!mine) return say(`${mv}the board shows where everyone ended up. Draw the next runs and passes from here, then press Next move.`);
    const read = readAll(), last = read.notes[n - 1], passes = inMove().filter(x => x.kind === 'pass').length, runs = mine - passes;
    say(`${mv}${runs} run${runs === 1 ? '' : 's'}, ${passes} pass${passes === 1 ? '' : 'es'}. Last: ${last ? last.t : ''}. Press Next move to play it and draw what happens next, or Play it all.`);
  }
  function refresh(keepStage) {
    if (key() !== lastKey) { lastKey = key(); verdict = null; memo = null; }
    const ok = o.drawable();
    bar.hidden = !ok; if (!ok) { setOn(false); return; }
    start = o.start();
    /* the shape changed under the drawing (another formation, role, instruction or a dragged player): the old lines no longer fit */
    const sig = sigOf(start), sk = 's:' + key();
    if (store[sk] != null && store[sk] !== sig && (strokes().length || moves())) { store[mk()] = 0; store[key()] = []; changed(); notice = 'Your shape changed, so the old drawing was cleared.'; }
    store[sk] = sig;
    fb = null; if (on && moves()) { const f = frozen(); if (f) { if (!keepStage) o.freeze(f); fb = f.ball; } }
    ov.toggleAttribute('hidden', !on); screen.classList.toggle('wb-on', on); paint(); if (on) status();
  }
  function setOn(v) {
    if (v === on) return;
    on = v; const t = $b('[data-wb="toggle"]'); t.setAttribute('aria-pressed', String(on)); t.textContent = on ? 'Stop drawing' : 'Draw a move';
    $b('.wbtools').hidden = !on; screen.classList.toggle('wb-on', on); ov.toggleAttribute('hidden', !on);
    const pl = o.after.querySelector('#tPlay'); if (pl) pl.hidden = on; /* the drawing board has its own play buttons */
    cur = null;
    say(''); o.edit();
    if (on) { start = o.start(); status(); }
    paint();
  }
  const ptOf = e => { const pt = ov.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(ov.getScreenCTM().inverse()); return { x: clamp(q.x, 0, 105), y: clamp(q.y, 0, 68) }; };
  ov.addEventListener('pointerdown', e => { if (!on || cur || e.button > 0) return; e.preventDefault(); ov.setPointerCapture(e.pointerId); cur = { kind: pen, pts: [ptOf(e)], id: e.pointerId }; paint(); });
  ov.addEventListener('pointermove', e => { if (!cur || e.pointerId !== cur.id) return; const p = ptOf(e); if (dist(p, cur.pts[cur.pts.length - 1]) > .35) { cur.pts.push(p); paint(); } });
  const end = e => {
    if (!cur || (e && e.pointerId !== cur.id)) return;
    const s = { kind: cur.kind, pts: simplify(cur.pts), m: moves() }; cur = null;
    if (s.pts.length < 2 || dist(s.pts[0], s.pts[s.pts.length - 1]) < 2.5) { paint(); return say('Draw a longer line: a tap does nothing.', true); }
    strokes().push(s); changed();
    /* a stroke that cannot be read (not on a player, a pass from the wrong man) is not kept: say why and let go of it */
    const read = readAll(), note = read.notes[strokes().length - 1];
    if (note && !note.ok) { strokes().pop(); changed(); paint(); return say(note.t, true); }
    paint(); status();
  };
  ov.addEventListener('pointerup', end); ov.addEventListener('pointercancel', () => { cur = null; paint(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur) { cur = null; paint(); } });
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.pen) { pen = b.dataset.pen; bar.querySelectorAll('[data-pen]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); if (!strokes().length) status(); return; }
    const w = b.dataset.wb;
    if (w === 'toggle') setOn(!on);
    else if (w === 'undo') {
      const sx = strokes().pop(), before = moves(); changed();
      if (sx && (sx.m || 0) < before) { setMoves(sx.m || 0); o.edit(); } /* back a move: show the board as that move started */
      paint(); status();
    }
    else if (w === 'clear') { strokes().length = 0; setMoves(0); changed(); o.edit(); paint(); status(); }
    else if (w === 'play' || w === 'next') {
      if (!start) return;
      if (w === 'next' && !inMove().length) return say('Draw at least one run or pass in this move first.', true);
      const read = readAll();
      if (read.steps.length < 2) return say('Draw at least one run or pass first.', true);
      const res = judge(o.simulate(seqOf(read, start)), read, start); verdict = res.verdicts;
      const before = moves(), failed = verdict.some(v => v.stop), shot = !!read.steps[read.steps.length - 1].meta?.shot, uncommitted = inMove().length > 0;
      if (w === 'next' && !failed && !shot) { setMoves(moves() + 1); rev++; memo = null; verdict = verdict.filter(v => !v.ok); if (!verdict.length) verdict = null; }
      /* the board stays on the last frame only when it matches where the next move starts from */
      stay = !failed && (w === 'next' ? !shot : !uncommitted) && moves() > 0;
      /* Next move plays just the move you drew (from where the last one ended); Play it all replays everything */
      let from = 0; if (w === 'next' && before > 0) from = Math.min(res.states.length - 1, readStrokes(strokes().filter(x => (x.m || 0) < before), start, snapsFor()).steps.length - 1);
      ov.toggleAttribute('hidden', true); o.play(res.states, from);
      if (failed) say(verdict.map(v => (v.stop ? '✗ ' : '⚠ ') + v.t).join('  ') + ' Undo the last stroke and try something else.', true);
      else if (w === 'next' && shot) say('It ends in a shot, so there is nothing more to draw. Undo to change it.');
      else if (w === 'next' && !verdict) say(`Move ${moves()} played. The board shows where everyone ended up: draw move ${moves() + 1} from here.`);
      else if (w === 'next') say(`Move ${moves()} played. ` + verdict.map(v => '⚠ ' + v.t).join('  '), true);
      else status();
    }
  });
  return { refresh, get on() { return on; }, keep: () => on && stay && moves() > 0, sync: atEnd => { if (on) ov.toggleAttribute('hidden', !atEnd); } };
}
