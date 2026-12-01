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
if (fails.length) { console.error(fails.slice(0, 40).join('\n')); console.error(`${fails.length} problem(s)`); process.exit(1); }
console.log('Engine checks passed.');
