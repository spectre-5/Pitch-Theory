// Numeric checks on the movement engine: run with `npm run check`.
import { readFileSync } from 'node:fs';
import { simulate } from '../js/engine.js';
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
for (const k in D.RP) {
  const r = buildReplay(D.RP[k]);
  for (let n = 1; n < r.T.length; n++) for (const A of ['T', 'O']) r[A][n].forEach((p, i) => {
    const v = dist(p, r[A][n - 1][i]) / r.DT;
    if (v > 11.5) fails.push(`replay ${k}: player moves at ${v.toFixed(1)} m/s at ${(n * r.DT).toFixed(1)} s`);
    if (!inPitch(p)) fails.push(`replay ${k}: player off the pitch at ${(n * r.DT).toFixed(1)} s`);
  });
}
if (fails.length) { console.error(fails.slice(0, 40).join('\n')); console.error(`${fails.length} problem(s)`); process.exit(1); }
console.log('Engine checks passed.');
