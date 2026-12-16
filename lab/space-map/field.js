/* Live space map: the model. Pure functions, no DOM, so the checks can run them in Node.

   Who owns a patch of grass is decided by who can get there first, not who stands nearest. Each player keeps running the
   way he is going for a reaction time, then sprints in a straight line to the spot. A winger already flying down the line
   owns the space in front of him long before he reaches it; a centre-back turning the wrong way owns less behind him. */

export const W = 105, H = 68;
export const VMAX = 7;        /* top running speed, m/s */
export const REACT = 0.5;     /* seconds a player carries on the way he is going before he changes direction */
export const BALL = 15;       /* average ground pass speed, m/s */
const TAU = 0.25;             /* soft minimum: two players arriving together both count */
const SIG = 0.4;              /* seconds of lead that make a patch about 92% one side's */

/* time for a player at p moving with velocity v to reach (x, y) */
export const reach = (p, v, x, y, react = REACT) => {
  const ex = p.x + v.x * react, ey = p.y + v.y * react;
  return react + Math.hypot(x - ex, y - ey) / VMAX;
};

/* velocity of every player, estimated from frame to frame and smoothed; a jump (a step skipped) resets it */
export function Tracker() {
  let prev = null, t0 = 0;
  const vel = { T: [], O: [] };
  const side = (now, was, key, dt) => now.map((p, i) => {
    const q = was && was[i], o = vel[key][i] || { x: 0, y: 0 };
    if (!q || dt <= 0 || dt > 0.25) return { x: 0, y: 0 };
    const rx = (p.x - q.x) / dt, ry = (p.y - q.y) / dt, s = Math.hypot(rx, ry);
    if (s > 12) return { x: 0, y: 0 };
    const k = 1 - Math.exp(-dt / 0.12);   /* about a tenth of a second of smoothing, the same at any frame rate */
    return { x: o.x + (rx - o.x) * k, y: o.y + (ry - o.y) * k };
  });
  return (F, now) => {
    const dt = (now - t0) / 1000;
    vel.T = side(F.T, prev && prev.T, 'T', dt);
    vel.O = F.O ? side(F.O, prev && prev.O, 'O', dt) : [];
    prev = { T: F.T.map(p => ({ ...p })), O: F.O ? F.O.map(p => ({ ...p })) : null }; t0 = now;
    return vel;
  };
}

/* the share of each cell that belongs to team T (0..1), on an nc x nr grid; also the soonest arrival of O, for pressure */
export function control(T, vT, O, vO, nc = W, nr = H, out = {}) {
  const n = nc * nr;
  if (!out.p || out.p.length !== n) { out.p = new Float32Array(n); out.tO = new Float32Array(n); out.tT = new Float32Array(n); }
  const cw = W / nc, ch = H / nr, A = T.map((p, i) => ({ x: p.x + vT[i].x * REACT, y: p.y + vT[i].y * REACT })), B = O.map((p, i) => ({ x: p.x + vO[i].x * REACT, y: p.y + vO[i].y * REACT }));
  const k = 1 / (VMAX * TAU);
  for (let r = 0; r < nr; r++) {
    const y = (r + 0.5) * ch;
    for (let c = 0; c < nc; c++) {
      const x = (c + 0.5) * cw; let sT = 0, sO = 0, mT = 99, mO = 99;
      /* soft minimum of arrival times: -tau * ln(sum exp(-t / tau)); the reaction time is common to everyone and cancels */
      for (let i = 0; i < A.length; i++) { const d = Math.hypot(x - A[i].x, y - A[i].y); sT += Math.exp(-d * k); if (d < mT) mT = d; }
      for (let i = 0; i < B.length; i++) { const d = Math.hypot(x - B[i].x, y - B[i].y); sO += Math.exp(-d * k); if (d < mO) mO = d; }
      const tT = -TAU * Math.log(sT + 1e-12), tO = -TAU * Math.log(sO + 1e-12), j = r * nc + c;
      out.p[j] = 1 / (1 + Math.exp(-(tO - tT) / SIG * 2.5));
      out.tT[j] = REACT + mT / VMAX; out.tO[j] = REACT + mO / VMAX;
    }
  }
  return out;
}

