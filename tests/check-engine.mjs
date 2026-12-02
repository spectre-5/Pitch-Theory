// Numeric checks on the movement engine: run with `npm run check`.
import { readFileSync } from 'node:fs';
import { simulate, Motion } from '../js/engine.js';
import { buildReplay } from '../js/replay.js';
import { dist } from '../js/util.js';

const D = JSON.parse(readFileSync(new URL('../data/site.json', import.meta.url)));
const fails = [];
const inPitch = p => p.x >= 0 && p.x <= 105 && p.y >= 0 && p.y <= 68;

for (const id in D.SEQ) for (const ph in D.SEQ[id]) {
  const vs = D.SEQ[id][ph].variants || [D.SEQ[id][ph]];
  vs.forEach((v, vi) => simulate(v).forEach((s, si) => {
    const tag = `${id}/${ph}/${vi}/step ${si + 1}`;
    const def = s.side === 'att' ? s.opp : s.team, sg = s.side === 'att' ? 1 : -1;
    if (def.slice(1).some(p => p.x * sg > def[0].x * sg)) fails.push(`${tag}: a defender is behind his keeper`);
    if ([...s.team, ...s.opp].some(p => !inPitch(p))) fails.push(`${tag}: a player is off the pitch`);
    if (s.side === 'att' && s.ball.x > 100) {
      const last = Math.min(...s.team.slice(1).map(p => p.x));
      if (last < 55) fails.push(`${tag}: rest defence left at ${last.toFixed(0)} m when the ball is in the box`);
    }
  }));
}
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
      for (let k = 1; k <= 110; k++) {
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
if (fails.length) { console.error(fails.slice(0, 40).join('\n')); console.error(`${fails.length} problem(s)`); process.exit(1); }
console.log('Engine checks passed.');
