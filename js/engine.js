import { reduce, clamp, dist, cp, f2, P, MV, toward, rnd, eIO, eOut } from './util.js';

/* ======================= ENGINE ======================= */
export function shiftAll(base, ref, b, k, gk) {
  const dx = (b.x - ref.x) * k.x, dy = (b.y - ref.y) * k.y;
  return base.map((p, i) => i === 0 && gk ? { x: clamp(p.x + dx * 0.5, 1.5, 103.5), y: clamp(p.y + dy * 0.3, 26, 42) } : { x: clamp(p.x + dx, 1.5, 103.5), y: clamp(p.y + dy, 2, 66) });
}
/* Defending side: never deeper than its six-yard line (the block squeezes instead), outfield never behind the keeper,
   keeper between 1 m and ~22 m off his line depending on the ball and his back line. */
export function holdLine(d, b, goalX) {
  const s = goalX > 50 ? 1 : -1, capS = goalX > 50 ? 98.6 : -6.4;
  const xs = d.slice(1).map(p => p.x * s), deep = Math.max(...xs), front = Math.min(...xs);
  if (deep > capS) {
    const k = front < capS - 6 ? (capS - front) / Math.max(1, deep - front) : 0.35;
    d = d.map((p, i) => { if (!i) return p; let x = front + (p.x * s - front) * k; if (front >= capS - 6) x = Math.min(p.x * s, capS); return { x: Math.min(x, capS) * s, y: p.y }; });
  }
  const back = s > 0 ? 105 - Math.max(...d.slice(1).map(p => p.x)) : Math.min(...d.slice(1).map(p => p.x));
  const off = clamp(Math.max(1 + dist(b, { x: goalX, y: 34 }) * 0.1, back - 30), 1.2, 22);
  d[0] = { x: goalX - s * off, y: clamp(34 + (b.y - 34) * 0.25, 29, 39) };
  return d;
}
/* the pressing player steps to the ball goal-side, but never onto or behind the goal line, and nobody presses a shot */
export function pressBall(def, b, goalX, reach, skip, support, gap = 1.9, from = null) {
  if (Math.abs(b.x - goalX) < 5) return -1;
  let pi = -1, pd = Infinity;
  /* a man the ball has already gone past cannot get goal-side of it to press */
  const s = goalX > 50 ? 1 : -1;
  /* the presser is the man who can get there first from where he really is, not from where the block will be */
  def.forEach((p, i) => { if (!i || (skip && skip[i]) || (b.x - p.x) * s > 5) return; const d = from ? Math.max(dist(p, b), dist(from[i], b) * 0.8) : dist(p, b); if (d < pd) { pd = d; pi = i; } });
  if (pd >= reach) return -1;
  const t = toward(b, { x: goalX, y: 34 }, gap), lim = goalX > 50 ? 103 : 2;
  def[pi] = { x: goalX > 50 ? Math.min(t.x, lim) : Math.max(t.x, lim), y: t.y };
  /* cover: the next nearest team-mate steps in behind the presser, so the press is a pair and not a lone runner */
  if (support) {
    let ci = -1, cd = Infinity; def.forEach((p, i) => { if (!i || i === pi || (skip && skip[i])) return; const d = dist(p, b); if (d < cd) { cd = d; ci = i; } });
    if (ci > 0 && cd < reach * 1.6) def[ci] = { x: def[ci].x + (def[pi].x - def[ci].x) * 0.3, y: def[ci].y + (def[pi].y - def[ci].y) * 0.3 };
  }
  return pi;
}
export function curveCtl(a, z, ball, strong) {
  const L = dist(a, z); if (L < 1) return null;
  const mx = (a.x + z.x) / 2, my = (a.y + z.y) / 2, px = -(z.y - a.y) / L, py = (z.x - a.x) / L;
  const s = (px * (ball.x - mx) + py * (ball.y - my)) >= 0 ? 1 : -1, bend = strong ? Math.min(3.2, L * 0.16) : Math.min(1.6, L * 0.08);
  return { x: mx + px * bend * s, y: my + py * bend * s };
}
export const bez = (a, c, z, u) => c ? { x: (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * c.x + u * u * z.x, y: (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * c.y + u * u * z.y } : { x: a.x + (z.x - a.x) * u, y: a.y + (z.y - a.y) * u };
export const curvePts = (a, c, z, n = 14) => Array.from({ length: n + 1 }, (_, k) => bez(a, c, z, k / n));
export function hull(pts) {
  if (pts.length < 3) return pts;
  const p = pts.slice().sort((a, b) => a.x - b.x || a.y - b.y), cr = (o, a, b) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x), lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of p.slice().reverse()) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  lo.pop(); up.pop(); return lo.concat(up);
}
/* The side with the ball moves up with it: every authored position is "where he stands for the ball at that moment",
   and as the ball moves on, players behind it follow (about 40% of the ball's progress), players ahead of it move less,
   and nobody is left more than ~44 m behind the ball. The keeper follows his back line. */
export function possessionShape(carry, anchors, b, dir) {
  return carry.map((p, i) => {
    const an = anchors[i]; if (!an) return { ...p };
    const behind = dir > 0 ? p.x < an.x : p.x > an.x;
    let x = p.x + (b.x - an.x) * (behind ? 0.4 : 0.15), y = p.y + (b.y - an.y) * 0.15;
    if (i) { x = dir > 0 ? Math.max(x, b.x - 44) : Math.min(x, b.x + 44); }
    return { x: clamp(x, 1.5, 103.5), y: clamp(y, 1.5, 66.5) };
  }).map((p, i, arr) => {
    if (i) return p;
    const line = dir > 0 ? Math.min(...arr.slice(1).map(q => q.x)) : Math.max(...arr.slice(1).map(q => q.x));
    return dir > 0 ? { x: clamp(Math.max(carry[0].x, line - 28), 3, 34), y: p.y } : { x: clamp(Math.min(carry[0].x, line + 28), 71, 102), y: p.y };
  });
}
/* How a team sets up without the ball, read from its authored low block. A deep block squeezes hard toward the ball and
   keeps its lines tight; a high one stays stretched across the pitch but steps up together when the ball is near. */
export function settleStyle(mean, man) {
  const d = clamp((55 - mean) / 27, 0, 1);
  return man ? { lat: 0.08, vert: 0, up: 0, man: true } : { lat: 0.12 + 0.24 * d, vert: 0.03 + 0.13 * d, up: (1 - d) * 2.4, man: false };
}
export const MID_STYLE = settleStyle(41, false);
/* Ball-side shift and compactness: players nearer the ball slide in toward it more than players on the far side, the
   lines close up on each other, and a pressing team's whole line steps up together when the ball is close to it. */
export function settle(def, b, goalX, st) {
  const s = goalX > 50 ? 1 : -1, out = def.slice(1).map(p => p.x * s).sort((a, c) => a - c), med = out[Math.floor(out.length / 2)];
  const near = Math.min(...def.slice(1).map(p => dist(p, b))), trig = clamp(1 - near / 26, 0, 1);
  return def.map((p, i) => {
    if (!i) return p;
    const w = clamp(1 - Math.abs(p.y - b.y) / 45, 0.3, 1);
    const x = (med + (p.x * s - med) * (1 - st.vert)) - st.up * trig;
    return { x: clamp(x * s, 1.5, 103.5), y: clamp(p.y + (b.y - p.y) * st.lat * w, 2, 66) };
  });
}
/* A manager's low block defending any move (Manager vs Manager). The block is authored with the ball at the centre
   circle; from there it moves the way a real block does instead of sliding rigidly with the ball:
   - Line height comes from how far the ball is from goal. A deep block holds its line until the ball gets close, a
     high line drops as the ball advances, and every line ends up between the six-yard line and the penalty spot when
     the ball reaches the byline. Further away than the authored ball, the line steps up with it.
   - The lines keep their order and spacing but close up on each other as the block drops.
   - The block slides toward the ball's side, the back line least, so the box is never left empty: when the ball is
     near goal the back line stays between the edges of the box.
   - Attackers in and around the box are picked up goal-side by the nearest free defender, and with the ball in a
     crossing position somebody covers the near post, the penalty spot and the far post.
   Works in "authored" coordinates (own goal at x = 0) and returns positions for the side defending the goal at x = 105. */