/* exact Voronoi cells of the players on the pitch: each one is the pitch clipped by the half-plane nearer him than each other player */
export function voronoi(pts) {
  const clip = (poly, a, b) => {   /* keep the part of poly nearer a than b */
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2, nx = b.x - a.x, ny = b.y - a.y, s = p => (p.x - mx) * nx + (p.y - my) * ny, out = [];
    for (let i = 0; i < poly.length; i++) {
      const p = poly[i], q = poly[(i + 1) % poly.length], sp = s(p), sq = s(q);
      if (sp <= 0) out.push(p);
      if ((sp < 0) !== (sq < 0) && sp !== sq) { const u = sp / (sp - sq); out.push({ x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u }); }
    }
    return out;
  };
  return pts.map((a, i) => {
    let poly = [{ x: 0, y: 0 }, { x: W, y: 0 }, { x: W, y: H }, { x: 0, y: H }];
    for (let j = 0; j < pts.length && poly.length; j++) if (j !== i && (pts[j].x !== a.x || pts[j].y !== a.y)) poly = clip(poly, a, pts[j]);
    return poly;
  });
}
export const area = poly => { let s = 0; for (let i = 0; i < poly.length; i++) { const p = poly[i], q = poly[(i + 1) % poly.length]; s += p.x * q.y - q.x * p.y; } return Math.abs(s) / 2; };

/* Passing lanes from the ball to each team-mate. The ball goes at BALL m/s; a defender cuts it out if he can reach a point
   on its line before the ball does. Defenders only react once the pass is struck, so they get a shorter run-up. */
export function lanes(ball, mates, vMates, from, defs, vDefs) {
  const out = [];
  mates.forEach((m, j) => {
    if (j === from) return;
    /* aim where the receiver will be when the ball arrives (one look ahead is enough) */
    let z = { ...m }, L = Math.hypot(z.x - ball.x, z.y - ball.y);
    const tt = 0.2 + L / BALL; z = { x: m.x + vMates[j].x * Math.min(1, tt) * 0.8, y: m.y + vMates[j].y * Math.min(1, tt) * 0.8 };
    z.x = Math.max(0, Math.min(W, z.x)); z.y = Math.max(0, Math.min(H, z.y)); L = Math.hypot(z.x - ball.x, z.y - ball.y);
    if (L < 4 || L > 48) return;
    let worst = -9, cut = null; const N = Math.ceil(L / 1.5);
    for (let k = 1; k <= N; k++) {
      const u = k / N, x = ball.x + (z.x - ball.x) * u, y = ball.y + (z.y - ball.y) * u, tb = 0.1 + L * u / BALL;
      if (L * u < 2) continue;   /* the passer shapes round a man at his elbow: only the line beyond the first two metres counts */
      if (L * (1 - u) < 1.6) break;   /* the last stride is the receiver's to win */
      for (let d = 0; d < defs.length; d++) {
        const td = reach(defs[d], vDefs[d], x, y, 0.3) - 0.12;   /* a defender can stretch a leg about a metre */
        const m2 = tb - td; if (m2 > worst) { worst = m2; if (m2 > 0.1 && !cut) cut = { x, y, u }; }
      }
    }
    out.push({ j, a: { ...ball }, z, L, risk: worst, state: worst > 0.1 ? 'cut' : worst > -0.3 ? 'tight' : 'open', cut });
  });
  return out;
}

/* summary numbers for the panel */
export function summary(g, nc, nr, ballX, dir) {
  let all = 0, ahead = 0, nAhead = 0, third = 0, nThird = 0;
  for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
    const v = g.p[r * nc + c], x = (c + 0.5) * W / nc; all += v;
    if ((x - ballX) * dir > 0) { ahead += v; nAhead++; }
    if (dir > 0 ? x > 70 : x < 35) { third += v; nThird++; }
  }
  return { share: all / (nc * nr), ahead: nAhead ? ahead / nAhead : 0, third: nThird ? third / nThird : 0 };
}
