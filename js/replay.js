import { clamp } from './util.js';

/* Real moves are built offline by tools/realmove.py from StatsBomb open data: every touch (who, where, when) comes from
   the events; where 360 freeze-frames exist, every visible player's position at each event comes from them; anyone else
   holds his team's shape around the ball. The site only plays the result back: players on a smooth curve through
   frames 0.25 s apart, the ball (already at the feet of whoever has it) straight between frames 0.1 s apart. */
const cr = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);

export function buildReplay(r) {
  const P = r.P, n = P.length, dt = r.dt, Bk = r.B, nb = Bk.length, dur = r.dur;
  const players = t => {
    const f = clamp(t / dt, 0, n - 1), i = Math.min(n - 2, Math.floor(f)), u = f - i;
    const A = P[Math.max(0, i - 1)], B = P[i], C = P[i + 1], D = P[Math.min(n - 1, i + 2)], out = [];
    for (let j = 0; j < 22; j++) out.push({ x: cr(A[2 * j], B[2 * j], C[2 * j], D[2 * j], u), y: cr(A[2 * j + 1], B[2 * j + 1], C[2 * j + 1], D[2 * j + 1], u) });
    return out;
  };
  const ball = t => {
    const f = clamp(t / r.bdt, 0, nb - 1), i = Math.min(nb - 2, Math.floor(f)), u = f - i, a = Bk[i], b = Bk[i + 1];
    return { x: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, lift: a[2] + (b[2] - a[2]) * u };
  };
  const at = t => { const all = players(t), b = ball(t); return { T: all.slice(0, 11), O: all.slice(11), B: { x: b.x, y: b.y }, lift: b.lift, p: 9 }; };
  // a 0.1 s grid of the same thing, for checks and the ball trail
  const DT = 0.1, N = Math.round(dur / DT) + 1, T = [], O = [], B = [];
  for (let k = 0; k < N; k++) { const F = at(k * DT); T.push(F.T); O.push(F.O); B.push(F.B); }
  return { DT, dur, T, O, B, at };
}