const BOX = p => p.x > 88.5 && p.y > 13.84 && p.y < 54.16;
export function zoneDefence(blockP, man, setp) {
  const A = P(blockP), o = A.slice(1), N = o.length;
  const sizes = shapeOf(A).split('-').map(Number);
  const order = o.map((p, i) => i + 1).sort((i, j) => A[i].x - A[j].x);
  const lineOf = new Array(A.length).fill(0); let k = 0;
  sizes.forEach((n, li) => { for (let c = 0; c < n; c++) lineOf[order[k++]] = li; });
  const nL = sizes.length, back = order.slice(0, Math.max(3, sizes[0]));
  const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
  /* at a set piece everyone defends like a deep block: the box is full and every runner is picked up */
  const g0 = mean(back.map(i => A[i].x)), deep = setp ? 1 : clamp((55 - mean(o.map(p => p.x))) / 27, 0, 1);
  /* how much each line follows the ball across: back line least, then midfield, the front players a little less */
  const latK = li => li === 0 ? 0.34 : li === nL - 1 ? 0.42 : 0.5;
  /* how far a defender will come to pick up a runner: a deep block has bodies near the box, a high line arrives late */
  const reach = 11 + 12 * deep;
  const REF = 58, slope = Math.max(0.55, (g0 - 5.5) / REF);
  let marks = null;
  return (att, b) => {
    const ba = { x: 105 - b.x, y: 68 - b.y };   /* the ball in authored coordinates */
    const wide = clamp((Math.abs(ba.y - 34) - 12) / 16, 0, 1), bdE = ba.x * (1 - 0.3 * wide);
    let gBack = ba.x >= REF ? g0 + (ba.x - REF) * 0.4 : clamp(Math.min(g0, 5.5 + bdE * slope), 5.5, g0);
    /* runners in behind: with the ball far away the line holds and leaves them offside; as the ball comes into the
       final third the line drops with the deepest runner instead of letting him in behind */
    const track = clamp((b.x - 55) / 20, 0, 1);
    if (track > 0) {
      const runner = Math.min(...att.slice(1).filter(q => dist(q, b) > 2).map(q => 105 - q.x));
      if (runner + 1.5 < gBack) gBack = Math.max(5.5, gBack + (runner + 1.5 - gBack) * track);
    }
    const dp = 1 - clamp(ba.x / REF, 0, 1);   /* 0 with the ball at the centre circle, ~1 on the byline */
    /* a deep block closes its lines right up; a high line's midfield is still getting back when the ball arrives */
    const vs = 1 - (0.14 + 0.22 * deep) * dp, ws = 1 - (0.08 + 0.06 * deep) * dp;
    const near = dp > 0.45;
    let d = A.map((p, i) => {
      if (!i) return { ...p };
      const li = lineOf[i];
      /* the front line drops least: a forward or two stay up for the counter */
      const front = li === nL - 1 && nL > 2;
      let x = gBack + (p.x - g0) * (front ? 1 - 0.12 * dp : vs);
      /* how deep each line will go: a deep block brings its midfield into the box, a pressing side keeps its midfield on
         the edge of the area and its forwards higher, ready to win the ball back */
      if (li > 0) x = Math.max(x, front ? 24 + 14 * (1 - deep) : 11 + 11 * (1 - deep));
      /* the slide stops once the ball is out near the touchline; at a dead ball the team stays centred on the box */
      let y = 34 + (p.y - 34) * ws + clamp(ba.y - 34, -24, 24) * latK(li) * (1 - 0.25 * dp * (li === 0)) * (setp ? 0.4 : 1);
      /* near players squeeze toward the ball a little more than far ones */
      y += clamp(ba.y - 34, -24, 24) * (0.06 + 0.1 * deep) * (setp ? 0.4 : 1) * clamp(1 - Math.abs(p.y - ba.y) / 40, 0, 1);
      if ((li === 0 || (setp && li < nL - 1)) && near) y = clamp(y, 13, 55);
      return { x: clamp(x, 5.5, 103.5), y: clamp(y, 2.5, 65.5) };
    }).map(p => ({ x: 105 - p.x, y: 68 - p.y }));
    /* man-oriented sides (Gasperini) keep the man they picked up at the start of the move, goal-side of him, with
       one spare: the most central defender stays free behind the duels and the attacker furthest from goal goes unmarked */
    if (man) {
      if (!marks) {
        const spare = back.slice().sort((i, j) => Math.abs(A[i].y - 34) - Math.abs(A[j].y - 34))[0];
        const left = att.map((q, j) => j).filter(j => j).sort((i, j) => att[i].x - att[j].x).slice(1), used = new Set();
        marks = d.map((p, i) => { if (!i || i === spare) return -1; let bi = -1, bd = 1e9; left.forEach(j => { if (used.has(j)) return; const dd = dist(p, att[j]); if (dd < bd) { bd = dd; bi = j; } }); used.add(bi); return bi; });
      }
      d = d.map((p, i) => i && marks[i] > 0 ? toward(att[marks[i]], { x: 105, y: 34 }, 1.8) : p);
    }
    /* the player who will press the ball is left to pressBall */
    let pi = -1, pd = 14; d.forEach((p, i) => { if (i && dist(p, b) < pd) { pd = dist(p, b); pi = i; } });
    if (b.x > 62) {
      const goal = { x: 105, y: 34 }, used = new Set([0, pi]);
      /* 1. pick up runners: attackers in the box or at its edge, nearest pairs first */
      const danger = att.map((q, j) => ({ q, j })).filter(({ q, j }) => j && dist(q, b) > 2 && q.x > 83 && q.y > 10 && q.y < 58);
      const pairs = [];
      danger.forEach(({ q, j }) => d.forEach((p, i) => { if (!used.has(i)) { const dd = dist(p, q); if (dd < reach) pairs.push({ i, j, dd }); } }));
      pairs.sort((u, v) => u.dd - v.dd);
      const done = new Set();
      for (const { i, j } of pairs) {
        if (used.has(i) || done.has(j)) continue;
        const q = att[j], w = (BOX(q) ? 1 : 0.75) * (0.75 + 0.25 * deep), t = toward(q, goal, 1.6);
        d[i] = { x: d[i].x + (t.x - d[i].x) * w, y: d[i].y + (t.y - d[i].y) * w };
        used.add(i); done.add(j);
      }
      /* 2. a ball in a crossing position: near post, penalty spot and far post are covered */
      if (b.x > 80 && Math.abs(b.y - 34) > 9) {
        const sg = Math.sign(b.y - 34);
        for (const z of [{ x: 100.5, y: 34 + sg * 3.5 }, { x: 95, y: 34 }, { x: 99.5, y: 34 - sg * 6 }]) {
          if (d.some((p, i) => i && dist(p, z) < 4.5)) continue;
          let ci = -1, cd = reach; d.forEach((p, i) => { if (!used.has(i) && dist(p, z) < cd) { cd = dist(p, z); ci = i; } });
          if (ci > 0) { d[ci] = { ...z }; used.add(ci); }
        }
      }
    }
    return d;
  };
}
/* the whole Versus defence. With the ball in the defending half it is the zone block above. With the ball deep in the
   other half it is the manager's own press, read from his press shape, and between the two it blends with the ball:
   a pressing team meets a goal kick high up, a deep team waits. Man-oriented pressers pick up a man each in their
   press, and how far the nearest player jumps to the ball depends on how high that manager presses.
   press (optional) is the manager's press phase: { p, b, man }. Without it the defence only ever blocks. */
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const mirror = p => ({ x: 105 - p.x, y: 68 - p.y });
export function vsDefender(blockP, man, setp, press) {
  const zone = zoneDefence(blockP, man, setp), A = P(blockP), high = clamp((55 - A.slice(1).reduce((s, p) => s + p.x, 0) / (A.length - 1)) / 27, 0, 1) < 0.5;
  const PR = press && !setp ? P(press.p).map(mirror) : null, refP = PR ? mirror({ x: press.b[0], y: press.b[1] }) : null;
  /* how high he presses: the press shape's outfield players, in metres from his own goal */
  const hp = PR ? PR.slice(1).reduce((s, p) => s + 105 - p.x, 0) / (PR.length - 1) : 0;
  const reachP = clamp(8 + (hp - 45) * 0.42, 8, 20), manP = !!(press && press.man);
  /* nobody covers more ground than a player can run while the ball travels: a deep block is already in place, a high
     line that has been played through is still running back when the ball arrives */
  let prev = null, pb = null, marks = null;
  const fn = (att, b) => {
    let d = zone(att, b);
    const w = PR ? smooth(44, 24, b.x) : 0;   /* 1 = fully in his press, 0 = fully in his block */
    if (w > 0) {
      let c = shiftAll(PR, refP, b, { x: 0.3, y: 0.45 }, true);
      if (manP) {
        if (!marks) { const used = new Set(); marks = c.map((p, i) => { if (!i) return -1; let bi = -1, bd = 1e9; att.forEach((q, j) => { if (!j || used.has(j)) return; const dd = dist(p, q); if (dd < bd) { bd = dd; bi = j; } }); used.add(bi); return bi; }); }
        /* a marker follows his man but never further than ~25 m from his place in the shape: nobody chases a keeper */
        c = c.map((p, i) => { if (!i || marks[i] < 0) return p; const t = toward(att[marks[i]], { x: 105, y: 34 }, 2.4); return dist(t, p) < 25 ? t : toward(p, t, 25); });
      }
      d = d.map((p, i) => i ? { x: p.x + (c[i].x - p.x) * w, y: p.y + (c[i].y - p.y) * w } : p);
    }
    if (prev) {
      const run = clamp(7 + dist(pb, b) * 0.42, 9, 19);
      d = d.map((p, i) => { const q = prev[i], m = dist(p, q); return !i || m <= run ? p : { x: q.x + (p.x - q.x) * run / m, y: q.y + (p.y - q.y) * run / m }; });
    }
    d = holdLine(d, b, 105); pressBall(d, b, 105, 14 + (reachP - 14) * w, null, high || (w > 0.5 && hp > 62));
    prev = d.map(p => ({ ...p })); pb = { ...b };
    return d;
  };
  fn.high = hp; fn.reach = reachP;
  return fn;
}
/* The defending side's back line: the outfield players whose authored spot is within 6 m of the deepest one. */
const backLineOf = (base, sg) => { const xs = base.map((p, i) => i ? p.x * sg : -Infinity), deep = Math.max(...xs); return base.map((p, i) => i > 0 && xs[i] > deep - 6); };
/* Hold the back line together: no unscripted back-line player more than a couple of metres off the line's height (the
   far-side one may sit a step deeper to cover). */
