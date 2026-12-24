// Numeric checks on the movement engine: run with `npm run check`.
import { readFileSync } from 'node:fs';
import { simulate, Motion, shapeOk } from '../js/engine.js';
import { buildReplay } from '../js/replay.js';
import { dist } from '../js/util.js';

const D = JSON.parse(readFileSync(new URL('../data/site.json', import.meta.url)));
const fails = [];
/* the profile page defends with each manager's own block style; check the moves the way they are shown */
{ const { styleOf } = await import('../js/style.js'); for (const m of D.M) for (const ph in D.SEQ[m.id] || {}) (D.SEQ[m.id][ph].variants || [D.SEQ[m.id][ph]]).forEach(v => { if (v.side === 'def') v.comp = styleOf(m); }); }
const inPitch = p => p.x >= 0 && p.x <= 105 && p.y >= 0 && p.y <= 68;

for (const id in D.SEQ) for (const ph in D.SEQ[id]) {
  const vs = D.SEQ[id][ph].variants || [D.SEQ[id][ph]];
  vs.forEach((v, vi) => simulate(v).forEach((s, si) => {
    const tag = `${id}/${ph}/${vi}/step ${si + 1}`;
    /* the shape named in the corner is one a coach would recognise, or none at all */
    if (s.shape && !shapeOk(s.shape, v.side === 'att')) fails.push(`${tag}: shape label ${s.shape}`);
    const def = s.side === 'att' ? s.opp : s.team, sg = s.side === 'att' ? 1 : -1;
    if (def.slice(1).some(p => p.x * sg > def[0].x * sg)) fails.push(`${tag}: a defender is behind his keeper`);
    if ([...s.team, ...s.opp].some(p => !inPitch(p))) fails.push(`${tag}: a player is off the pitch`);
    if (s.side === 'att' && s.ball.x > 100) {
      const last = Math.min(...s.team.slice(1).map(p => p.x));
      if (last < 55) fails.push(`${tag}: rest defence left at ${last.toFixed(0)} m when the ball is in the box`);
    }
  }));
}
/* the animated moves: nobody receives a pass from an offside position, and no two teammates stand on the same spot */
for (const id in D.SEQ) for (const ph in D.SEQ[id]) {
  const vs = D.SEQ[id][ph].variants || [D.SEQ[id][ph]];
  vs.forEach((v, vi) => {
    const L = simulate(v);
    L.forEach((s, si) => {
      const tag = `${id}/${ph}/${vi}/step ${si + 1}`;
      for (const T of [s.team, s.opp]) for (let i = 0; i < 11; i++) for (let j = i + 1; j < 11; j++) if (dist(T[i], T[j]) < 2.5) fails.push(`${tag}: two teammates are ${dist(T[i], T[j]).toFixed(1)} m apart`);
      const st = v.steps[si], was = si && v.steps[si - 1].b;
      if (!si || typeof st.b !== 'number' || st.b === was) return;
      const P = L[si - 1], dir = v.side === 'att' ? 1 : -1, A = dir > 0 ? P.team : P.opp, Df = dir > 0 ? P.opp : P.team;
      const x = A[st.b].x * dir, second = Df.map(p => p.x * dir).sort((a, b) => b - a)[1];
      if (x > second + 0.5 && x > P.ball.x * dir + 0.5 && x > 52.5 * dir) fails.push(`${tag}: the receiver is offside when the pass is played`);
    });
  });
}
/* the side without the ball moves when the pass is played, not before it (closing down the man on the ball is allowed) */
for (const id in D.SEQ) for (const ph in D.SEQ[id]) (D.SEQ[id][ph].variants || [D.SEQ[id][ph]]).forEach((v, vi) => {
  const L = simulate(v), M = Motion(); M.go(L[0], { snap: true });
  L.slice(1).forEach((st, si) => {
    M.go(st, { movers: st.movers, omovers: st.omovers, dur: 2000 }); const tw = M.tw;
    if (tw && tw.ball.kind === 'pass' && tw.H) (tw.H.opp ? tw.pT : tw.pO || []).forEach((p, i) => {
      if (tw.R && tw.R.opp !== tw.H.opp && tw.R.i === i) return;
      if (dist(p.a, p.z) > 0.8 && p.d0 < tw.ball.s && dist(p.z, tw.ball.a) >= 7) fails.push(`${id}/${ph}/${vi}/step ${si + 2}: a defender moves into place before the pass is played`);
    });
    M.go(st, { snap: true });
  });
});
/* football sense: when the ball is won, the winners stop defending (nobody off the script moves more than a few metres in
   that moment) and the losers do not run away from their own goal; away from the box, no more than two defenders who are
   off the script crowd the ball */
