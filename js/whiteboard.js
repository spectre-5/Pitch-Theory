import { dist, clamp } from './util.js';
import { adjudicate, pct, passOdds, shotChance } from './wbmatch.js';

/* ===================== WHITEBOARD: draw a move on the builder pitch =====================
   A coach's pen for the on-the-ball phases. With the run pen, a stroke that starts on one of your players is his run;
   with the pass pen, a stroke from the player on the ball is a pass, to whoever is nearest where it ends (or into
   space, or a shot if it ends in the goal). The strokes are read in the order they were drawn and turned into the
   same step list the engine plays for every other move, so the opponents defend it as they would any move, and the
   match model (wbmatch.js) decides what they can stop and how good the chance at the end is. */

const NS = 'http://www.w3.org/2000/svg';
const VB = '-16.5 -6.8 138 77.6';
const NEAR_RUN = 4, NEAR_PASS = 6, CATCH = 5.5;
const INK = { run: '#1f2328', pass: '#2456c9' };

const CSS = `
.screen svg.wbo{position:absolute;inset:0;width:100%;height:100%;z-index:3;touch-action:none;cursor:crosshair}
.screen svg.wbo[hidden]{display:none}
.screen.wb-on svg.drag{display:none}
.wb{margin-top:16px;border:1px solid var(--line);border-radius:12px;background:var(--panel);overflow:hidden}
.wb-intro{display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:14px 16px}
.wb-intro b{display:block;font-family:var(--display);font-size:1.3rem;letter-spacing:.02em;text-transform:uppercase;line-height:1.1}
.wb-intro span{color:var(--muted);font-size:.95rem}
.wb-panel{padding:14px 16px 16px;display:grid;gap:12px}
.wb-panel[hidden],.wb-intro[hidden]{display:none}
.wb-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.wb-moves{display:flex;gap:6px;flex-wrap:wrap;margin:0;padding:0;list-style:none}
.wb-moves li{padding:.2em .75em;border-radius:99px;border:1px solid var(--line-strong);font-weight:700;font-size:.85rem;color:var(--muted);white-space:nowrap}
.wb-moves li.done{background:var(--accent-soft);color:var(--accent);border-color:transparent}
.wb-moves li.now{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
.wb-tools{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;justify-content:space-between}
.wb .seg button,.wb .btn{display:inline-flex;align-items:center;gap:.45em;min-height:44px}
.wb .btn svg,.wb .seg svg{width:1.15em;height:1.15em;flex:none}
.wb .btn[disabled]{opacity:.4;cursor:default}
.wb kbd{font:600 .68rem var(--mono);opacity:.6;border:1px solid currentColor;border-radius:4px;padding:0 .3em}
.wb-acts{display:flex;gap:8px;flex-wrap:wrap}
.wb-status{display:flex;gap:.65em;align-items:flex-start;margin:0;color:var(--soft);font-size:.97rem;line-height:1.45;min-height:1.45em}
.wb-status .dot{flex:none;width:.55em;height:.55em;border-radius:50%;background:var(--line-strong);margin-top:.55em}
.wb-status.ok .dot{background:var(--good)}
.wb-status.warn .dot{background:var(--bad)}
.wbreport{border-top:1px solid var(--line);padding:16px 16px 18px;background:var(--panel)}
.wbreport[hidden]{display:none}
.wbr-head h4{margin:0;font:800 1.35rem/1.15 var(--body);letter-spacing:-.01em}
.wbr-head .sub{display:block;font:500 .98rem/1.4 var(--body);color:var(--muted);margin-top:3px}
.wbr-head .pips{display:inline-flex;gap:5px;margin-left:.6em;vertical-align:.12em}
.wbr-head .pips i{width:.62em;height:.62em;border-radius:50%;border:1.5px solid var(--accent);display:block}
.wbr-head .pips i.on{background:var(--accent)}
.wbr-head.bad h4{color:var(--ink)}
.wbreport ol{margin:12px 0 0;padding:0;list-style:none}
.wbreport li{display:flex;align-items:baseline;gap:.6em;padding:5px 0;font-size:.97rem}
.wbreport li .n{flex:none;width:1.3em;color:var(--muted);font:700 .95rem Kalam,cursive}
.wbreport li .t{flex:0 1 auto}
.wbreport li .dots{flex:1 1 12px;min-width:12px;border-bottom:1.5px dotted var(--line-strong);transform:translateY(-.25em)}
.wbreport li b{flex:none;font-weight:700;font-variant-numeric:tabular-nums}
.wbreport li.no b,.wbreport li.no .t{color:var(--bad)}
.wbreport p{margin:12px 0 0;color:var(--soft);font-size:.95rem;line-height:1.5}
@keyframes wbp{0%,100%{opacity:.95}50%{opacity:.35}}
.wb-pulse{animation:wbp 1.6s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.wb-pulse{animation:none}}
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

/* the same, for the player carrying the ball: “carries it inside”, “carries it into the box” */
const carryWords = (a, z) => ({ 'attacks the box': 'into the box', 'drops to come short': 'back', 'shifts across': 'across' })[runWords(a, z)] ?? runWords(a, z).replace(/^runs |^moves /, '');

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
      if (dist(pos[i], z) > MAX_RUN) warns.push({ k, t: `The ${nm(i)}’s run is ${Math.round(dist(pos[i], z))} m: further than a player can sprint in one move.` });
      pendingK.push(k);
      if (holder === i) { /* the man on the ball carries it: his run is a step of its own */
        if (Object.keys(pending).length) { const k0 = pendingK.pop(); flush(holder, 'Off the ball', ''); pendingK.push(k0); }
        run(i, s, z); ball = { ...z };
        flush(i, 'Carry', `The ${nm(i)} carries it ${carryWords(a, z)}.`, { carry: i });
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
  return { steps, notes, warns, holder, ball, pos };
}

/* after the engine has played the move against their defence: the match model in wbmatch.js decides what the defence
   can stop, and how good the chance at the end is */
export function judge(states, read, start) { return adjudicate(states, read, start); }

const IC = {
  run: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 18c5 0 9-3 14-10"/><path d="M12 7h6v6"/></svg>',
  pass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12h2.5M9.5 12H12M16 12h2"/><path d="M15 7l6 5-6 5" /></svg>',
  undo: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7 4 12l5 5"/><path d="M4 12h9a6 6 0 0 1 0 12" transform="translate(0 -5)"/></svg>',
  clear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
  next: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z"/></svg>'
};
/* a hand-drawn line through the points: quadratic curves between midpoints, so wobbles in a shaky hand are smoothed away */
function smoothD(pts) {
  if (pts.length < 3) return pathD(pts);
  let d = `M${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`;
  for (let k = 1; k < pts.length - 1; k++) { const a = pts[k], b = pts[k + 1], mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2; d += ` Q${a.x.toFixed(2)} ${a.y.toFixed(2)} ${mx.toFixed(2)} ${my.toFixed(2)}`; }
  const l = pts[pts.length - 1]; return d + ` L${l.x.toFixed(2)} ${l.y.toFixed(2)}`;
}
const nearestOf = (pos, p, skip, max) => { let bi = -1, bd = max; pos.forEach((q, i) => { if (skip.includes(i)) return; const d = dist(p, q); if (d < bd) { bd = d; bi = i; } }); return bi; };

export function mountWhiteboard(o) {
  if (!document.getElementById('wb-css')) { const st = document.createElement('style'); st.id = 'wb-css'; st.textContent = CSS; document.head.appendChild(st); }
  const screen = o.screen;
  screen.querySelector('svg.wbo')?.remove();
  const ov = document.createElementNS(NS, 'svg'); ov.setAttribute('viewBox', VB); ov.setAttribute('class', 'wbo'); ov.setAttribute('aria-hidden', 'true'); ov.toggleAttribute('hidden', true);
  screen.appendChild(ov);
  o.after.parentNode.querySelector('section.wb')?.remove();
  const bar = document.createElement('section'); bar.className = 'wb'; bar.setAttribute('aria-label', 'Whiteboard');
  bar.innerHTML = `<div class="wb-intro"><div><b>Draw your own move</b><span>Sketch runs and passes, then test them against the defence.</span></div><button class="btn solid" data-wb="toggle">${IC.pen} Start drawing</button></div>
    <div class="wb-panel" hidden>
      <div class="wb-top"><ol class="wb-moves" aria-label="Moves"></ol><button class="linkbtn" data-wb="toggle">Close the board</button></div>
      <div class="wb-tools">
        <div class="seg" role="group" aria-label="Pen"><button data-pen="run" aria-pressed="true">${IC.run} Run <kbd>R</kbd></button><button data-pen="pass" aria-pressed="false">${IC.pass} Pass <kbd>P</kbd></button></div>
        <div class="wb-acts"><button class="btn" data-wb="undo">${IC.undo} Undo</button><button class="btn" data-wb="clear">${IC.clear} Clear</button><button class="btn" data-wb="play">${IC.play} Play it all</button><button class="btn solid" data-wb="next">Next move ${IC.next}</button></div>
      </div>
      <p class="wb-status" aria-live="polite"><i class="dot"></i><span></span></p>
    </div>
    <div class="wbreport" hidden aria-live="polite"></div>`;
  o.after.insertAdjacentElement('afterend', bar);
  const $b = q => bar.querySelector(q), hint = $b('.wb-status span'), statusEl = $b('.wb-status'), repEl = $b('.wbreport'), panel = $b('.wb-panel'), intro = $b('.wb-intro'), movesEl = $b('.wb-moves');
  /* strokes per formation and phase, kept in this browser so a reload does not lose them */
  let store = {}; try { store = JSON.parse(localStorage.getItem('pitchtheory.whiteboard')) || {}; } catch (_) {}
  if (!store || typeof store !== 'object') store = {};
  const save = () => { try { localStorage.setItem('pitchtheory.whiteboard', JSON.stringify(store)); } catch (_) {} };
  let raf = 0, lingering = false, notice = '', on = false, pen = 'run', cur = null, start = null, verdict = null, stay = false, rev = 0, memo = null, lastKey = null, fb = null, mark = null, live = null, hov = null, lastRead = null;
  const key = () => o.key();
  const strokes = () => { const a = store[key()]; return Array.isArray(a) ? a : (store[key()] = []); };
  const mk = () => 'm:' + key(), moves = () => store[mk()] | 0, setMoves = n => { store[mk()] = n; save(); };
  const inMove = () => strokes().filter(s => (s.m || 0) === moves());
  const sigOf = st => st.team.map(p => Math.round(p.x) + ',' + Math.round(p.y)).join(' ') + '|' + st.holder;
  const seqOf = (read, st) => ({ ...st.seq, base: st.team.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' '), steps: read.steps, fix: undefined });
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const say = (t, kind) => { hint.textContent = t; statusEl.classList.toggle('warn', kind === 'warn'); statusEl.classList.toggle('ok', kind === 'ok'); };
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); (p || ov).appendChild(e); return e; };
  const changed = () => { rev++; memo = null; save(); verdict = null; notice = ''; mark = null; lingering = false; report(null); };

  /* the match report under the board: each action with its chance of coming off, then how good the move is */
  function report(r, record) {
    if (!r) { repEl.hidden = true; repEl.innerHTML = ''; return; }
    const L = start.labels, nm = i => i === 0 ? 'keeper' : (L[i] || 'player');
    const rows = r.actions.map(x => {
      const ok = x.kind === 'shot' ? true : x.p >= 0.5;
      const what = x.kind === 'shot' ? 'Shot' : x.kind === 'carry' ? 'Carry past the press' : x.what === 'offside' ? 'Pass: offside' : `${x.cross ? 'Cross' : x.loft ? 'Long ball' : 'Pass'}${x.rr != null ? ' to the ' + nm(x.rr) : ' into space'}${x.broke ? `, past ${x.broke}` : ''}`;
      return `<li class="${ok ? '' : 'no'}"><span class="t">${esc(what)}</span><span class="dots"></span><b>${x.kind === 'shot' ? 'xG ' + x.p.toFixed(2) : pct(x.p)}</b></li>`;
    }).join('');
    const best = store['best:' + key()] || 0;
    let head, foot = '';
    if (r.failed) { const f = r.actions.find(x => x.p < 0.5) || {}; head = `<div class="wbr-head bad"><h4>Defended<span class="sub">${f.what === 'offside' ? 'Flagged offside.' : 'The defence wins the ball.'}</span></h4></div>`; foot = 'The defence stops a move where the chance of an action coming off drops below even. Try a different pass, a run to drag a defender away, or an earlier ball.'; }
    else if (r.shot) { head = `<div class="wbr-head"><h4>${r.shot.scored ? 'Goal! ' : ''}${esc(r.grade.t)}<span class="pips" role="img" aria-label="${r.grade.stars} out of 3">${[1, 2, 3].map(q => `<i class="${q <= r.grade.stars ? 'on' : ''}"></i>`).join('')}</span><span class="sub">xG ${r.shot.xg.toFixed(2)}: the shot goes in ${pct(r.shot.xg)} of the time. The whole move scores ${pct(r.pGoal)} of the time.</span></h4></div>`; foot = `Getting to that shot comes off ${pct(r.reach)} of the time${r.shot.pBlock > 0.25 ? `, and ${pct(r.shot.pBlock)} of shots from there are blocked` : ''}.${r.bypassed ? ` Your passes took ${r.bypassed} defender${r.bypassed > 1 ? 's' : ''} out of the game.` : ''}`; }
    else { head = `<div class="wbr-head"><h4>No shot yet<span class="sub">It comes off ${pct(r.reach)} of the time.</span></h4></div>`; foot = `A shot from where it ends would go in ${pct(r.threat)} of the time. Draw a pass into the goal to shoot.`; }
    if (record) foot += ' That is your best move in this phase so far.'; else if (best) foot += ` Your best move in this phase scores ${pct(best)} of the time.`;
    repEl.innerHTML = head + `<ol>${rows}</ol><p>${esc(foot)}</p>`; repEl.hidden = false;
  }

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
  const readAll = () => (lastRead = readStrokes(strokes(), start, snapsFor()));
  /* where everyone stands at the start of the move being drawn: their side is what the pass odds are worked out against */
  const oppNow = () => (frozen() || start).opp || start.opp;

  function paintMoves() {
    const n = moves(), mine = inMove().length;
    movesEl.innerHTML = Array.from({ length: n }, (_, i) => `<li class="done">Move ${i + 1} ✓</li>`).join('') + `<li class="now">Move ${n + 1}${mine ? ` · ${mine} line${mine > 1 ? 's' : ''}` : ''}</li>`;
    const has = strokes().length > 0;
    bar.querySelectorAll('[data-wb="undo"],[data-wb="clear"],[data-wb="play"]').forEach(b => { b.disabled = !has; });
    $b('[data-wb="next"]').disabled = !mine;
  }

  function paint() {
    ov.innerHTML = ''; hov = null; paintMoves();
    if (!on || !start) return;
    const defs = el('defs', {});
    for (const k in INK) { const m = el('marker', { id: 'wbh-' + k, viewBox: '0 0 6 6', refX: 4.4, refY: 3, markerWidth: 4.6, markerHeight: 4.6, orient: 'auto-start-reverse' }, defs); el('path', { d: 'M.7 .7 L5 3 L.7 5.3', fill: 'none', stroke: INK[k], 'stroke-width': 1.15, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, m); }
    const read = readAll();
    strokes().forEach((s, k) => {
      const bad = read.notes[k] && !read.notes[k].ok, age = moves() - (s.m || 0), old = age > 0, g = el('g', { opacity: bad ? .3 : age === 1 ? .2 : age > 1 ? .07 : 1 });
      const d = smoothD(s.pts), pass = s.kind === 'pass';
      if (!old) el('path', { d, fill: 'none', stroke: INK[s.kind], 'stroke-width': .16, opacity: .45, 'stroke-linecap': 'round', transform: 'translate(.1 .08)' }, g); /* a second, fainter pass of the chalk */
      el('path', { d, fill: 'none', stroke: INK[s.kind], 'stroke-width': old ? .3 : pass ? .46 : .54, 'stroke-dasharray': pass ? '1.5 1' : 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...(old ? {} : { 'marker-end': `url(#wbh-${s.kind})` }) }, g);
      if (old) return; /* earlier moves stay as faint lines only: no numbers, so a long drawing stays readable */
      const m = midOf(s.pts), b = el('g', { transform: `translate(${m.x.toFixed(2)} ${(m.y - 1.7).toFixed(2)})` }, g);
      el('circle', { r: 1.05, fill: '#fdfdfb', stroke: INK[s.kind], 'stroke-width': .17 }, b);
      const t = el('text', { y: .46, 'text-anchor': 'middle', 'font-family': 'Kalam,cursive', 'font-weight': 700, 'font-size': 1.3, fill: INK[s.kind] }, b); t.textContent = strokes().slice(0, k).filter(q => (q.m || 0) === (s.m || 0)).length + 1;
    });
    /* who has the ball now: the next pass starts here */
    const rb = !inMove().length && fb ? fb : read.ball;
    if (rb && read.holder != null && !read.steps.some(st => st.meta?.shot)) el('circle', { cx: rb.x.toFixed(2), cy: rb.y.toFixed(2), r: 2.9, fill: 'none', stroke: INK.pass, 'stroke-width': .3, 'stroke-dasharray': '.8 .6', class: strokes().length ? '' : 'wb-pulse' });
    if (cur) {
      const pass = cur.kind === 'pass';
      el('path', { d: smoothD(cur.pts), fill: 'none', stroke: INK[cur.kind], 'stroke-width': pass ? .46 : .54, 'stroke-dasharray': pass ? '1.5 1' : 'none', 'stroke-linecap': 'round', opacity: .75 });
      if (live) { /* the odds of the pass as it is being drawn */
        const e = cur.pts[cur.pts.length - 1], g = el('g', { transform: `translate(${clamp(e.x + 2.6, 4, 96).toFixed(2)} ${clamp(e.y - 3.4, 3, 64).toFixed(2)})` });
        const t = el('text', { x: 0, y: .8, 'font-family': 'Kalam,cursive', 'font-weight': 700, 'font-size': 2.7, fill: live.c, stroke: '#fbfcfa', 'stroke-width': .7, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, g); t.textContent = live.t;
      }
    }
    if (mark) { /* what happened at the end of the last move played */
      const g = el('g', { transform: `translate(${clamp(mark.x, 3, 102).toFixed(2)} ${clamp(mark.y, 3, 65).toFixed(2)})` });
      if (mark.kind === 'goal') el('circle', { r: 3.1, fill: 'none', stroke: '#15623c', 'stroke-width': .45, 'stroke-dasharray': '6 1.2', 'stroke-linecap': 'round' }, g);
      else if (mark.kind === 'stop') el('path', { d: 'M-1.7 -1.7 L1.7 1.7 M1.7 -1.7 L-1.7 1.7', stroke: '#b8361f', 'stroke-width': .55, 'stroke-linecap': 'round' }, g);
      const lx = mark.x > 78 ? -2.4 : 2.4, l = el('g', { transform: `translate(${lx} ${mark.y < 12 ? 4.4 : -3.2})` }, g);
      const t = el('text', { x: 0, y: 0, 'text-anchor': lx < 0 ? 'end' : 'start', 'font-family': 'Kalam,cursive', 'font-weight': 700, 'font-size': 2.9, fill: mark.kind === 'goal' ? '#15623c' : mark.kind === 'stop' ? '#b8361f' : '#12201a', stroke: '#fbfcfa', 'stroke-width': .8, 'paint-order': 'stroke', 'stroke-linejoin': 'round' }, l); t.textContent = mark.t;
    }
  }
  function status() {
    if (!start) return;
    if (notice) return say(notice, 'warn');
    if (verdict) { const bad = verdict.filter(v => !v.ok); return say(bad.length ? bad.map(v => (v.stop ? '' : 'Careful: ') + v.t).join(' ') : 'Played. The match report is below.', bad.length ? 'warn' : 'ok'); }
    const n = strokes().length, mine = inMove().length;
    if (!n) return say(pen === 'run' ? 'Run pen: drag from one of your players to where he should run, then switch to the Pass pen to move the ball.' : 'Pass pen: drag from the circled player to a teammate, into space, or into the goal to shoot.');
    if (!mine) return say(`Move ${moves() + 1}: the board shows where everyone ended up. Draw the next runs and passes from here, then press Next move.`);
    const read = readAll(), last = read.notes[n - 1], passes = inMove().filter(x => x.kind === 'pass').length, runs = mine - passes;
    say(`Move ${moves() + 1}: ${runs} run${runs === 1 ? '' : 's'} and ${passes} pass${passes === 1 ? '' : 'es'}${last ? ', last: ' + last.t : ''}. Press Next move to play it and carry on from there.`);
  }
  function refresh(keepStage) {
    if (key() !== lastKey) { lastKey = key(); verdict = null; memo = null; mark = null; }
    const ok = o.drawable();
    bar.hidden = !ok; if (!ok) { setOn(false); return; }
    start = o.start();
    /* the shape changed under the drawing (another formation, role, instruction or a dragged player): the old lines no longer fit */
    const sig = sigOf(start), sk = 's:' + key();
    if (store[sk] != null && store[sk] !== sig && (strokes().length || moves())) { store[mk()] = 0; store[key()] = []; changed(); notice = 'Your shape changed, so the old drawing was cleared.'; }
    store[sk] = sig;
    if (!keepStage) { mark = null; lingering = false; }
    fb = null; if (on && moves()) { const f = frozen(); if (f) { if (!keepStage) o.freeze(f); fb = f.ball; } }
    ov.toggleAttribute('hidden', !on); screen.classList.toggle('wb-on', on); paint(); if (on) status();
  }
  function setOn(v) {
    if (v === on) return;
    on = v; panel.hidden = !on; intro.hidden = on; screen.classList.toggle('wb-on', on); ov.toggleAttribute('hidden', !on);
    const pl = o.after.querySelector('#tPlay'); if (pl) pl.hidden = on; /* the drawing board has its own play buttons */
    const th = document.getElementById('tHint'); if (th) th.hidden = on;
    cur = null; live = null; mark = null; say(''); o.edit();
    if (on) { start = o.start(); status(); } else report(null);
    paint();
  }
  const ptOf = e => { const pt = ov.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const q = pt.matrixTransform(ov.getScreenCTM().inverse()); return { x: clamp(q.x, 0, 105), y: clamp(q.y, 0, 68) }; };
  /* the odds of a pass as it is drawn, against the defence as it stands */
  function liveOdds() {
    if (!cur || cur.kind !== 'pass' || !lastRead || cur.pts.length < 3) return null;
    const a = lastRead.ball, e = cur.pts[cur.pts.length - 1], opp = oppNow(); if (lastRead.holder == null || dist(cur.pts[0], a) > NEAR_PASS || dist(a, e) < 3) return null;
    if (e.x > 101 && e.y > 27 && e.y < 41 && a.x >= 70) { const x = shotChance(a, opp).xg; return { t: `xG ${x.toFixed(2)}`, c: x >= .15 ? '#1d7a47' : x >= .06 ? '#c2410c' : '#c62a1f' }; }
    const rr = nearestOf(lastRead.pos, e, [lastRead.holder], CATCH), od = passOdds(a, rr >= 0 ? lastRead.pos[rr] : e, lastRead.holder, rr >= 0 ? rr : null, lastRead.pos, opp);
    return { t: pct(od.p), c: od.p >= .7 ? '#1d7a47' : od.p >= .5 ? '#c2410c' : '#c62a1f' };
  }
  ov.addEventListener('pointerdown', e => { if (!on || cur || e.button > 0) return; if (lingering) return say('That move is over. Press Undo to take back the last line, or Clear to start again.', 'warn'); e.preventDefault(); ov.setPointerCapture(e.pointerId); cur = { kind: pen, pts: [ptOf(e)], id: e.pointerId }; live = null; paint(); });
  ov.addEventListener('pointermove', e => {
    if (!on) return;
    if (!cur) { /* before a stroke: ring the player the pen would pick up */
      if (!lastRead) return; const p = ptOf(e), i = pen === 'run' ? nearestOf(lastRead.pos, p, [0], NEAR_RUN) : (lastRead.holder != null && dist(p, lastRead.ball) <= NEAR_PASS ? lastRead.holder : -1);
      if (i !== hov) { hov = i; ov.querySelector('.wb-hv')?.remove(); if (i >= 0) { const q = pen === 'pass' ? lastRead.ball : lastRead.pos[i]; el('circle', { class: 'wb-hv', cx: q.x.toFixed(2), cy: q.y.toFixed(2), r: 2.5, fill: 'none', stroke: INK[pen], 'stroke-width': .35 }); } }
      return;
    }
    if (e.pointerId !== cur.id) return; const p = ptOf(e); if (dist(p, cur.pts[cur.pts.length - 1]) > .35) { cur.pts.push(p); if (!raf) raf = requestAnimationFrame(() => { raf = 0; if (cur) { live = liveOdds(); paint(); } }); }
  });
  const end = e => {
    if (!cur || (e && e.pointerId !== cur.id)) return;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    const s = { kind: cur.kind, pts: simplify(cur.pts), m: moves() }; cur = null; live = null;
    if (s.pts.length < 2 || dist(s.pts[0], s.pts[s.pts.length - 1]) < 2.5) { paint(); return say('Draw a longer line: a tap does nothing.', 'warn'); }
    /* snap the line to the players it joins, so it starts and ends exactly on them */
    const pre = readAll(), P = pre.pos;
    if (s.kind === 'run') { const i = nearestOf(P, s.pts[0], [0], NEAR_RUN); if (i > 0) s.pts[0] = { ...P[i] }; }
    else if (pre.holder != null && dist(s.pts[0], pre.ball) <= NEAR_PASS) {
      s.pts[0] = { ...pre.ball }; const z = s.pts[s.pts.length - 1];
      if (z.x > 101 && z.y > 27 && z.y < 41) s.pts[s.pts.length - 1] = { x: 105, y: clamp(z.y, 31, 37) };
      else { const i = nearestOf(P, z, [pre.holder], CATCH); if (i >= 0) s.pts[s.pts.length - 1] = { ...P[i] }; }
    }
    strokes().push(s); changed();
    /* a stroke that cannot be read (not on a player, a pass from the wrong man) is not kept: say why and let go of it */
    const read = readAll(), note = read.notes[strokes().length - 1];
    if (note && !note.ok) { strokes().pop(); changed(); paint(); return say(note.t, 'warn'); }
    paint(); status();
  };
  ov.addEventListener('pointerup', end); ov.addEventListener('pointercancel', () => { if (raf) { cancelAnimationFrame(raf); raf = 0; } cur = null; live = null; paint(); });
  ov.addEventListener('pointerleave', () => { hov = null; ov.querySelector('.wb-hv')?.remove(); });
  const setPen = n => { pen = n; bar.querySelectorAll('[data-pen]').forEach(x => x.setAttribute('aria-pressed', String(x.dataset.pen === n))); if (!strokes().length) status(); };
  document.addEventListener('keydown', e => {
    if (!on || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { if (on && (e.metaKey || e.ctrlKey) && e.key === 'z' && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); $b('[data-wb="undo"]').click(); } return; }
    if (e.key === 'Escape' && cur) { if (raf) { cancelAnimationFrame(raf); raf = 0; } cur = null; live = null; paint(); }
    else if (e.ctrlKey) { if (e.key === 'z') { e.preventDefault(); $b('[data-wb="undo"]').click(); } }
    else if (e.key === 'r' || e.key === 'R') setPen('run'); else if (e.key === 'p' || e.key === 'P') setPen('pass');
  });
  bar.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || b.disabled) return;
    if (b.dataset.pen) return setPen(b.dataset.pen);
    const w = b.dataset.wb;
    if (w === 'toggle') setOn(!on);
    else if (w === 'undo') {
      const sx = strokes().pop(), before = moves(); changed();
      if ((sx && (sx.m || 0) < before) || lingering) { if (sx && (sx.m || 0) < before) setMoves(sx.m || 0); lingering = false; o.edit(); } /* back a move, or off a finished one: show the board as the move starts */
      paint(); status();
    }
    else if (w === 'clear') { strokes().length = 0; setMoves(0); changed(); o.edit(); paint(); status(); }
    else if (w === 'play' || w === 'next') {
      if (!start) return;
      if (w === 'next' && !inMove().length) return say('Draw at least one run or pass in this move first.', 'warn');
      const read = readAll();
      if (read.steps.length < 2) return say('Draw at least one run or pass first.', 'warn');
      const res = judge(o.simulate(seqOf(read, start)), read, start); verdict = res.verdicts;
      const bestKey = 'best:' + key(), pg = res.report.pGoal, prevBest = store[bestKey] || 0; if (pg > prevBest) { store[bestKey] = pg; save(); }
      report(res.report, pg > prevBest && pg >= 0.04);
      const before = moves(), failed = verdict.some(v => v.stop), shot = !!read.steps[read.steps.length - 1].meta?.shot, uncommitted = inMove().length > 0;
      const lastSt = res.states[res.states.length - 1], beat = lastSt.beat || '';
      mark = failed ? { x: lastSt.ball.x, y: lastSt.ball.y, t: beat, kind: 'stop' } : shot ? { x: lastSt.ball.x, y: lastSt.ball.y, t: beat, kind: /Goal/.test(beat) ? 'goal' : 'info' } : null;
      if (w === 'next' && !failed && !shot) { setMoves(moves() + 1); rev++; memo = null; verdict = verdict.filter(v => !v.ok); if (!verdict.length) verdict = null; }
      /* the board stays on the last frame only when it matches where the next move starts from */
      stay = !failed && (w === 'next' ? !shot : !uncommitted) && moves() > 0; lingering = failed || (shot && !failed);
      /* Next move plays just the move you drew (from where the last one ended); Play it all replays everything */
      let from = 0; if (w === 'next' && before > 0) from = Math.min(res.states.length - 1, readStrokes(strokes().filter(x => (x.m || 0) < before), start, snapsFor()).steps.length - 1);
      ov.toggleAttribute('hidden', true); o.play(res.states, from);
      if (failed) say(verdict.filter(v => !v.ok).map(v => v.t).join(' ') + ' Undo the last line and try something else.', 'warn');
      else if (w === 'next' && shot) say('It ends in a shot, so there is nothing more to draw. Undo to change it.', 'ok');
      else if (w === 'next' && !verdict) say(`Move ${moves()} played. The board shows where everyone ended up: draw move ${moves() + 1} from here.`, 'ok');
      else if (w === 'next') say(`Move ${moves()} played. ` + verdict.map(v => 'Careful: ' + v.t).join(' '), 'warn');
      else status();
      paintMoves();
    }
  });
  /* drawings belong to the tactics on the board: a saved tactic's keys start with its shelf id ("t1abc/0:build"), the
     unsaved one's have none. The shelf moves, copies and removes them when tactics are saved, copied or deleted */
  const own = k => (/^(?:[ms]:)?([^/:]+)\//.exec(k) || [])[1] || '', bare = k => k.replace(/^([ms]:)?[^/:]+\//, '$1');
  const peek = id => Object.fromEntries(Object.keys(store).filter(k => own(k) === id).map(k => [bare(k), store[k]]));
  const drawings = {
    peek, has: id => Object.entries(peek(id)).some(([k, v]) => Array.isArray(v) && v.length && !/^[ms]:/.test(k)),
    take(id) { const out = peek(id); Object.keys(store).forEach(k => { if (own(k) === id) delete store[k]; }); save(); lastKey = null; return out; },
    give(id, obj) { for (const k in obj) store[id ? k.replace(/^([ms]:)?/, `$1${id}/`) : k] = obj[k]; save(); lastKey = null; }
  };
  return { refresh, drawings, get on() { return on; }, keep: () => on && (lingering || (stay && moves() > 0)), sync: atEnd => { if (on) { ov.toggleAttribute('hidden', !atEnd); if (atEnd) paint(); } } };
}