function lineUp(def, back, fixed, b, sg) {
  const ids = def.map((p, i) => i).filter(i => back[i] && !fixed[i]); if (ids.length < 2) return;
  const xs = ids.map(i => def[i].x * sg).sort((a, c) => a - c), line = xs[Math.floor(xs.length / 2)];
  const far = ids.reduce((a, i) => Math.abs(def[i].y - b.y) > Math.abs(def[a].y - b.y) ? i : a, ids[0]);
  ids.forEach(i => { const c = line + (i === far && ids.length > 3 ? 1.5 : 0), x = clamp(def[i].x * sg, c - 2.5, c + 2.5); def[i] = { x: x * sg, y: def[i].y }; });
}
/* Only the presser goes right up to the ball; his cover stays 4 m off, and everyone else keeps 6 m from it (near his own
   box only the 3 m that stops two men standing on the ball). A man who has slid too close goes back towards his zone,
   so the others hold their places instead of forming a ring around the ball. */
function unCrowd(def, zone, b, presser, cover, sg, deep) {
  def.forEach((p, i) => {
    if (!i || presser.has(i)) return; const min = deep ? 3 : cover.has(i) ? 4 : 6; if (dist(p, b) >= min) return;
    const z = zone[i]; let q = null;
    for (let t = 0.1; t <= 1.001; t += 0.1) { const c = { x: p.x + (z.x - p.x) * t, y: p.y + (z.y - p.y) * t }; if (dist(c, b) >= min) { q = c; break; } }
    if (!q) { const d = dist(z, b), ux = d < 0.1 ? -sg : (z.x - b.x) / d, uy = d < 0.1 ? 0 : (z.y - b.y) / d; q = { x: b.x + ux * min, y: b.y + uy * min }; }
    def[i] = { x: clamp(q.x, 1.5, 103.5), y: clamp(q.y, 2, 66) };
  });
}
/* A pass that gets through went past the defenders, not through them: an unscripted defender standing on its line when
   it is played is moved just off it, to the side he would have been screening from. */
function clearLane(D, a, z, fixed, gap = 2) {
  const L = dist(a, z); if (L < 6 || L > 30) return;
  D.forEach((p, i) => {
    if (!i || fixed[i]) return; const t = ((p.x - a.x) * (z.x - a.x) + (p.y - a.y) * (z.y - a.y)) / (L * L); if (t < 0.12 || t > 0.88) return;
    const c = { x: a.x + (z.x - a.x) * t, y: a.y + (z.y - a.y) * t }, d = dist(p, c); if (d >= gap) return;
    let nx = -(z.y - a.y) / L, ny = (z.x - a.x) / L; if ((p.x - c.x) * nx + (p.y - c.y) * ny < 0) { nx = -nx; ny = -ny; }
    const room = q => Math.min(...D.map((r, j) => j === i ? Infinity : dist(r, q)));
    const q1 = { x: c.x + nx * gap, y: c.y + ny * gap }, q2 = { x: c.x - nx * gap, y: c.y - ny * gap };
    if (room(q1) >= 3) D[i] = q1; else if (room(q2) >= 3) D[i] = q2;
  });
}
/* Every step is one moment of the move. The side with the ball moves up with it (possessionShape); the side without it
   defends from its authored shape: it slides to the ball, keeps its back line together, sends one presser and one cover,
   and keeps everyone else in his zone. A defender who is scripted to step out stays out while the ball is near him and
   then drifts back into the block. When the defending side wins the ball the roles swap there and then: the winners stop
   defending and stay where they won it, then support the counter; the losers counter-press with the nearest man and
   everyone else turns and runs back towards his own goal. */