for (const id in D.SEQ) for (const ph in D.SEQ[id]) (D.SEQ[id][ph].variants || [D.SEQ[id][ph]]).forEach((v, vi) => {
  const L = simulate(v);
  L.forEach((s, si) => {
    const tag = `${id}/${ph}/${vi}/step ${si + 1}`, P = L[si - 1];
    if (s.won && P) {
      const def = v.side === 'def', W = def ? s.team : s.opp, Wp = def ? P.team : P.opp, Lo = def ? s.opp : s.team, Lp = def ? P.opp : P.team;
      const wS = def ? s.movers : s.omovers, lS = def ? s.omovers : s.movers, lg = def ? 1 : -1;
      if (!P.won) W.forEach((p, i) => { if (i && !wS.has(i) && dist(p, Wp[i]) > 4) fails.push(`${tag}: a player who just won the ball runs ${dist(p, Wp[i]).toFixed(0)} m off the script`); });
      Lo.forEach((p, i) => { if (i && !lS.has(i) && (p.x - Lp[i].x) * lg < -4 && dist(p, s.ball) > 10) fails.push(`${tag}: a player who just lost the ball runs away from his own goal`); });
    } else if (P) {
      const att = v.side === 'att', Dd = att ? s.opp : s.team, dS = att ? s.omovers : s.movers, g = att ? 105 : 0;
      if (Math.abs(s.ball.x - g) > 30 && Dd.filter((p, i) => i && !dS.has(i) && dist(p, s.ball) < 5.5).length > 2) fails.push(`${tag}: three defenders off the script crowd the ball`);
    }
  });
});
/* every manager has his own press and block, a full typical XI, and no player's name on the pitch */
const seen = {};
for (const id in D.SEQ) for (const ph of ['press', 'block']) {
  const s = D.SEQ[id][ph]; if (!s) continue;
  const key = (s.variants || [s]).map(v => v.steps.map(x => x.cap).join('|')).join('#');
  if (seen[key]) fails.push(`${id}/${ph}: the same captions as ${seen[key]}`); else seen[key] = `${id}/${ph}`;
}
const surnames = new Set();
for (const m of D.M) {
  if (!m.xi || m.xi.p.length !== 11) { fails.push(`${m.id}: the typical XI needs 11 players`); continue; }
  m.xi.p.forEach(([n, t]) => { if (!n || !t) fails.push(`${m.id}: an XI row is missing a name or a note`); n.split(/[\s-]+/).filter(w => w.length > 3 && /^\p{Lu}/u.test(w)).forEach(w => surnames.add(w)); });
}
const nameRe = new RegExp(`(?<![\\p{L}])(${[...surnames].map(w => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})(?![\\p{L}])`, 'u');
for (const id in D.SEQ) for (const ph in D.SEQ[id]) (D.SEQ[id][ph].variants || [D.SEQ[id][ph]]).forEach(v => v.steps.forEach((st, si) => {
  for (const k of ['beat', 'cap']) { const hit = (st[k] || '').match(nameRe); if (hit) fails.push(`${id}/${ph}/step ${si + 1}: "${hit[1]}" in the pitch ${k === 'cap' ? 'caption' : 'title'}; use the role instead`); }
}));
const RP = JSON.parse(readFileSync(new URL('../data/real.json', import.meta.url)));
const RPS = Object.entries(RP).flatMap(([k, v]) => [].concat(v).map((rp, i) => [i ? `${k}#${i + 1}` : k, rp]));
for (const [k, rp] of RPS) {
  const r = buildReplay(rp);
  for (let n = 1; n < r.T.length; n++) for (const A of ['T', 'O']) r[A][n].forEach((p, i) => {
    const v = dist(p, r[A][n - 1][i]) / r.DT;
    if (v > 11.5) fails.push(`replay ${k}: player moves at ${v.toFixed(1)} m/s at ${(n * r.DT).toFixed(1)} s`);
    if (!inPitch(p)) fails.push(`replay ${k}: player off the pitch at ${(n * r.DT).toFixed(1)} s`);
  });
}
// the ball belongs to someone: off a pass it stays at a player's feet, and it never jumps
{
  let now = 0; globalThis.performance = { now: () => now };
  for (const id in D.SEQ) for (const ph in D.SEQ[id]) (D.SEQ[id][ph].variants || [D.SEQ[id][ph]]).forEach((v, vi) => {
    const list = simulate(v), M = Motion(); M.go(list[0], { snap: true });
    for (let i = 1; i < list.length; i++) {
      const s = list[i]; now = 0; M.go(s, { movers: s.movers, omovers: s.omovers, dur: 1700 });
      let prev = { ...M.ball }, flew = false;
      /* play each step to its end, as the page does (a recovery run can carry on after the ball has arrived) */
      for (let k = 1; k <= 200 && M.p < 9; k++) {
        now = k * 17; M.update(now);
        const tag = `${id}/${ph}${vi ? ' v' + vi : ''} step ${i}`, j = dist(M.ball, prev); prev = { ...M.ball };
        if (!M.inFlight && !flew && M.p < 9 && j > 0.8) fails.push(`${tag}: ball jumps ${j.toFixed(2)} m in one frame`);
        if (M.holder && !M.inFlight && M.p < 9) { const g = Math.min(...[...M.team, ...(M.opp || [])].map(p => dist(p, M.ball))); if (g > 3.2) fails.push(`${tag}: ball ${g.toFixed(1)} m from the player who has it`); }
        flew = M.inFlight;
      }
    }
  });
  for (const [k, rp] of RPS) { const r = buildReplay(rp); for (let n = 1; n < r.B.length; n++) { const v = dist(r.B[n], r.B[n - 1]) / r.DT; if (v > 36) fails.push(`replay ${k}: ball moves at ${v.toFixed(0)} m/s at ${(n * r.DT).toFixed(1)} s`); } }
}
/* movement looks like running: played back to back as the page does it, nobody starts or stops dead, and nobody moves
   faster than a very quick sprint sped up for the screen */
{
  let now = 0; globalThis.performance = { now: () => now };
  for (const id in D.SEQ) for (const ph in D.SEQ[id]) (D.SEQ[id][ph].variants || [D.SEQ[id][ph]]).forEach((v, vi) => {
    const list = simulate(v), M = Motion(); now = 0; M.go(list[0], { snap: true }); let P = null, V = null;
    for (let i = 1; i < list.length; i++) {
      const s = list[i]; let done = false, wait = 400, k = 0;
      M.go(s, { movers: s.movers, omovers: s.omovers, dur: 1500, next: list[i + 1], done: () => { done = true; } });
      while ((!done || wait > 0) && ++k < 400) {
        now += 16; if (done) wait -= 16; M.update(now);
        const X = [...M.team, ...(M.opp || [])].map(p => ({ x: p.x, y: p.y })), W = P && X.map((p, j) => ({ x: (p.x - P[j].x) / 0.016, y: (p.y - P[j].y) / 0.016 }));
        if (W) W.forEach((w, j) => {
          const sp = Math.hypot(w.x, w.y), ac = V ? Math.hypot(w.x - V[j].x, w.y - V[j].y) / 0.016 : 0, tag = `${id}/${ph}${vi ? ' v' + vi : ''} step ${i} player ${j}`;
          if (sp > 26) fails.push(`${tag}: moves at ${sp.toFixed(0)} m/s`); if (ac > 160) fails.push(`${tag}: jerks into or out of a run (${ac.toFixed(0)} m/s²)`);
        });
        V = W; P = X;
      }
    }
  });
}
/* players who react (live.js), in every move: the ball stays with its man and never jumps, nobody strays far
   from the drawn shape, receivers stay onside, and there is hardly a moment when both sides stand still */
{
  let now = 0; globalThis.performance = { now: () => now };
  const { Live, LEASH } = await import('../js/live.js'); let idle = 0, n = 0;
  for (const id in D.SEQ) for (const ph in D.SEQ[id]) (D.SEQ[id][ph].variants || [D.SEQ[id][ph]]).forEach((v, vi) => {
  const list = simulate(v), M = Live(Motion()); M.live = true; M.go(list[0], { snap: true });
  let pb = null, X0 = null, V = null, flew = false;
  for (let i = 1; i < list.length; i++) {
    const s = list[i]; let done = false, wait = 500, k = 0;
    M.go(s, { movers: s.movers, omovers: s.omovers, dur: 1500, next: list[i + 1], done: over => { done = true; if (over > 500) wait = 220; } });
    while ((!done || wait > 0) && ++k < 500) {
      now += 16; if (done) wait -= 16; M.update(now); const plan = [...M.team, ...(M.opp || [])].map(p => ({ ...p })), fly = M.inFlight, F = M.frame(now), X = [...F.T, ...(F.O || [])], tag = `live ${id}/${ph}/${vi} step ${i}`;
      X.forEach((p, j) => { if (!(dist(p, plan[j]) < LEASH.late + 2)) fails.push(`${tag}: player ${j} is ${dist(p, plan[j]).toFixed(1)} m from his place`); });
      if (pb && !fly && !flew && dist(F.B, pb) > 0.5) fails.push(`${tag}: ball jumps ${dist(F.B, pb).toFixed(2)} m`);
      if (M.holder && !fly && dist(F.B, X[M.holder.i + (M.holder.opp ? 11 : 0)]) > 6) fails.push(`${tag}: the ball gets away from the man who has it`);
/* the drawn move is onside (checked above): reacting must not undo that */
      if (fly && !flew && v.side === 'att' && M.tw.R && !M.tw.R.opp && !M.tw.H.opp) { const at = X => X.map(p => p.x).sort((a, b) => b - a)[1], x = F.T[M.tw.R.i].x; if (x > at(F.O) + 0.5 && x > F.B.x + 0.5 && plan[M.tw.R.i].x <= at(plan.slice(11)) + 0.5) fails.push(`${tag}: the receiver is offside`); }
      if (X0) { n++; if (!X.some((p, j) => dist(p, X0[j]) > 0.013)) idle++; } const W = X0 && X.map((p, j) => ({ x: (p.x - X0[j].x) / 0.016, y: (p.y - X0[j].y) / 0.016 })); if (W && V) W.forEach((w, j) => { const a = Math.hypot(w.x - V[j].x, w.y - V[j].y) / 0.016; if (a > 160) fails.push(`${tag}: player ${j} jerks (${a.toFixed(0)} m/s²)`); }); V = W; X0 = X.map(p => ({ ...p })); pb = { ...F.B }; flew = fly;
    }
    if (!done) fails.push(`live ${id}/${ph}/${vi} step ${i}: never ends`);
  }
  });
  if (idle / n > 0.05) fails.push(`live: nobody moves in ${Math.round(idle / n * 100)}% of frames`);
}
/* Manager vs Manager: every manager's block against every attacking move. The block keeps its authored shape with the
   ball at the centre circle, drops toward its goal as the ball comes on, keeps bodies in the box when the ball is
   there, picks up runners, and stays a realistic size (not crushed onto the goal line, not stretched to halfway). */
{
  const { vsDefender, zoneDefence } = await import('../js/engine.js');
  const { P } = await import('../js/util.js');
  const inBox = p => p.x > 88.5 && p.y > 13.84 && p.y < 54.16;
  for (const m of D.M) {
    const A = P(m.ph.block.p), z = zoneDefence(m.ph.block.p, !!m.ph.block.man)(A.map(() => ({ x: 0, y: 34 })), { x: 47, y: 34 });
    if (!m.ph.block.man && z.some((p, i) => i && dist(p, { x: 105 - A[i].x, y: 68 - A[i].y }) > 0.5)) fails.push(`versus ${m.id}: the block does not keep its authored shape with the ball at the centre circle`);
  }
  for (const aid in D.SEQ) for (const ph of ['attack', 'build', 'setp']) {
    const s = D.SEQ[aid][ph]; if (!s) continue;
    (s.variants || [s]).forEach((v, vi) => { if (v.side !== 'att') return; for (const dm of D.M) {
      const list = simulate(v, vsDefender(dm.ph.block.p, !!dm.ph.block.man, ph === 'setp'));
      list.forEach((st, si) => {
        const tag = `versus ${aid}/${ph}${vi ? ' v' + vi : ''} v ${dm.id} step ${si + 1}`, d = st.opp.slice(1), a = st.team.slice(1), b = st.ball;
        if (d.some(p => p.x > st.opp[0].x)) fails.push(`${tag}: a defender is behind his keeper`);
        if (st.opp.some(p => !inPitch(p))) fails.push(`${tag}: a defender is off the pitch`);
        if (!inBox(b)) return;
        const dB = d.filter(inBox).length, aB = a.filter(inBox).length, free = a.filter(inBox).filter(q => !d.some(p => dist(p, q) < 4)).length;
        if (dB < Math.min(3, aB + 1)) fails.push(`${tag}: ${dB} defender(s) in the box with the ball there and ${aB} attacker(s) in it`);
        if (free > 2) fails.push(`${tag}: ${free} attackers free in the box`);
        const xs = d.map(p => p.x), ys = d.map(p => p.y), L = Math.max(...xs) - Math.min(...xs), W = Math.max(...ys) - Math.min(...ys);
        if (L < 15 || W < 22) fails.push(`${tag}: the block is crushed (${L.toFixed(0)} m long, ${W.toFixed(0)} m wide)`);
        if (!dm.ph.block.man && L > 45) fails.push(`${tag}: the block is stretched ${L.toFixed(0)} m with the ball in the box`);
      });
    } });
  }
}
/* build your tactics: every option and role changes the board, the press jumps when its trigger says, moves stay on
   the pitch, every manager reads into valid tactics, no choice is always right, and nobody beats everyone */
{
  const TT = await import('../js/tactics.js');
  TT.setFams(D.FAM); TT.setStock(D.OS);
  const clone = T => JSON.parse(JSON.stringify(T));
  const mv = (T, ph) => ph === 'build' ? simulate(TT.buildSeq(T)) : ph === 'attack' ? simulate(TT.attackSeq(T)) : ph === 'press' ? simulate(TT.stockBuild(), TT.myPress(T)).map(TT.turn) : ph === 'block' ? simulate(TT.stockAttack(), TT.myBlock(T)).map(TT.turn) : [...simulate(TT.loseSeq(T)), ...simulate(TT.winSeq(T))];
  const diff = (a, b) => { if (a.length !== b.length) return 99; let s = 0, n = 0; a.forEach((x, i) => { for (let j = 1; j < 11; j++) { s += dist(x.team[j], b[i].team[j]); n++; } }); return s / n; };
  for (let f = 0; f < TT.FORMS.length; f++) {
    const T0 = TT.newTactics(f), F = TT.FORMS[f].name;
    for (const ph of ['build', 'attack', 'press', 'block', 'trans']) mv(T0, ph).forEach((s, i) => s.team.forEach((p, j) => { if (!inPitch(p)) fails.push(`tactics ${F} ${ph} step ${i + 1}: player ${j} off the pitch`); }));
    for (const ins of TT.INSTR) for (const o of ins.o) {
      if (o.v === T0.c[ins.ph][ins.id]) continue;
      const T = clone(T0); T.c[ins.ph][ins.id] = o.v; if (TT.isOff(T, ins.ph, ins.id)) continue;
      if (diff(mv(T, ins.ph), mv(T0, ins.ph)) < 0.8) fails.push(`tactics ${F}: ${ins.ph}.${ins.id} = ${o.v} does not visibly change the board`);
    }
    for (const s of TT.slots(TT.FORMS[f].k).slice(1)) for (const o of TT.roleOpts(T0, s.i)) {
      if (o.v === T0.r[s.i]) continue;
      const T = clone(T0); T.r[s.i] = o.v;
      if (Math.max(...['build', 'attack', 'trans'].map(ph => diff(mv(T, ph), mv(T0, ph)))) < 0.8) fails.push(`tactics ${F}: role ${o.v} for ${s.l} does not visibly change the board`);
    }
    if (JSON.stringify(TT.decode(TT.encode(T0))) !== JSON.stringify(T0)) fails.push(`tactics ${F}: share code does not round-trip`);
  }
  for (const h of ['high', 'mid']) {
    const first = tr => { const T = TT.newTactics(0); Object.assign(T.c.press, { height: h, trigger: tr, how: 'inside' }); return mv(T, 'press').findIndex(s => Math.min(...s.team.slice(1).map(p => dist(p, s.ball))) < 4); };
    const a = first('always'), f = first('fb'), b = first('back');
    if (a < 0 || f < 0 || b < 0) fails.push(`tactics: a ${h} press never reaches the ball`);
    else if (!(a < f) || !(f <= b)) fails.push(`tactics: ${h} press triggers do not fire in order (always ${a}, full-back ${f}, back pass ${b})`);
  }
  const PR = Object.fromEntries(D.M.map(m => [m.id, TT.theirProfile(m, D.SEQ)]));
  for (const m of D.M) { const t = TT.managerTactics(m, D.SEQ); for (const i of TT.INSTR) if (!i.o.some(o => o.v === t.c[i.ph][i.id])) fails.push(`tactics: ${m.id} has no valid ${i.ph}.${i.id}`); }
  const pts = T => { const Y = TT.myProfile(T); return D.M.reduce((a, m) => { const r = TT.judge(Y, PR[m.id]).r; return a + (r === 'w' ? 3 : r === 'd' ? 1 : 0); }, 0); };
  for (let f = 0; f < TT.FORMS.length; f++) { const p = pts(TT.newTactics(f)); if (p < 30 || p > 90) fails.push(`tactics ${TT.FORMS[f].name}: default team takes ${p} of 108 points`); }
  /* climb from the default by changing one thing at a time: even the best tactic found must lose or draw somewhere */
  let seed = 3; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let f = 0; f < TT.FORMS.length; f++) {
    let T = TT.newTactics(f), best = pts(T);
    for (let it = 0; it < 400; it++) {
      const T2 = clone(T);
      if (rand() < 0.6) { const i = TT.INSTR[Math.floor(rand() * TT.INSTR.length)]; T2.c[i.ph][i.id] = i.o[Math.floor(rand() * i.o.length)].v; }
      else { const s = TT.slots(TT.FORMS[f].k)[1 + Math.floor(rand() * 10)], o = TT.roleOpts(T2, s.i); T2.r[s.i] = o[Math.floor(rand() * o.length)].v; }
      const p = pts(T2); if (p >= best) { best = p; T = T2; }
    }
    if (best >= 106) fails.push(`tactics ${TT.FORMS[f].name}: a tactic takes ${best} of 108 points (${TT.encode(T)})`);
  }
}
/* build your tactics, the football: across random teams (every formation, role and instruction), team-mates never
   stand on top of each other, every pass goes to a player who was onside when it was played, "into midfield" never
   means a defender, the back line is goal-side when their attack reaches your third, and no single option of any
   instruction is right on average against the 36 managers */
{
  const TT = await import('../js/tactics.js');
  TT.setFams(D.FAM); TT.setStock(D.OS);
  let seed = 11; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rand() * a.length)];
  const teams = [];
  for (let n = 0; n < 1500; n++) {
    const f = Math.floor(rand() * TT.FORMS.length), T = TT.newTactics(f);
    for (const s of TT.slots(TT.FORMS[f].k).slice(1)) T.r[s.i] = pick(TT.roleOpts(T, s.i)).v;
    for (const i of TT.INSTR) T.c[i.ph][i.id] = pick(i.o).v;
    teams.push(T);
  }
  const DEF = ['fb', 'wb', 'cb', 'wcb'];
  for (const T of teams) {
    const code = TT.encode(T), sl = TT.slots(TT.FORMS[T.f].k);
    for (const fn of [TT.buildSeq, TT.attackSeq, TT.loseSeq, TT.winSeq]) {
      const seq = fn(T), L = simulate(seq);
      L.forEach((s, k) => {
        for (let i = 1; i < 11; i++) for (let j = i + 1; j < 11; j++) if (dist(s.team[i], s.team[j]) < 3) fails.push(`tactics ${code} ${fn.name} step ${k + 1}: two team-mates within 3 m`);
        const st = seq.steps[k];
        if (/undefined|null|NaN/.test(st.cap + st.beat)) fails.push(`tactics ${code} ${fn.name} step ${k + 1}: broken caption`);
        if (/midfield/.test(st.cap) && /^Into the/.test(st.cap) && typeof st.b === 'number' && DEF.includes(sl[st.b].t) && T.r[st.b] !== 'inv') fails.push(`tactics ${code} ${fn.name}: "${st.cap}" goes to a defender`);
        if (!k || typeof st.b !== 'number' || dist(L[k - 1].ball, s.ball) < 6) return;
        const a = L[k - 1], line = a.opp.map(p => p.x).sort((x, z) => z - x)[1], r = a.team[st.b];
        if (r.x > line + 0.5 && r.x > a.ball.x + 0.5) fails.push(`tactics ${code} ${fn.name} step ${k + 1}: the receiver was offside when the pass was played`);
      });
    }
    if (T.c.block.mark === 'zonal') simulate(TT.stockAttack(), TT.myBlock(T)).forEach((s, k) => {
      if (s.ball.x > 70 && s.ball.x < 90 && s.opp.slice(1).filter(p => p.x > s.ball.x).length < 4) fails.push(`tactics ${code} block step ${k + 1}: fewer than four defenders goal-side of the ball in your third`);
    });
  }
  const PR = Object.fromEntries(D.M.map(m => [m.id, TT.theirProfile(m, D.SEQ)]));
  const by = {};
  /* judged among 1500 coherent teams: a tactic that contradicts itself is meant to lose, whatever its options */
  const fair = [];
  while (fair.length < 1500) {
    const f = Math.floor(rand() * TT.FORMS.length), T = TT.newTactics(f);
    for (const s of TT.slots(TT.FORMS[f].k).slice(1)) T.r[s.i] = pick(TT.roleOpts(T, s.i)).v;
    for (const i of TT.INSTR) T.c[i.ph][i.id] = pick(i.o).v;
    if (!TT.critique(T).some(x => x.level === 'conflict')) fair.push(T);
  }
  for (const T of fair) {
    const Y = TT.myProfile(T), p = D.M.reduce((a, m) => { const r = TT.judge(Y, PR[m.id]).r; return a + (r === 'w' ? 3 : r === 'd' ? 1 : 0); }, 0);
    for (const i of TT.INSTR) { const k = i.ph + '.' + i.id, v = T.c[i.ph][i.id]; ((by[k] ||= {})[v] ||= []).push(p); }
  }
  for (const [k, o] of Object.entries(by)) {
    const means = Object.entries(o).map(([v, a]) => [v, a.reduce((x, y) => x + y, 0) / a.length]).sort((x, z) => z[1] - x[1]);
    if (means[0][1] - means[means.length - 1][1] > 8) fails.push(`tactics: ${k} = ${means[0][0]} averages ${means[0][1].toFixed(1)} points against ${means[means.length - 1][1].toFixed(1)} for ${means[means.length - 1][0]}: one option is nearly always right`);
  }
}
/* the staff room and the scoring of contradictions. Tactics that contradict themselves must lose to every manager (if
   any of them takes a point off anyone, the model is not finished); every conflict links to a real Tactics explained
   page; a coherent default team is not drawn into a draw against most of the managers */
{
  const TT = await import('../js/tactics.js');
  TT.setFams(D.FAM); TT.setStock(D.OS);
  const { existsSync } = await import('node:fs');
  const mk = (f, r, c) => { const T = TT.newTactics(f); if (r) T.r = r; for (const ph in c) Object.assign(T.c[ph], c[ph]); return T; };
  const BAD = [
    ['the analyst\'s broken 4-3-3: long with no target man, crosses through the middle, a man-to-man block told to cover the width', mk(0, null, { build: { route: 'long' }, attack: { focus: 'centre', final: 'cross' }, press: { height: 'high', how: 'man' }, block: { mark: 'man', compact: 'wide', line: 'high' } }), ['cross-centre', 'man-compact']],
    ['through balls and counters with no runner', mk(1, [null, 'over', 'stay', 'stay', 'over', 'dlp', 'dlp', 'ten', 'wing', 'f9', 'wing'], { attack: { focus: 'centre', final: 'through' }, block: { shape: 'one' }, trans: { win: 'counter' } }), ['through-no-runner', 'counter-nobody']],
    ['a high line nobody protects', mk(0, [null, 'over', 'stay', 'stay', 'over', 'dlp', 'b2b', 'mez', 'if', 'run', 'wing'], { press: { height: 'low' }, block: { line: 'high', mark: 'man', behave: 'stepup' }, trans: { lose: 'counterpress' } }), ['man-stepup', 'high-line-no-press', 'thin-rest']],
    ['crosses down the wrong flank after baiting the press and going long', mk(3, [null, 'hold', 'stay', 'stay', 'over', 'if', 'hold', 'hold', 'wing', 'run', 'run'], { build: { height: 'bait', route: 'long' }, attack: { focus: 'left', final: 'cross' }, block: { mark: 'man', compact: 'wide' } }), ['bait-long', 'no-width', 'man-compact']],
    ['two false 9s going long, cut-backs through the middle', mk(4, [null, 'stay', 'stay', 'stay', 'sup', 'hold', 'anchor', 'hold', 'sup', 'f9', 'f9'], { build: { route: 'long' }, attack: { focus: 'centre', final: 'cutback' } }), ['long-nobody', 'cutback-centre']]
  ];
  const PR = Object.fromEntries(D.M.map(m => [m.id, TT.theirProfile(m, D.SEQ)]));
  for (const [name, T, ids] of BAD) {
    const got = TT.critique(T).map(f => f.id);
    for (const id of ids) if (!got.includes(id)) fails.push(`staff room: ${name} (${TT.encode(T)}) is not warned about ${id}`);
    const Y = TT.myProfile(T), pts = D.M.filter(m => TT.judge(Y, PR[m.id]).r !== 'l').map(m => m.id);
    if (pts.length) fails.push(`scoring: ${name} (${TT.encode(T)}) still takes points off ${pts.join(', ')}`);
  }
  if (TT.critique(TT.newTactics(0)).some(f => f.level === 'conflict')) fails.push('staff room: the default tactics contradict themselves');
  let seed = 5; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647, pick = a => a[Math.floor(rand() * a.length)];
  const seen = new Set();
  for (let n = 0; n < 600; n++) {
    const f = Math.floor(rand() * TT.FORMS.length), T = TT.newTactics(f);
    for (const s of TT.slots(TT.FORMS[f].k).slice(1)) T.r[s.i] = pick(TT.roleOpts(T, s.i)).v;
    for (const i of TT.INSTR) T.c[i.ph][i.id] = pick(i.o).v;
    for (const x of TT.critique(T)) {
      seen.add(x.id);
      if (!existsSync(new URL(`../content/concepts/${x.c}.md`, import.meta.url)) || !x.cn) fails.push(`staff room: ${x.id} links to a missing Tactics explained page (${x.c})`);
      if (!TT.PHASES.some(p => p.k === x.ph) || /undefined|NaN/.test(x.t + x.x)) fails.push(`staff room: ${x.id} has a broken phase or text`);
    }
  }
  if (seen.size < 10) fails.push(`staff room: only ${seen.size} kinds of conflict ever fire across 600 random teams`);
  for (let f = 0; f < TT.FORMS.length; f++) { const Y = TT.myProfile(TT.newTactics(f)), d = D.M.filter(m => TT.judge(Y, PR[m.id]).r === 'd').length; if (d > 12) fails.push(`scoring: the default ${TT.FORMS[f].name} draws ${d} of ${D.M.length}`); }
}
/* the hand-checked engine readings of each manager ("eng" in data/site.json) name real instructions and roles that fit
   the player in that spot */
{
  const TT = await import('../js/tactics.js');
  TT.setFams(D.FAM);
  for (const m of D.M) {
    for (const [k, v] of Object.entries(m.eng?.c || {})) { const [ph, id] = k.split('.'), I = TT.INSTR.find(i => i.ph === ph && i.id === id); if (!I || !I.o.some(o => o.v === v)) fails.push(`${m.id}: engine reading ${k} = ${v} is not an option`); }
    for (const [i, v] of Object.entries(m.eng?.r || {})) { const s = TT.slots(m.fam)[+i]; if (!s || !(TT.ROLES[s.t] || []).some(o => o.v === v)) fails.push(`${m.id}: role ${v} does not fit spot ${i} (${s?.l})`); }
  }
}
if (fails.length) { console.error(fails.slice(0, 40).join('\n')); console.error(`${fails.length} problem(s)`); process.exit(1); }
console.log('Engine checks passed.');
