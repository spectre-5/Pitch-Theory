/* ======================= PLAYERS WHO REACT, AND A BALL THAT IS PLAYED (trial) =======================
   The move itself is still the drawn one: engine.js says where each player should be, and the man on the ball and the
   man receiving it keep to it, so arrows, captions and the point of the move stay true. On top of that, everyone else
   reads the game. Each reaction is a distance from the player's drawn place, with a limit he cannot pass (LEASH), so a
   team can be pulled about but never out of the shape the step is there to show.
   The ball is a thing of its own: pushed ahead and caught up with, cushioned with a first touch, and met in the air. */
import { clamp, dist, rnd, reduce } from './util.js';

export const LEASH = { press: 6, cover: 3.6, line: 3.6, support: 3.2, keeper: 1, late: 6.5 };
const HEAD = 0.36;   /* lift of a ball at head height (stage.js draws lift × 5 m) */
const unit = (a, b) => { const x = b.x - a.x, y = b.y - a.y, d = Math.hypot(x, y) || 1; return { x: x / d, y: y / d, d }; };
const A0 = n => n > 10 ? 11 : 0;   /* that side's keeper */
const cap = (v, m) => { const d = Math.hypot(v.x, v.y); return d > m ? { x: v.x * m / d, y: v.y * m / d } : v; };