export function simulate(seq, defend) {
  /* a block slides about a third of the way the ball goes across, and drops about a third of the way it goes forward */
  const att = seq.side === 'att', dir = att ? 1 : -1, k = seq.k ? { x: Math.min(0.38, seq.k[0]), y: Math.min(0.38, seq.k[1]) } : { x: 0.35, y: 0.38 };
  const teamBase = P(seq.base), oppBase = P(seq.opp), dBase = att ? oppBase : teamBase, dGoal = att ? 105 : 0, sg = dGoal > 50 ? 1 : -1;
  const style = att ? MID_STYLE : (seq.comp || MID_STYLE), back = backLineOf(dBase, sg);
  const carry = att ? cp(teamBase) : cp(oppBase), anchors = carry.map(() => null);
  const over = {}; let ref = null, prev = null, won = null; const out = [];
  seq.steps.forEach((st, si) => {
    const mvA = MV(att ? st.mv : st.om), mvD = MV(att ? st.om : st.mv);
    let b, mine, def;
    /* has the defending side just won it? a step whose ball is a spot, closer to a defender than to anyone in possession */
    /* (a step can say so outright with w: 1, or rule it out with w: 0) */
    if (!won && prev && !defend && !seq.mine && typeof st.b !== 'number' && st.w !== 0) {
      b = { x: st.b[0], y: st.b[1] };
      const D0 = (att ? prev.opp : prev.team).map((p, i) => mvD[i] || p), A0 = (att ? prev.team : prev.opp).map((p, i) => mvA[i] || p);
      const dd = Math.min(...D0.slice(1).map(p => dist(p, b))), da = Math.min(...A0.map(p => dist(p, b))), shot = b.x > 99 || b.x < 6;
      if (st.w === 1 || (!shot && dd < 2.6 && dd < da)) won = { carry: D0, anch: D0.map(() => ({ ...b })), lost: (att ? prev.team : prev.opp).map(p => ({ ...p })) };
    }
    if (won) {
      b = typeof st.b === 'number' ? (() => { const q = won.carry[st.b]; return { x: q.x - dir * 1.2, y: q.y + 0.4 }; })() : { x: st.b[0], y: st.b[1] };
      for (const i in mvD) { won.carry[i] = mvD[i]; won.anch[i] = { ...b }; }
      const W = possessionShape(won.carry, won.anch, b, -dir);
      /* the losers: scripted moves first; the nearest other man within 12 m counter-presses, the rest recover goal-side */
      const Lg = att ? 0 : 105, ls = Lg > 50 ? 1 : -1, Lo = won.lost;
      for (const i in mvA) Lo[i] = { ...mvA[i] };
      let pi = -1, pd = 12; Lo.forEach((p, i) => { if (i && !mvA[i] && dist(p, b) < pd) { pd = dist(p, b); pi = i; } });
      Lo.forEach((p, i) => {
        if (!i || mvA[i]) return;
        if (i === pi) { const t = toward(b, { x: Lg, y: 34 }, 3.5); Lo[i] = dist(p, t) > 8 ? toward(p, t, 8) : t; return; }
        const ahead = (p.x - b.x) * ls < 0, run = ahead ? 7 : 3;
        Lo[i] = { x: clamp(p.x + ls * run, 1.5, 103.5), y: clamp(p.y + (34 - p.y) * 0.08, 2, 66) };
      });
      won.lost = holdLine(Lo, b, Lg).map(p => ({ ...p }));
      mine = won.lost.map(p => ({ ...p })); def = W;
    } else {
      for (const i in mvA) { carry[i] = mvA[i]; anchors[i] = null; }
      if (typeof st.b === 'number') {
        const prevBall = prev ? prev.ball : null;
        let hp = anchors[st.b] && prevBall ? possessionShape(carry, anchors, prevBall, dir)[st.b] : carry[st.b];
        /* team-mates make their runs while he has it, so he does not stand still: he carries it on a few metres, into the
           room in front of him, which is also what gives the runners the moment to go */
        const same = prev && seq.steps[si - 1] && seq.steps[si - 1].b === st.b, runs = Object.keys(mvA).some(i => +i !== st.b && prev && dist(mvA[i], (att ? prev.team : prev.opp)[i]) > 6);
        if (same && runs && !mvA[st.b]) {
          const PD = att ? prev.opp : prev.team, goal = { x: att ? 105 : 0, y: 34 };
          let go = toward(hp, { x: hp.x + dir * 10, y: hp.y + (goal.y - hp.y) * 0.25 }, 4.5);
          if (PD.some((p, i) => i && dist(p, go) < 2.5)) go = toward(hp, go, 1.5);
          hp = { x: clamp(go.x, 2, 103), y: clamp(go.y, 2, 66) }; carry[st.b] = { ...hp }; anchors[st.b] = null;
        }
        b = { x: clamp(hp.x + (att ? 1.2 : -1.2), 0.5, 104.5), y: hp.y + 0.4 };
      } else b = { x: st.b[0], y: st.b[1] };
      anchors.forEach((a, i) => { if (!a) anchors[i] = { ...b }; });
      if (!ref) ref = { ...b };
      mine = possessionShape(carry, anchors, b, dir);
      if (typeof st.b === 'number') mine[st.b] = { x: b.x - (att ? 1.2 : -1.2), y: b.y - 0.4 };
      if (defend) def = defend(cp(mine), b, si);
      else {
        const zone = shiftAll(dBase, ref, b, att ? { x: 0.35, y: 0.38 } : k, true), blk = settle(zone, b, dGoal, style);
        /* scripted defenders: placed where the script says this step; afterwards they keep their place relative to the
           block while the ball stays within ~16 m of them, and drift back into it (half the way each step) once it has gone */
        for (const i in mvD) over[i] = { off: { x: mvD[i].x - blk[i].x, y: mvD[i].y - blk[i].y }, w: 1 };
        def = blk.map(p => ({ ...p }));
        const fixed = {};
        for (const i in over) {
          const o = over[i];
          /* a man who stepped out to the ball in an earlier step gets back into the block once it has been moved on */
          if (!mvD[i]) { const at = { x: blk[i].x + o.off.x * o.w, y: blk[i].y + o.off.y * o.w }; if (dist(at, b) > 16 || (prev && dist(prev.ball, b) > 10)) o.w *= 0.5; }
          if (o.w < 0.2) { delete over[i]; continue; }
          def[i] = { x: blk[i].x + o.off.x * o.w, y: blk[i].y + o.off.y * o.w }; fixed[i] = true;
        }
        /* a run is followed: the man nearest the runner when he sets off goes with him part of the way, goal-side, further
           when the run is in behind than when it comes short (a defender stepping out leaves a hole behind him) */
        if (prev) {
          const PA = att ? prev.team : prev.opp, PD = att ? prev.opp : prev.team, used = new Set();
          for (const i in mvA) {
            const a0 = PA[i], z = mine[i]; if (+i === 0 || dist(a0, z) < 6 || (typeof st.b === 'number' && +i === st.b)) continue;
            let j = -1, jd = 8; PD.forEach((p, k) => { if (k && !fixed[k] && !used.has(k) && dist(p, a0) < jd) { jd = dist(p, a0); j = k; } });
            if (j < 0) continue; used.add(j);
            const deeper = Math.abs(z.x - dGoal) < Math.abs(a0.x - dGoal), w = deeper ? 0.75 : 0.4;
            const t = toward(z, { x: dGoal, y: 34 }, 2.2), from = def[j];
            def[j] = { x: from.x + (t.x - from.x) * w, y: from.y + (t.y - from.y) * w }; fixed[j] = true;
          }
        }
        lineUp(def, back, fixed, b, sg);
        def = holdLine(def, b, dGoal);
        /* nobody in front of the back line drops behind it: midfielders stay at least 4 m ahead of the line's height */
        { const g = p => Math.abs(p.x - dGoal), lb = def.map((p, i) => back[i] ? g(p) : null).filter(v => v !== null).sort((x, y) => x - y), Lb = lb[Math.floor(lb.length / 2)];
          def.forEach((p, i) => { if (!i || back[i] || fixed[i] || g(p) >= Lb + 4) return; def[i] = { x: dGoal - sg * (Lb + 4), y: p.y }; }); }
        /* only this step's scripted men hold their spot whatever happens; one left over from an earlier step still gives
           the ball room if it has come to him */
        const keep = new Set(Object.keys(mvD).map(Number)), cover = new Set();
        const nearestFree = skip => { let ci = -1, cd = 14; def.forEach((p, i) => { if (i && !fixed[i] && !skip.has(i) && (b.x - p.x) * sg <= 5 && dist(p, b) < cd) { cd = dist(p, b); ci = i; } }); return ci; };
        const carryOn = prev && typeof st.b === 'number' && seq.steps[si - 1] && seq.steps[si - 1].b === st.b;
        /* a dribble that goes past his man (by: 1): the man he beat is left a stride behind the ball, chasing */
        let beaten = -1;
        if (carryOn && st.by) {
          const PD = att ? prev.opp : prev.team; let bd = 9;
          PD.forEach((p, i) => { if (i && !fixed[i] && dist(p, prev.ball) < bd) { bd = dist(p, prev.ball); beaten = i; } });
          if (beaten > 0) { const side = PD[beaten].y < b.y ? -1 : 1; def[beaten] = { x: b.x - sg * 2.6, y: clamp(b.y + side * 1.4, 2, 66) }; keep.add(beaten); def.beaten = beaten; }
        }
        if (!Object.keys(fixed).some(i => dist(def[i], b) < 7)) {
          const pi = pressBall(def, b, dGoal, seq.press || 18, beaten > 0 ? { ...fixed, [beaten]: true } : fixed, style.up > 0.4, carryOn ? 3.4 : 1.9, prev ? (att ? prev.opp : prev.team) : null);
          if (pi > 0) keep.add(pi);
          const ci = nearestFree(keep); if (ci > 0) cover.add(ci);
        } else if (!Object.keys(mvD).some(i => dist(def[i], b) >= 5 && dist(def[i], b) < 12)) { const ci = nearestFree(keep); if (ci > 0) cover.add(ci); }
        unCrowd(def, zone, b, keep, cover, sg, Math.abs(b.x - dGoal) <= 28);
        cover.forEach(i => keep.add(i));
        def.fixed = fixed; def.keep = keep;
      }
    }
    /* nobody off the script covers more than ~16 m in one moment of play: a block that has further to go is still
       getting there at the next step, as real ones are */
    if (prev && !defend && !seq.mine) {
      const cap = (arr, was, sc, keepI) => arr.forEach((p, i) => { if (!i || sc[i] || keepI.has(i)) return; const q = was[i]; if (dist(p, q) > 16) arr[i] = toward(q, p, 16); });
      const holder = typeof st.b === 'number' ? st.b : -1;
      cap(mine, won ? (att ? prev.team : prev.opp) : (att ? prev.team : prev.opp), won ? mvA : { ...mvA, ...(holder >= 0 ? { [holder]: 1 } : {}) }, new Set());
      cap(def, att ? prev.opp : prev.team, won ? mvD : (def.fixed || {}), new Set([...(def.keep || [])]));
    }
    separate(mine, def, b);
    if (seq.fix) seq.fix(mine, def, b, si === seq.steps.length - 1);
    /* the ball got through: the defenders it passed were not standing on its line when it was played */
    if (prev && !won && !defend && dist(prev.ball, b) > 6) { const PD = att ? prev.opp : prev.team; clearLane(PD, prev.ball, b, prev.dFixed || {}); }
    const team = att ? mine : def, opp = att ? def : mine;
    const arrows = [], mvT = MV(st.mv), mvO = defend ? {} : MV(st.om);
    if (prev) {
      if (dist(prev.ball, b) > 6) arrows.push({ kind: 'pass', a: { ...prev.ball }, z: { ...b }, c: dist(prev.ball, b) > 28 ? curveCtl(prev.ball, b, { x: 52, y: 34 }, false) : null });
      for (const i in mvT) { const a = prev.team[i], z = team[i]; if (dist(a, z) > 4) arrows.push({ kind: att ? 'run' : 'press', a: { ...a }, z: toward(z, a, 2.4), c: (st.ctl && st.ctl[i]) || curveCtl(a, z, b, true) }); }
      for (const i in mvO) { const a = prev.opp[i], z = opp[i]; if (dist(a, z) > 4) arrows.push({ kind: att ? 'press' : 'orun', a: { ...a }, z: toward(z, a, 2.4), c: curveCtl(a, z, b, false) }); }
    }
    out.push({ team, opp, ball: b, side: seq.side, arrows, beaten: def && def.beaten ? { i: def.beaten, opp: att } : null, vac: (st.vac || []).filter(() => prev).map(i => ({ ...prev.team[i] })), zones: st.zone || [], spot: st.spot || [], float: st.float || [], rest: st.rest || seq.rest || [], cap: st.cap || '', beat: st.beat || '', ctl: st.ctl || null, movers: new Set(Object.keys(mvT).map(Number)), omovers: new Set(Object.keys(mvO).map(Number)) });
    prev = out[out.length - 1]; prev.dFixed = won ? {} : Object.fromEntries(Object.keys(MV(att ? st.om : st.mv)).map(i => [i, true])); prev.won = !!won;
  });
  /* The shape named in the corner. Mid-press or mid-recovery the lines break up and a count of them reads as nonsense
     (1-5-4, 3-3-4), so a step whose lines do not make a formation keeps the last one that did, and the moment the
     ball changes hands names none. */
  const ok = sh => shapeOk(sh, seq.side === 'att');
  let good = ok(shapeOf(P(seq.base))) ? shapeOf(P(seq.base)) : '';
  out.forEach(s => { const sh = shapeOf(s.team); if (ok(sh)) good = sh; s.shape = s.won ? '' : good; });
  return out;
}
/* a count of lines that a coach would call a formation: three or four lines; without the ball three to five at the back
   and no more than three up front (four only in the 4-2-4 that presses high); with it two to five at the back and up to
   five across the front (2-3-5, 3-2-5) */
