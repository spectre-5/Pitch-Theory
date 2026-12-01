import { clamp, dist, toward, eIO, OUR_GOAL, THEIR_GOAL } from './util.js';
import { holdLine, separate } from './engine.js';

/* Real moves: the ball path and every player on the ball come from StatsBomb events. Everyone else is modelled
   second by second: the side without the ball keeps a compact block that slides with the ball, holds a line,
   presses the carrier and tracks nearby runners; the side with it keeps its shape, follows the ball up and stays onside;
   the next receiver starts his run before the pass. Movement is speed-limited so nobody jumps. */
export function buildReplay(r) {
  const F = r.frames, dur = F[F.length - 1][0], DT = 0.1, N = Math.round(dur / DT) + 1;
  const seg = t => { let i = 0; while (i < F.length - 2 && F[i + 1][0] < t) i++; const a = F[i], b = F[Math.min(i + 1, F.length - 1)]; return { a, b, w: b[0] > a[0] ? clamp((t - a[0]) / (b[0] - a[0]), 0, 1) : 0 }; };
  const ballAt = t => { const { a, b, w } = seg(t); return { x: a[1][0] + (b[1][0] - a[1][0]) * w, y: a[1][1] + (b[1][1] - a[1][1]) * w }; };
  const rawAt = (t, s, i) => { const { a, b, w } = seg(t); return { x: clamp(a[s][2 * i] + (b[s][2 * i] - a[s][2 * i]) * w, 0.6, 104.4), y: clamp(a[s][2 * i + 1] + (b[s][2 * i + 1] - a[s][2 * i + 1]) * w, 0.6, 67.4) }; };
  const iv = { 2: Array.from({ length: 11 }, () => []), 3: Array.from({ length: 11 }, () => []) }, poss = [];
  F.forEach(f => {
    const b = { x: f[1][0], y: f[1][1] }, near = { 2: 0, 3: 0 };
    for (const s of [2, 3]) for (let i = 0; i < 11; i++) if (Math.hypot(f[s][2 * i] - b.x, f[s][2 * i + 1] - b.y) < 1.2) {
      near[s]++; const L = iv[s][i], last = L[L.length - 1];
      if (last && f[0] - last[1] < 0.45) last[1] = f[0]; else L.push([f[0], f[0]]);
    }
    if (near[2] && !near[3]) poss.push([f[0], 2]); else if (near[3] && !near[2]) poss.push([f[0], 3]);
  });
  const possAt = t => { let s = 2; for (const [pt, ps] of poss) { if (pt <= t + 1e-6) s = ps; else break; } return s; };
  const shape = {}, mB = { x: 0, y: 0 };
  F.forEach(f => { mB.x += f[1][0] / F.length; mB.y += f[1][1] / F.length; });
  for (const s of [2, 3]) shape[s] = Array.from({ length: 11 }, (_, i) => { let x = 0, y = 0, n = 0; F.forEach(f => { if (Math.hypot(f[s][2 * i] - f[1][0], f[s][2 * i + 1] - f[1][1]) < 1.2) return; x += f[s][2 * i]; y += f[s][2 * i + 1]; n++; }); return n ? { x: clamp(x / n, 2, 103), y: clamp(y / n, 2, 66) } : { x: f0(s, i).x, y: f0(s, i).y }; });
  function f0(s, i) { return { x: F[0][s][2 * i], y: F[0][s][2 * i + 1] }; }
  const ownGoal = s => s === 2 ? OUR_GOAL : THEIR_GOAL;
  function target(t) {
    const B = ballAt(t), ps = possAt(t), ds = ps === 2 ? 3 : 2, out = {};
    { // side with the ball (team 2 attacks right, team 3 attacks left)
      const dir = ps === 2 ? 1 : -1;
      let p = shape[ps].map(q => ({ x: q.x + (B.x - mB.x) * 0.5, y: q.y + (B.y - mB.y) * 0.3 }));
      p = p.map((q, i) => i ? { x: dir > 0 ? Math.max(q.x, B.x - 45) : Math.min(q.x, B.x + 45), y: q.y } : q);
      const line = dir > 0 ? Math.min(...p.slice(1).map(q => q.x)) : Math.max(...p.slice(1).map(q => q.x));
      p[0] = { x: dir > 0 ? clamp(line - 28, 3, 34) : clamp(line + 28, 71, 102), y: 34 + (B.y - 34) * 0.15 };
      out[ps] = p;
    }
    { // side without it
      const gx = ds === 2 ? 0 : 105;
      let d = shape[ds].map(q => ({ x: q.x + (B.x - mB.x) * 0.45, y: q.y + (B.y - mB.y) * 0.55 }));
      d = d.map((q, i) => i ? { x: q.x, y: B.y + (q.y - B.y) * 0.85 } : q);
      d = holdLine(d, B, gx);
      const order = d.map((q, i) => [dist(q, B), i]).filter(([, i]) => i).sort((a, c) => a[0] - c[0]);
      const g = ownGoal(ds), used = new Set();
      if (order[0][0] < 16 && Math.abs(B.x - gx) > 5) { const i = order[0][1]; d[i] = toward(B, g, 1.9); used.add(i); }
      if (order[1] && order[1][0] < 20) { const i = order[1][1]; const c = toward(B, g, 6.5); d[i] = { x: d[i].x + (c.x - d[i].x) * 0.6, y: d[i].y + (c.y - d[i].y) * 0.6 }; used.add(i); }
      const att = out[ps];
      d = d.map((q, i) => { if (!i || used.has(i)) return q; let best = null, bd = 10; att.forEach((a, j) => { if (!j) return; const dd = dist(q, a); if (dd < bd) { bd = dd; best = a; } }); if (!best) return q; const gs = toward(best, g, 2.2); return { x: q.x + (gs.x - q.x) * 0.45, y: q.y + (gs.y - q.y) * 0.45 }; });
      out[ds] = d;
    }
    // runs onto the ball, and the ball's real positions
    for (const s of [2, 3]) out[s] = out[s].map((q, i) => {
      const L = iv[s][i]; let p = q, lock = false;
      for (const [t0, t1] of L) {
        if (t >= t0 - 0.05 && t <= t1 + 0.05) { p = rawAt(t, s, i); lock = true; break; }
        if (t < t0 && t0 - t < 2.6) { const w = eIO(1 - (t0 - t) / 2.6), a = rawAt(t0, s, i); p = { x: p.x + (a.x - p.x) * w, y: p.y + (a.y - p.y) * w }; lock = t0 - t < 0.6; break; }
        if (t > t1 && t - t1 < 1.1) { const w = 1 - eIO((t - t1) / 1.1), a = rawAt(t1, s, i); p = { x: p.x + (a.x - p.x) * w, y: p.y + (a.y - p.y) * w }; }
      }
      p.lock = lock; return p;
    });
    // offside line for runners not about to receive
    { const dir = ps === 2 ? 1 : -1, dx = out[ds].map(q => q.x * dir).sort((a, c) => c - a), lineX = Math.max(dx[1], B.x * dir);
      out[ps] = out[ps].map((q, i) => i && !q.lock && q.x * dir > lineX + 0.3 ? { ...q, x: (lineX + 0.3) * dir } : q); }
    { const gx = ds === 2 ? 0 : 105, sg = gx > 50 ? 1 : -1, cap = gx > 50 ? 100.5 : -4.5;
      out[ds] = out[ds].map((q, i) => i && !q.lock && q.x * sg > cap ? { ...q, x: cap * sg } : q); }
    separate(out[2], out[3], B);
    return out;
  }
  const T = [], O = [], Bs = [];
  let cur = target(0);
  const pos = { 2: cur[2].map(p => ({ x: p.x, y: p.y })), 3: cur[3].map(p => ({ x: p.x, y: p.y })) };
  for (let n = 0; n < N; n++) {
    const t = n * DT, tg = n ? target(t) : cur, B = ballAt(t);
    for (const s of [2, 3]) pos[s].forEach((p, i) => {
      const q = tg[s][i], vmax = (q.lock ? 11 : 8) * DT, k = 1 - Math.exp(-DT / (q.lock ? 0.12 : 0.42));
      let dx = (q.x - p.x) * k, dy = (q.y - p.y) * k; const m = Math.hypot(dx, dy); if (m > vmax) { dx *= vmax / m; dy *= vmax / m; }
      p.x += dx; p.y += dy;
    });
    const tt = pos[2].map(p => ({ x: p.x, y: p.y })), oo = pos[3].map(p => ({ x: p.x, y: p.y }));
    T.push(tt); O.push(oo); Bs.push(B);
  }
  /* the ball belongs to whoever has it: while a player is on it, it stays at his feet as he is shown (not where the raw
     event says), and between touches it travels from where the last player let it go to where the next one takes it */
  const heldBy = t => { let best = null, bd = 1e9; for (const s of [2, 3]) iv[s].forEach((L, i) => { for (const [t0, t1] of L) if (t >= t0 - 0.05 && t <= t1 + 0.05) { const d = Math.hypot(rawAt(t, s, i).x - ballAt(t).x, rawAt(t, s, i).y - ballAt(t).y); if (d < bd) { bd = d; best = { s, i }; } } }); return best; };
  const H = Bs.map((_, n) => heldBy(n * DT));
  H.forEach((h, n) => { if (!h) return; const t = n * DT, raw = rawAt(t, h.s, h.i), rb = ballAt(t), p = (h.s === 2 ? T : O)[n][h.i]; let ox = rb.x - raw.x, oy = rb.y - raw.y; const m = Math.hypot(ox, oy); if (m > 1) { ox /= m; oy /= m; } Bs[n] = { x: p.x + ox, y: p.y + oy }; });
  for (let n = 0; n < N; n++) {
    if (H[n]) continue;
    let e = n; while (e + 1 < N && !H[e + 1]) e++;
    const corr = k => k < 0 || k >= N || !H[k] ? { x: 0, y: 0 } : { x: Bs[k].x - ballAt(k * DT).x, y: Bs[k].y - ballAt(k * DT).y };
    const cA = corr(n - 1), cB = corr(e + 1);
    for (let k = n; k <= e; k++) { const w = (k - n + 1) / (e - n + 2), rb = ballAt(k * DT); Bs[k] = { x: rb.x + cA.x + (cB.x - cA.x) * w, y: rb.y + cA.y + (cB.y - cA.y) * w }; }
    n = e;
  }
  return { DT, dur, T, O, B: Bs, at(t) { const f = clamp(t / DT, 0, N - 1), i = Math.min(N - 2, Math.floor(f)), w = f - i, L = (a, c) => a + (c - a) * w, mix = (A, C) => A.map((p, j) => ({ x: L(p.x, C[j].x), y: L(p.y, C[j].y) })); return { T: mix(T[i], T[i + 1]), O: mix(O[i], O[i + 1]), B: { x: L(Bs[i].x, Bs[i + 1].x), y: L(Bs[i].y, Bs[i + 1].y) }, lift: 0, p: 9 }; } };
}