export function Live(M) {
  const fresh = () => Array.from({ length: 22 }, () => ({ x: 0, y: 0, vx: 0, vy: 0, dx: 0, dy: 0, px: null, py: 0, sx: 0, sy: 0 }));
  let P = fresh(), last = 0, clock = 0, rate = 1, b = null, was = null, resid = null, held = 0, presser = -1, up = 0, nextRun = new Set(), air = null, ahead = null, hang = 0;
  const go = M.go, frame = M.frame, set = M.set;
  const reset = () => { P = fresh(); b = null; was = null; resid = null; held = 0; presser = -1; up = 0; air = null; hang = 0; };

  M.set = (...a) => { reset(); set(...a); };
  M.go = (st, o = {}) => {
    if (!M.live || reduce) return go(st, o);
    if (o.snap) { nextRun = new Set(); ahead = null; if (!o.glide) reset(); air = null; hang = 0; return go(st, o); }
    rate = (o.rate || 1) / (o.slow || 1);
    const met = hang && /header|volley/i.test(st.beat || ''); hang = 0; air = null;
    const n = o.next; nextRun = new Set(n ? [...n.movers].concat([...n.omovers].map(i => i + 11)) : []); ahead = n ? n.ball : null;
    go(st, o);
    const w = M.tw, k = w && w.ball; if (!k) return;
    if (met && k.kind === 'pass') { /* met first time: it leaves his head as it arrives */
      const d = k.e - k.s; k.s = 0.005; k.e = 0.005 + d; k.a = { ...M.ball }; k.from = HEAD; M.passAt = k.s; M.passArrow = { a: k.a, z: k.z, c: k.c };
    }
    /* a cross for a header is met at head height, so the next step begins as the ball gets there, not after a pause */
    if (n && k.loft && /header|volley/i.test(n.beat || '')) { k.to = HEAD; air = { done: w.done, at: k.e * w.T - 235 / (o.rate || 1), t0: w.t0 }; w.done = () => {}; }
  };

  M.frame = now => {
    const F = frame(now); if (!M.live || M.still || reduce || !F.O) { last = 0; return F; }
    const dt = clamp((last ? (now - last) / 1000 : 0.016) * rate, 0.001, 0.05); last = now; clock += dt;
    if (air && now - air.t0 >= air.at) { const f = air.done; air = null; hang = 1; f && f(9999); }
    const w = M.tw, k = w && !w.over && !w.glide ? w.ball : null, plan = [...F.T, ...F.O], fly = M.inFlight, h = M.holder ? M.holder.i + (M.holder.opp ? 11 : 0) : -1;
    const rec = k && k.kind === 'pass' && w.R ? w.R.i + (w.R.opp ? 11 : 0) : -1, toGo = k && k.kind === 'pass' ? (k.s - M.p) * w.sec : 9;
    /* whose ball it is, and the point everyone is reading: the man on the ball, or where the pass is going */
    const own = h >= 0 ? h : rec >= 0 ? rec : was ? was.h : -1, attOpp = own > 10, spot = fly && k ? k.z : h >= 0 ? plan[h] : F.B;
    held = fly || h < 0 ? 0 : held + dt;
    if (own >= 0) react(F, plan, { own, h, rec, toGo, fly, attOpp, spot, w, k }, dt);
    /* The man on the ball, the man receiving it and anyone on a drawn run keep to their lines. Everyone else runs his own
       race: he sees where he should be in a moment, sets off with the weight of a person, rounds his corners, and may
       still be on his way when the ball has moved on, as long as he is never further than LEASH.late from his place. */
    const pl = w && !w.over && !w.glide, soon = plan.map((p, n) => pl ? w.at({ i: n % 11, opp: n > 10 }, M.p + 0.12 / w.sec) : p);
    const L = plan.map((p, n) => {
      const q = P[n], mv = pl && (n > 10 ? w.pO : w.pT)[n % 11].mover, on = n === h || (n === rec && (fly || toGo < 0.45)), key = on || mv || n === A0(own) || n === A0(own < 11 ? 11 : 0);
      const wx = q.qx === undefined ? 0 : (p.x - q.qx) / dt, wy = q.qx === undefined ? 0 : (p.y - q.qy) / dt; q.qx = p.x; q.qy = p.y; if (n === h) q.dx = q.dy = 0;
      if (key) { /* a distance from his line, eased away */
        const wn = on ? 6 : 3.4, ax = wn * wn * (q.dx - q.x) - 2 * wn * q.vx, ay = wn * wn * (q.dy - q.y) - 2 * wn * q.vy, a = Math.hypot(ax, ay), m = on ? 45 : 20, f = a > m ? m / a : 1;
        q.vx += ax * f * dt; q.vy += ay * f * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      } else { /* his own legs */
        let gx = (soon[n].x + q.dx - p.x - q.x) * 2.7, gy = (soon[n].y + q.dy - p.y - q.y) * 2.7; const g = Math.hypot(gx, gy), top = 7.4; if (g > top) { gx *= top / g; gy *= top / g; }
        let ux = q.vx + wx, uy = q.vy + wy, ax = (gx - ux) / 0.3, ay = (gy - uy) / 0.3; const a = Math.hypot(ax, ay), m = 12; if (a > m) { ax *= m / a; ay *= m / a; }
        ux += ax * dt; uy += ay * dt; q.vx = ux - wx; q.vy = uy - wy; q.x += q.vx * dt; q.y += q.vy * dt;
        const d = Math.hypot(q.x, q.y); if (d > LEASH.late) { const e = (d - LEASH.late) / d * Math.min(1, dt * 7); q.x -= q.x * e; q.y -= q.y * e; }
      }
      const o = { x: clamp(p.x + q.x, 0.5, 104.5), y: clamp(p.y + q.y, 0.5, 67.5) }; if (q.px !== null) { const e = 1 - Math.exp(-dt / 0.08); q.sx += ((o.x - q.px) / dt - q.sx) * e; q.sy += ((o.y - q.py) / dt - q.sy) * e; } q.px = o.x; q.py = o.y; return o;
    });
    F.T = L.slice(0, 11); F.O = L.slice(11);
    play(F, L, { h, fly, toGo, k, w, rec }, dt);
    was = { h: h >= 0 ? h : was ? was.h : -1, fly };
    return F;
  };

  function react(F, plan, s, dt) {
    const { own, h, rec, toGo, fly, attOpp, spot, w } = s, A1 = attOpp ? 11 : 0, D0 = attOpp ? 0 : 11, dir = attOpp ? -1 : 1, G = { x: attOpp ? 0 : 105, y: 34 };
    const at = n => ({ x: plan[n].x + P[n].x, y: plan[n].y + P[n].y }), run = n => { const t = w && !w.over && (n > 10 ? w.pO : w.pT), p = t && t[n % 11]; return !!p && p.mover && M.p > p.d0 && M.p < p.d1; };
    const want = Array.from({ length: 22 }, () => ({ x: 0, y: 0 })), idx = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], away = unit(spot, G);
    /* ---------- without the ball ---------- */
    const D = idx.map(i => i + D0).sort((a, c) => dist(plan[a], spot) - dist(plan[c], spot));
    if (!D.includes(presser) || dist(plan[D[0]], spot) < dist(plan[presser], spot) - 1.5) presser = D[0];
    const second = D.find(n => n !== presser), near = dist(at(presser), spot);
    /* the nearest man goes to the ball while it travels, then slows down and stands off, goal side */
    if (dist(plan[presser], spot) < 15) { const r = fly ? 3 : held > 0.9 ? 1.9 : 2.4, to = { x: spot.x + away.x * r, y: spot.y + away.y * r }; if (dist(plan[presser], spot) > r - 0.3) want[presser] = cap({ x: to.x - plan[presser].x, y: to.y - plan[presser].y }, LEASH.press); }
    /* the next man tucks in behind him */
    { const to = { x: spot.x + away.x * 7, y: spot.y + away.y * 7 + Math.sign(plan[second].y - spot.y) * 2.5 }; if (dist(plan[second], spot) < 18) want[second] = cap({ x: (to.x - plan[second].x) * 0.55, y: (to.y - plan[second].y) * 0.55 }, LEASH.cover); }
    /* the last line moves as one: up when the man on the ball is closed down, back when he has time to look up */
    const free = near > 4.5 && !fly, goal = free ? -1.7 : near < 3.4 && !fly ? 1.5 : 0; up += (goal - up) * (1 - Math.exp(-dt / 0.35));
    const back = [...D].sort((a, c) => (plan[c].x - plan[a].x) * dir).slice(0, 4);
    D.forEach(n => {
      if (n === presser || n === second) return; const p = plan[n], v = want[n];
      v.y += clamp((spot.y - p.y) * 0.08, -1.7, 1.7); if (back.includes(n)) v.x -= up * dir; else v.x += clamp((spot.x - p.x) * 0.05, -1.2, 1.2);
      /* a runner near him pulls him along until he passes him on */
      let m = null, md = 7; idx.forEach(i => { const j = i + A1, d = dist(at(j), p); if (j !== h && d < md && Math.hypot(P[j].sx, P[j].sy) > 2.8) { md = d; m = j; } });
      if (m !== null) { const t = cap({ x: P[m].sx * 0.32, y: P[m].sy * 0.32 }, 2.2), f = 1 - md / 9; v.x += t.x * f; v.y += t.y * f; }
      want[n] = cap(v, LEASH.line);
    });
    { const k0 = D0, p = plan[k0], u = unit(G, spot); want[k0] = cap({ x: u.x * 0.6, y: (34 + u.y * Math.abs(p.x - G.x) - p.y) * 0.35 }, LEASH.keeper); }
    /* ---------- with the ball ---------- */
    const mates = idx.map(i => i + A1).filter(n => n !== own && n !== h && n !== rec).sort((a, c) => dist(plan[a], spot) - dist(plan[c], spot));
    const lastMan = [...D, D0].map(n => at(n).x * dir).sort((a, c) => c - a)[1];
    mates.forEach((n, r) => {
      const p = plan[n], q = at(n), v = want[n];
      if (r < 4) { /* is there a defender in the way? then step out of his shadow; if not, show for it */
        const u = unit(spot, q); let hit = 0; D.forEach(d => { const e = at(d), t = (e.x - spot.x) * u.x + (e.y - spot.y) * u.y, sd = (e.x - spot.x) * -u.y + (e.y - spot.y) * u.x; if (t > 1 && t < u.d - 0.5 && Math.abs(sd) < 2.4 && Math.abs(sd) < 2.4 - Math.abs(hit)) hit = (2.4 - Math.abs(sd)) * (sd >= 0 ? -1 : 1); });
        const side = P[n].side && Math.abs(hit) > 0.1 && Math.sign(hit) !== P[n].side && clock - P[n].when < 1.2 ? 0 : Math.sign(hit); if (side) { P[n].side = side; P[n].when = clock; }
        const go = Math.abs(hit) > 0.1 ? P[n].side * (1.1 + Math.abs(hit)) : 0; v.x += -u.y * go - u.x * 0.8; v.y += u.x * go - u.y * 0.8;
      } else { v.x += clamp((spot.x - p.x) * 0.03, -1, 1); v.y += clamp((spot.y - p.y) * 0.03, -1, 1); }
      /* a forward on the last line will not stand still to be marked: a step short, a step away */
      if ((lastMan - p.x * dir) < 6 && p.x * dir > (dir > 0 ? 60 : -45)) { const t = clock * 1.9 + rnd(n, 41) * 6.28; v.x -= dir * (0.9 + 0.9 * Math.sin(t)); v.y += 1.2 * Math.cos(t * 0.8 + n); }
      want[n] = cap(v, LEASH.support);
      if (p.x * dir <= lastMan) want[n].x = dir * Math.min(want[n].x * dir, Math.max(0, lastMan - 0.4 - p.x * dir));   /* and he stays onside */
    });
    want[A1] = { x: clamp((spot.x - plan[A1].x) * 0.02, -0.8, 0.8), y: clamp((spot.y - 34) * 0.05, -1, 1) };
    /* the man about to get it goes away first, then comes to meet it */
    if (rec >= 0 && rec !== h && !fly && toGo > 0.3 && !run(rec)) { const u = unit(spot, plan[rec]); want[rec] = { x: u.x * 1.3, y: u.y * 1.3 }; }
    else if (rec >= 0) want[rec] = { x: 0, y: 0 };
    want.forEach((v, n) => {
      if (n === h) return; const q = P[n], f = run(n) ? 0.2 : nextRun.has(n) ? 0.4 : 1, lag = 0.1 + rnd(n, 43) * 0.18, e = 1 - Math.exp(-dt / lag);   /* some read it quicker than others */
      let x = v.x * f, y = v.y * f; q.dx += (x - q.dx) * e; q.dy += (y - q.dy) * e;
    });
    /* nobody runs through anybody */
    for (let a = 0; a < 22; a++) for (let c = a + 1; c < 22; c++) { if (a === h || c === h || a === rec || c === rec) continue; const m = at(a), n = at(c), d = dist(m, n), r = (a < 11) === (c < 11) ? 2.4 : 1.3; if (d < r && d > 0.01) { const f = (r - d) * dt * 5 / d; P[a].dx -= (n.x - m.x) * f; P[a].dy -= (n.y - m.y) * f; P[c].dx += (n.x - m.x) * f; P[c].dy += (n.y - m.y) * f; } }
  }

  function play(F, L, s, dt) {
    const { h, fly, toGo, k, w } = s, f0 = { ...F.B };
    if (!b) b = { x: f0.x, y: f0.y, vx: 0, vy: 0, drop: 0 };
    if (fly && k) { /* struck from wherever it really is */
      const u = clamp((M.p - k.s) / (k.e - k.s), 0, 1); if (!resid) resid = { x: b.x - f0.x, y: b.y - f0.y };
      const e = (1 - u) ** 2, rq = s.rec >= 0 && !k.shot ? P[s.rec] : null, z = rq ? u * u : 0, x = f0.x + resid.x * e + (rq ? rq.x * z : 0), y = f0.y + resid.y * e + (rq ? rq.y * z : 0); b.vx = (x - b.x) / dt; b.vy = (y - b.y) / dt; b.x = x; b.y = y;
      F.lift = M.loft + (k.from || 0) * (1 - u) + (k.to || 0) * u; b.drop = F.lift; F.B = { x, y }; return;
    }
    if (h < 0) { b.x += (f0.x - b.x) * 0.3; b.y += (f0.y - b.y) * 0.3; b.vx = b.vy = 0; resid = null; F.B = { x: b.x, y: b.y }; return; }
    if (hang) { F.B = { x: b.x, y: b.y }; F.lift = b.drop; if ((hang += dt) > 1.4) hang = 0; return; }
    const p = L[h], q = P[h], sp = Math.hypot(q.sx, q.sy), t = w && !w.over ? w.at({ i: h % 11, opp: h > 10 }, M.p + 0.38 / w.sec) : null, aim = t && dist(t, p) > 1.2 ? unit(p, t) : null;
    /* which way he wants to play next: his own run, or the next pass */
    const look = aim || (k && k.kind === 'pass' && toGo > 0 ? unit(p, k.z) : ahead && dist(ahead, p) > 2 ? unit(p, ahead) : { x: h > 10 ? -1 : 1, y: 0 });
    if (was && was.fly) { /* first touch: it takes the pace off the pass and sets the ball the way he wants to go */
      const v = clamp(Math.hypot(b.vx, b.vy) * 0.12, 1.4, 3.2); b.vx = look.x * v + b.vx * 0.04; b.vy = look.y * v + b.vy * 0.04; resid = null; b.tap = 0;
    }
    resid = null; b.tap = (b.tap || 0) + dt;
    const gap = dist(b, p), foot = { x: p.x + look.x * 0.62 - look.y * 0.22, y: p.y + look.y * 0.62 + look.x * 0.22 }, sprint = aim && sp > 2;
    if (toGo < 0.24 && toGo > -0.05) { /* set for the strike */ const e = 1 - Math.exp(-dt / 0.05); b.vx = (foot.x - b.x) * 6; b.vy = (foot.y - b.y) * 6; b.x += (foot.x - b.x) * e; b.y += (foot.y - b.y) * e; }
    else {
      if (sprint) { const lead = (b.x - p.x) * aim.x + (b.y - p.y) * aim.y; if (lead < 0.75 && b.tap > 0.2 && Math.hypot(b.vx, b.vy) < sp * 1.15) { const g = unit(b, { x: p.x + aim.x * (1.1 + sp * 0.42), y: p.y + aim.y * (1.1 + sp * 0.42) }), v = sp * 1.5 + 0.9; b.vx = g.x * v; b.vy = g.y * v; b.tap = 0; } const d = Math.exp(-dt * 1.5); b.vx *= d; b.vy *= d; }
      else if (b.tap > 0.3) { /* standing on it: small touches from one foot to the other */ const c = Math.sin(clock * 3.1) * 0.24, fx = foot.x - look.y * c, fy = foot.y + look.x * c; b.vx += ((fx - b.x) * 42 - b.vx * 11) * dt; b.vy += ((fy - b.y) * 42 - b.vy * 11) * dt; }
      else { const d = Math.exp(-dt * 3.4); b.vx *= d; b.vy *= d; }
      if (gap > 1.9) { const g = unit(b, p), e = (gap - 1.9) * 9; b.vx += g.x * e * dt * 6 + (q.sx - b.vx) * dt * 5; b.vy += g.y * e * dt * 6 + (q.sy - b.vy) * dt * 5; }
      b.x += b.vx * dt; b.y += b.vy * dt; const g2 = dist(b, p); if (g2 > 2.4) { b.x = p.x + (b.x - p.x) * 2.4 / g2; b.y = p.y + (b.y - p.y) * 2.4 / g2; }
    }
    F.lift = M.loft; b.drop = 0; F.B = { x: b.x, y: b.y };
  }
  return M;
}