export function shapeOk(sh, withBall) {
  const f = sh.split('-').map(Number), n = f.length;
  if (n < 3 || n > 4 || f.some(v => v < 1) || /1-1/.test(sh)) return false;
  if (withBall) return f[0] >= 2 && f[0] <= 5 && f[n - 1] <= 5;
  return f[0] >= 3 && f[0] <= 5 && (f[n - 1] <= 3 || sh === '4-2-4');
}

/* How far along his run a player is, as a share of it, after a share u of its time: he builds up speed, holds it, then
   slows into his spot (a and b are the shares of the time spent speeding up and slowing down). With e above 0 he is
   still moving at that share of his top speed when he gets there, because the next step takes him on the same way. */
const ramp = x => x * x * x * (1 - x / 2);
export function pace(u, a, b, e = 0) {
  const A = 1 - a / 2 - (1 - e) * b / 2;
  if (u < a) return a * ramp(u / a) / A;
  if (u < 1 - b) return (u - a / 2) / A;
  const w = (u - 1 + b) / b; return (1 - b - a / 2 + b * (w - (1 - e) * ramp(w))) / A;
}
/* the sprint speed runs are timed by (m/s), the time to reach it and to slow down again (s), and how long a player who
   is already moving takes to give up his old direction, or to coast to a walk (s) */
const VMAX = 8.6, UP = 0.42, DOWN = 0.5, TURN = 0.5, COAST = 0.4;

export function Motion() {
  const S = { team: null, opp: null, ball: { x: 52.5, y: 34 }, tw: null, holder: null, loft: 0, inFlight: false, p: 9, passAt: 0, T: 1 };
  const findHolder = (T, O, B) => { let best = null, bd = 3; T.forEach((p, i) => { const d = dist(p, B); if (d < bd) { bd = d; best = { i, opp: false }; } }); if (O) O.forEach((p, i) => { const d = dist(p, B); if (d < bd) { bd = d; best = { i, opp: true }; } }); return best; };
  S.go = (st, o = {}) => {
    const toT = cp(st.team), toO = st.opp ? cp(st.opp) : null, B = st.ball, glide = o.snap && o.glide && S.team && !reduce && !!S.opp === !!toO;
    if (!S.team || (o.snap && !glide) || reduce) { S.tw = null; S.team = toT; S.opp = toO; S.ball = { ...B }; S.loft = 0; S.inFlight = false; S.p = 9; S.passAt = 0; S.T = 1; S.holder = findHolder(toT, toO, B); o.done && o.done(); return; }
    if (toO && !S.opp) S.opp = cp(toO);
    if (!toO) S.opp = null;
    /* everyone keeps the speed he has when a new step begins, so one step runs into the next without a dead stop */
    const nowT = performance.now(), vel = S.tw ? S.tw.vel(nowT) : null;
    if (glide) {
      /* a new phase or a restart: both sides move across to their new places instead of jumping there */
      const T = 620, pl = (from, to) => from.map((a, i) => ({ a: { ...a }, z: to[i], d0: 0, d1: 1, up: 0.5, dn: 0.5, e: 0 })), pT = pl(S.team, toT), pO = toO ? pl(S.opp, toO) : null, R = findHolder(toT, toO, B), a = { ...S.ball };
      S.passAt = 0; S.passDur = 0; S.passArrow = null; S.T = 1;
      S.tw = { t0: nowT, T, pT, pO, at: (h, t) => pos((h.opp ? pO : pT)[h.i], t), ball: { kind: 'glide', a, s: 1, e: 1 }, H: null, R, B: { ...B }, end: 1, glide: true, vel: () => null };
      S.p = 9; S.holder = null; S.inFlight = false; S.loft = 0; o.done && o.done(0); return;
    }
    const mv = o.movers || new Set(), om = o.omovers || new Set(), T = (o.dur || 1700) * (o.slow || 1), sec = T * (o.rate || 1) / 1000;
    /* the share of the step a run of d metres needs at a realistic speed */
    const need = d => (d / VMAX + (UP + DOWN) / 2 * Math.min(1, d / 6)) / sec;
    /* fit the speeding up and slowing down to the time he has, and see whether his next run carries on the same way */
    const fit = (p, n) => {
      const D = Math.max(0.05, (p.d1 - p.d0) * sec), k = Math.min(1, 0.92 * D / (UP + DOWN)); p.up = UP * k / D; p.dn = DOWN * k / D; p.e = 0; p.ve = null;
      if (n) p.n = n; if (!p.n) return p;
      const f = p.c || p.a, ax = p.z.x - f.x, ay = p.z.y - f.y, bx = p.n.x - p.z.x, by = p.n.y - p.z.y, la = Math.hypot(ax, ay), lb = Math.hypot(bx, by);
      if (la > 2 && lb > 3) {
        const cos = (ax * bx + ay * by) / la / lb; if (cos < 0.2) return p;
        p.e = 0.4 * cos * Math.min(1, lb / 8); const w = p.e / (1 - p.up / 2 - (1 - p.e) * p.dn / 2) / (p.d1 - p.d0) * (p.c ? 2 : 1); p.ve = { x: ax * w, y: ay * w };
      }
      return p;
    };
    /* runs do not all start on the same beat: the mover nearest the ball goes first, the next a moment later, so one run
       draws a defender and the next goes into the space he leaves */
    const rank = (from, set) => new Map([...set].sort((i, j) => dist(from[i], B) - dist(from[j], B)).map((i, k) => [i, k]));
    const mvRank = rank(S.team, mv), omRank = S.opp ? rank(S.opp, om) : new Map();
    const plan = (from, to, isT) => from.map((a, i) => {
      const z = to[i], mover = isT ? mv.has(i) : om.has(i), c = (isT && st.ctl && st.ctl[i]) || curveCtl(a, z, B, mover);
      /* a run takes as long as a sprint would (about 8.6 m a second): a long one is still going when a short one has ended */
      if (mover) { const d0 = Math.min(0.22, (isT ? mvRank : omRank).get(i) * 0.055); return { a: { ...a }, z, c, d0, d1: Math.min(1.8, Math.max(0.9, d0 + need(dist(a, z)))), mover }; }
      const j = i + (isT ? 0 : 20), d0 = clamp(0.05 + dist(a, B) / 70 * 0.34 + rnd(j, 1) * 0.07, 0.04, 0.46);
      return { a: { ...a }, z, c, d0, d1: Math.min(1.6, Math.max(d0 + (1 - d0) * (0.7 + 0.3 * rnd(j, 2)), d0 + need(dist(a, z)))), mover: false };
    }).map((p, i) => {
      const v = vel && (isT ? vel.T : vel.O); if (v && v[i]) p.v = { x: v[i].x * T, y: v[i].y * T, t: TURN / sec };
      p.coast = COAST / sec; const n = o.next && (isT ? o.next.team : o.next.opp); return fit(p, n && n[i]);
    });
    const pT = plan(S.team, toT, true), pO = S.opp && toO ? plan(S.opp, toO, false) : null;
    /* The ball belongs to someone: the player who has it carries it (ball a stride ahead of his feet), releases it from
       wherever he has got to, and it travels to the spot where the receiver will be when it arrives. */
    const at = (h, t) => pos((h.opp ? pO : pT)[h.i], t);
    const H = findHolder(S.team, pO ? S.opp : null, S.ball), R = findHolder(toT, pO ? toO : null, B);
    const offA = H ? { x: S.ball.x - at(H, 0).x, y: S.ball.y - at(H, 0).y } : null, offZ = R ? (q => ({ x: B.x - q.x, y: B.y - q.y }))((R.opp ? pO : pT)[R.i].z) : null;
    let ball;
    if (H && R && H.i === R.i && H.opp === R.opp) ball = { kind: 'dribble', s: 1, e: 1 };
    else if (!H && !R && dist(S.ball, B) < 0.6) ball = { kind: 'still', s: 1, e: 1 };
    else {
      const shot = (B.x > 103.5 || B.x < 1.5) && Math.abs(B.y - 34) < 6;
      const rd = R ? (R.opp ? pO : pT)[R.i].d1 : 0.92;
      let tt = Math.min(0.7, (S.live ? 240 + dist(S.ball, B) * 24 : 260 + dist(S.ball, B) * 15) / T) * (shot ? 0.55 : 1);
      /* nobody has it (a step skipped mid-pass): it carries straight on to the next player instead of waiting */
      const e0 = H ? clamp(rd - 0.04, tt + 0.06, Math.max(0.94, rd - 0.04)) : clamp(tt, 0.15, 0.94), e = H ? Math.min(e0, Math.max(shot ? 0.6 : 0.72, tt + 0.06)) : e0, s = H ? Math.max(0.04, e - tt) : 0; tt = e - s;
      const a = H ? add(at(H, s), offA) : { ...S.ball }, z = R ? add(at(R, e), offZ) : { ...B }, L = dist(a, z);
      ball = { kind: 'pass', s, e, a, z, c: L > 28 ? curveCtl(a, z, { x: 52, y: 34 }, false) : null, loft: L > 28 && !shot, high: clamp(0.5 + (L - 28) / 45, 0.5, 1.1), drag: shot ? 0.1 : clamp(0.1 + L / 70, 0.12, 0.5), shot: !!(shot || st.shot) && !!H && !H.opp, out: (st.shot && st.shot.out) || 'goal' };
    }
    /* Taking a man on: the dribbler bends his run around the defender instead of through him, and the defender holds his
       ground, jockeying back half a step, until the dribbler is on him; only then does he turn and chase, a stride behind. */
    if (ball.kind === 'dribble' && st.beaten && st.beaten.opp !== H.opp) {
      const P = st.beaten.opp ? pO : pT, q = P && P[st.beaten.i], h = (H.opp ? pO : pT)[H.i];
      if (q && h) {
        const L = dist(h.a, h.z), mx = (h.a.x + h.z.x) / 2, my = (h.a.y + h.z.y) / 2, px = -(h.z.y - h.a.y) / (L || 1), py = (h.z.x - h.a.x) / (L || 1);
        const sd = (q.a.x - mx) * px + (q.a.y - my) * py >= 0 ? -1 : 1, bend = Math.min(4.5, 1.2 + L * 0.3);
        if (L > 2) h.c = { x: mx + px * bend * sd, y: my + py * bend * sd };
        const back = toward(q.a, q.z, Math.min(1.5, dist(q.a, q.z) * 0.3));
        q.c = back; q.d0 = 0.42; q.d1 = Math.min(1.6, Math.max(1, 0.42 + need(dist(q.a, q.z)))); q.mover = true;
      }
    }
    /* The side without the ball reacts to the pass; it does not read it in advance. Until the ball is released a defender
       may only close down the man on the ball; every other move starts once the pass is played, at sprinting speed at
       most, so a long recovery run carries on after the ball has arrived and the step lasts until he gets there. */
    let end = Math.max(1, ...pT.map(p => p.d1), ...(pO || []).map(p => p.d1));
    if (ball.kind === 'pass' && H) {
      const P = H.opp ? pT : pO, from = H.opp ? S.team : S.opp;
      if (P) P.forEach((p, i) => {
        if (R && R.opp !== H.opp && R.i === i) return;
        const far = dist(p.a, p.z); if (far < 0.8 || (dist(p.z, ball.a) < 7 && dist(p.z, ball.a) < dist(p.z, B))) return;
        const j = i + (H.opp ? 0 : 20), d0 = ball.s + 0.03 + Math.min(0.1, dist(from[i], ball.z) / 60 * 0.1) + rnd(j, 11) * 0.03;
        p.d0 = d0; p.d1 = Math.min(1.7, d0 + Math.max(0.28, need(far))); end = Math.max(end, p.d1);
      });
    }
    [...pT, ...(pO || [])].forEach(p => fit(p)); end = Math.max(1, ...pT.map(p => p.d1), ...(pO || []).map(p => p.d1));
    S.passAt = ball.kind === 'pass' ? ball.s : 0; S.passDur = ball.kind === 'pass' ? ball.e - ball.s : 0;
    S.passArrow = ball.kind === 'pass' ? { a: ball.a, z: ball.z, c: ball.c } : null; S.T = T;
    const vel1 = (P, t) => P && P.map(p => { const a = pos(p, Math.max(0, t - 0.01)), b = pos(p, t + 0.01), w = (t < 0.01 ? t + 0.01 : 0.02) * T; return { x: (b.x - a.x) / w, y: (b.y - a.y) / w }; });
    S.tw = { t0: nowT, T, sec, pT, pO, ball, H, R, offA, offZ, at, B: { ...B }, end, done: o.done, vel: now => { const t = (now - S.tw.t0) / T; return { T: vel1(pT, t), O: vel1(pO, t) }; } };
    S.update(S.tw.t0);
  };
  /* where a player is at time t of the step: his run, plus what is left of the speed he brought into it, plus the few
     strides he coasts on after it when his next run goes the same way */
  const pos = (p, t) => {
    const q = bez(p.a, p.c, p.z, pace(clamp((t - p.d0) / (p.d1 - p.d0), 0, 1), p.up, p.dn, p.e));
    if (p.v && t < p.v.t) { const k = t * (1 - t / p.v.t) ** 2; q.x += p.v.x * k; q.y += p.v.y * k; }
    if (p.ve && t > p.d1) { const k = p.coast * (1 - Math.exp((p.d1 - t) / p.coast)); q.x += p.ve.x * k; q.y += p.ve.y * k; }
    return q;
  };
  const add = (p, o) => ({ x: p.x + o.x, y: p.y + o.y });
  S.set = (team, opp, ball) => { S.tw = null; S.team = team; S.opp = opp; S.ball = ball; S.loft = 0; S.holder = null; S.p = 9; };
  /* with the ball at his feet a running player pushes it a little ahead and catches up, about two touches a second */
  const feet = (tw, h, off, t, ramp = 1) => {
    const p = tw.at(h, t), q = tw.at(h, t + 0.05), r = tw.at(h, Math.max(0, t - 0.05));
    const vx = q.x - r.x, vy = q.y - r.y, v = Math.hypot(vx, vy), sp = v / (0.1 * tw.T / 1000);
    if (sp < 1.5 || reduce) return add(p, off);
    const k = clamp(ramp, 0, 1) * Math.min(1, (sp - 1.5) / 4) * (0.4 + 0.6 * Math.abs(Math.sin(t * tw.T / 1000 * Math.PI * 2.1)));
    return { x: p.x + off.x * (1 - k * 0.5) + vx / v * 0.9 * k, y: p.y + off.y * (1 - k * 0.5) + vy / v * 0.9 * k };
  };
  S.update = now => {
    const tw = S.tw; if (!tw) return;
    const t = Math.max(0, now - tw.t0) / tw.T; S.p = tw.over || tw.glide ? 9 : t;
    const run = (P0, arr) => arr.forEach((p, i) => { P0[i] = pos(p, t); });
    run(S.team, tw.pT); if (tw.pO && S.opp) run(S.opp, tw.pO);
    if (tw.glide) { const u = pace(clamp(t, 0, 1), 0.5, 0.5); S.ball = bez(tw.ball.a, null, tw.B, u); if (t >= 1) { S.ball = { ...tw.B }; S.tw = null; S.holder = tw.R; } return; }
    const b = tw.ball, tc = t, hd = tw.H ? Math.max(1, (tw.H.opp ? tw.pO : tw.pT)[tw.H.i].d1) : 1;
    S.inFlight = false; S.loft = 0;
    if (b.kind === 'dribble') { const u = clamp(tc / hd, 0, 1), off = { x: tw.offA.x + (tw.offZ.x - tw.offA.x) * eIO(u), y: tw.offA.y + (tw.offZ.y - tw.offA.y) * eIO(u) }; S.ball = feet(tw, tw.H, off, tc, Math.min(tc, hd - tc) / 0.08); S.holder = tw.H; }
    else if (b.kind === 'still') { S.ball = { ...tw.B }; S.holder = null; }
    else if (tc < b.s) { S.ball = tw.H ? feet(tw, tw.H, tw.offA, tc, Math.min(tc, b.s - tc) / 0.08) : { ...b.a }; S.holder = tw.H; }
    else if (tc < b.e) { const ub = (tc - b.s) / (b.e - b.s); S.inFlight = true; S.holder = null; S.ball = bez(b.a, b.c, b.z, b.loft ? ub : S.live ? ub * (1 + b.drag - b.drag * ub) : ub * (1.28 - 0.28 * ub)); S.loft = b.loft ? 4 * ub * (1 - ub) * b.high : 0; } /* a pass along the ground slows a little on the grass and still arrives with pace */
    else { S.ball = tw.R ? feet(tw, tw.R, tw.offZ, tc, Math.min(tc - b.e, tw.end - tc) / 0.08) : { ...tw.B }; S.holder = tw.R;
      if (b.loft) { const x = (tc - b.e) * tw.sec / 0.32; if (x < 1) S.loft = 0.36 * x * (1 - x); } /* a ball out of the air bounces once under his foot */
    }
    if (t >= tw.end && !tw.over) { tw.over = true; S.p = 9; tw.done && tw.done((tw.end - 1) * tw.T); }
    if (tw.over && t > tw.end + 3) S.tw = null;
  };
  const drift = (i, opp, t) => { if (reduce || S.still || S.live) return { x: 0, y: 0 }; const j = i + (opp ? 31 : 0), A = i === 0 ? 0.18 : 0.5; return { x: A * (0.6 * Math.sin(t * (0.55 + rnd(j, 3) * 0.5) + rnd(j, 4) * 6.28) + 0.4 * Math.sin(t * (1.1 + rnd(j, 5) * 0.6) + rnd(j, 6) * 6.28)), y: A * (0.6 * Math.cos(t * (0.5 + rnd(j, 7) * 0.5) + rnd(j, 8) * 6.28) + 0.4 * Math.sin(t * (1 + rnd(j, 9) * 0.7) + rnd(j, 10) * 6.28)) }; };
  S.frame = now => {
    const t = now / 1000;
    const T = S.team.map((p, i) => { const d = drift(i, false, t); return { x: p.x + d.x, y: p.y + d.y }; });
    const O = S.opp ? S.opp.map((p, i) => { const d = drift(i, true, t); return { x: p.x + d.x, y: p.y + d.y }; }) : null;
    let B = { ...S.ball }; if (S.holder && !S.inFlight) { const d = drift(S.holder.i, S.holder.opp, t); B.x += d.x; B.y += d.y; }
    /* a shot has been released this step: the stage may play its shot cam (stage.js) */
    const tw = S.tw, sb = tw && !tw.over && !tw.glide && tw.ball, sh = sb && sb.shot && !S.still && S.p >= sb.s && tw.H ? { a: sb.a, z: sb.z, who: tw.H.i, out: sb.out } : null;
    /* who strikes the ball in this step, and how long until he does (ms; negative once he has) */
    const kick = sb && sb.kind === 'pass' && tw.H ? { i: tw.H.i, opp: tw.H.opp, ms: (sb.s - S.p) * tw.sec * 1000, to: sb.z } : null;
    return { T, O, B, lift: S.loft, p: S.p, shot: sh, kick };
  };
  return S;
}

export const GC = 42, GR = 27;
export function control(T, O, nc = GC, nr = GR) {
  const g = new Float32Array(nc * nr);
  for (let r = 0; r < nr; r++) for (let c = 0; c < nc; c++) {
    const x = (c + 0.5) * 105 / nc, y = (r + 0.5) * 68 / nr; let tt = 99, to = 99;
    for (const p of T) { const d = Math.hypot(p.x - x, p.y - y) / 7.2; if (d < tt) tt = d; }
    if (O) for (const p of O) { const d = Math.hypot(p.x - x, p.y - y) / 7.2; if (d < to) to = d; }
    g[r * nc + c] = 1 / (1 + Math.exp(-(to - tt) / 0.45));
  }
  return g;
}
export function boxShare(T, O) {
  const g = control(T, O); let s = 0, n = 0;
  for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) { const x = (c + 0.5) * 105 / GC, y = (r + 0.5) * 68 / GR; if (x > 88.5 && y > 13.84 && y < 54.16) { s += g[r * GC + c] > 0.5 ? 1 : 0; n++; } }
  return s / n;
}
export function contour(g, nc, nr) {
  let d = ''; const cw = 105 / nc, ch = 68 / nr, X = c => (c + 0.5) * cw, Y = r => (r + 0.5) * ch, lerp = (v1, v2) => (0.5 - v1) / ((v2 - v1) || 1e-6);
  for (let r = 0; r < nr - 1; r++) for (let c = 0; c < nc - 1; c++) {
    const a = g[r * nc + c], b = g[r * nc + c + 1], e = g[(r + 1) * nc + c + 1], f = g[(r + 1) * nc + c], pts = [];
    if ((a > .5) !== (b > .5)) pts.push([X(c) + cw * lerp(a, b), Y(r)]);
    if ((b > .5) !== (e > .5)) pts.push([X(c + 1), Y(r) + ch * lerp(b, e)]);
    if ((f > .5) !== (e > .5)) pts.push([X(c) + cw * lerp(f, e), Y(r + 1)]);
    if ((a > .5) !== (f > .5)) pts.push([X(c), Y(r) + ch * lerp(a, f)]);
    for (let k = 0; k + 1 < pts.length; k += 2) d += `M${f2(pts[k][0])} ${f2(pts[k][1])}L${f2(pts[k + 1][0])} ${f2(pts[k + 1][1])}`;
  }
  return d;
}
export const circlePts = (cx, cy, r, a0 = 0, a1 = Math.PI * 2, n = 40) => Array.from({ length: n + 1 }, (_, k) => { const a = a0 + (a1 - a0) * k / n; return { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r }; });
export const rect = (x, y, w, h) => [{ x, y }, { x: x + w, y }, { x: x + w, y: y + h }, { x, y: y + h }, { x, y }];
export const PITCH_LINES = [rect(0, 0, 105, 68), [{ x: 52.5, y: 0 }, { x: 52.5, y: 68 }], circlePts(52.5, 34, 9.15), rect(0, 13.84, 16.5, 40.32), rect(0, 24.84, 5.5, 18.32), rect(88.5, 13.84, 16.5, 40.32), rect(99.5, 24.84, 5.5, 18.32), circlePts(16.5, 34, 9.15, -0.93, 0.93, 14), circlePts(88.5, 34, 9.15, Math.PI - 0.93, Math.PI + 0.93, 14), rect(-2, 30.34, 2, 7.32), rect(105, 30.34, 2, 7.32)];
export const dense = pts => pts.length > 20 ? pts : pts.flatMap((p, k) => k ? curvePts(pts[k - 1], null, p, 6).slice(1) : [p]);
export function wobble(pts, seed, j) {
  let d = '';
  for (let s = 0; s < pts.length - 1; s++) {
    const a = pts[s], b = pts[s + 1], L = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(L / 4)), px = -(b.y - a.y) / (L || 1), py = (b.x - a.x) / (L || 1);
    for (let k = s ? 1 : 0; k <= n; k++) { const u = k / n, w = j * Math.sin(seed * 3.1 + (s * 10 + k) * 0.7) + j * 0.4 * Math.sin(seed * 7.7 + (s * 10 + k) * 1.9); d += (d ? 'L' : 'M') + f2(a.x + (b.x - a.x) * u + px * w) + ' ' + f2(a.y + (b.y - a.y) * u + py * w); }
  }
  return d;
}


/* Players closer than they could really stand are eased apart (the ball carrier and his presser keep their gap). */
export function separate(T, O, b) {
  const all = [...T.map((p, i) => ({ p, k: 't' + i })), ...(O || []).map((p, i) => ({ p, k: 'o' + i }))];
  for (let it = 0; it < 6; it++) for (let a = 0; a < all.length; a++) for (let c = a + 1; c < all.length; c++) {
    const P1 = all[a].p, P2 = all[c].p, same = all[a].k[0] === all[c].k[0], min = same ? 3 : 1.6, d = dist(P1, P2);
    if (d >= min) continue;
    /* two players on exactly the same spot are split across the pitch, not left on top of each other */
    const near1 = dist(P1, b) < 1.6, near2 = dist(P2, b) < 1.6, push = (min - d) / 2, ux = d < 1e-3 ? 0 : (P2.x - P1.x) / d, uy = d < 1e-3 ? (P2.y < 34 ? -1 : 1) : (P2.y - P1.y) / d;
    /* the man on the ball stays put and the other gives way; if both are on it, the one nearer keeps it */
    const first = near1 && near2 ? (dist(P1, b) <= dist(P2, b) ? 1 : 2) : near1 ? 1 : near2 ? 2 : 0;
    const w1 = first === 1 ? 0 : first === 2 ? 2 : 1, w2 = first === 2 ? 0 : first === 1 ? 2 : 1;
    P1.x -= ux * push * w1; P1.y -= uy * push * w1; P2.x += ux * push * w2; P2.y += uy * push * w2;
  }
  all.forEach(({ p }) => { p.x = clamp(p.x, 0.6, 104.4); p.y = clamp(p.y, 0.6, 67.4); });
}

/* The shape a team is actually in: outfield players grouped into lines by their distance from their own goal (the
   grouping that keeps each line tightest without inventing lines), counted from back to front, so 3-2-4-1 and not the
   teamsheet's 4-3-3. */
export function shapeOf(team) {
  const xs = team.slice(1).map(p => p.x).sort((a, b) => a - b), n = xs.length, pre = [0], pre2 = [0];
  xs.forEach(v => { pre.push(pre[pre.length - 1] + v); pre2.push(pre2[pre2.length - 1] + v * v); });
  const sse = (i, j) => { const m = j - i, sm = pre[j] - pre[i]; return pre2[j] - pre2[i] - sm * sm / m; };
  let best = null;
  for (let k = 2; k <= 5; k++) {
    const D = Array.from({ length: k + 1 }, () => Array(n + 1).fill(Infinity)), C = Array.from({ length: k + 1 }, () => Array(n + 1).fill(0));
    D[0][0] = 0;
    for (let c = 1; c <= k; c++) for (let j = c; j <= n; j++) for (let i = c - 1; i < j; i++) { const v = D[c - 1][i] + sse(i, j); if (v < D[c][j]) { D[c][j] = v; C[c][j] = i; } }
    const cost = D[k][n] + 75 * k;
    if (!best || cost < best.cost) { const sizes = []; let j = n; for (let c = k; c >= 1; c--) { const i = C[c][j]; sizes.unshift(j - i); j = i; } best = { cost, sizes }; }
  }
  return best.sizes.join('-');
}

/* Does a pass go through a defender? A ground pass is cut out when a defender, where he stood as it was played, is
   within 1.5 m of its line and clear of both the passer and the receiver. Long balls (over 30 m) are played in the air. */
export function cutOut(list) {
  for (let k = 1; k < list.length; k++) {
    const a = list[k - 1].ball, z = list[k].ball, len = dist(a, z);
    if (len < 6 || len > 30 || z.x > 104) continue;
    const vx = (z.x - a.x) / len, vy = (z.y - a.y) / len; let best = null;
    list[k - 1].opp.forEach((o, i) => {
      if (!i) return;
      const t = (o.x - a.x) * vx + (o.y - a.y) * vy; if (t < 3.5 || t > len - 3.5) return;
      const off = Math.abs((o.x - a.x) * vy - (o.y - a.y) * vx);
      if (off < 1 && (!best || t < best.t)) best = { k, i, t, at: { x: a.x + vx * t, y: a.y + vy * t } };
    });
    if (best) return best;
  }
  return null;
}
/* for a build-up that ends before the box: the share of the next 30 m ahead of the ball, across the whole width,
   that the attack would reach first. That is the room it has to play into next. */
export function aheadShare(T, O, bx) {
  const g = control(T, O), x0 = bx, x1 = Math.min(105, bx + 30); let s = 0, n = 0;
  for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) { const x = (c + 0.5) * 105 / GC; if (x >= x0 && x <= x1) { s += g[r * GC + c] > 0.5 ? 1 : 0; n++; } }
  return n ? s / n : 0;
}
