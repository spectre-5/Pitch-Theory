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
  let P = fresh(), last = 0, clock = 0, rate = 1, pace = 1, b = null, was = null, resid = null, held = 0, presser = -1, up = 0, nextRun = new Set(), air = null, ahead = null, hang = 0, who = [], marks = {}, passer = -1, passedAt = -9, shape = false;
  const go = M.go, frame = M.frame, set = M.set;
  const reset = () => { P = fresh(); b = null; was = null; resid = null; held = 0; presser = -1; up = 0; air = null; hang = 0; marks = {}; passer = -1; };

  M.set = (...a) => { reset(); set(...a); };
  M.go = (st, o = {}) => {
    if (!M.live || reduce) return go(st, o);
    shape = st.side === 'def'; if (o.snap || !who.length) cast(st);
    if (o.snap) { nextRun = new Set(); ahead = null; if (!o.glide) reset(); air = null; hang = 0; return go(st, o); }
    pace = (o.rate || 1) / (o.slow || 1);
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
    rate += (pace - rate) * (last ? 1 - Math.exp(-(now - last) / 180) : 1);   /* into and out of slow motion without a jolt */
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
      const wx = q.qx === undefined ? 0 : (p.x - q.qx) / dt, wy = q.qx === undefined ? 0 : (p.y - q.qy) / dt; q.qx = p.x; q.qy = p.y;
      if (key) { /* a distance from his line, eased away */
        const wn = on ? 6 : 3.4, ax = wn * wn * (q.dx - q.x) - 2 * wn * q.vx, ay = wn * wn * (q.dy - q.y) - 2 * wn * q.vy, a = Math.hypot(ax, ay), m = on ? 45 : 20, f = a > m ? m / a : 1;
        q.vx += ax * f * dt; q.vy += ay * f * dt; q.x += q.vx * dt; q.y += q.vy * dt;
      } else { /* his own legs */
        let gx = (soon[n].x + q.dx - p.x - q.x) * 2.7, gy = (soon[n].y + q.dy - p.y - q.y) * 2.7; const g = Math.hypot(gx, gy), top = who[n].top; if (g > top) { gx *= top / g; gy *= top / g; }
        let ux = q.vx + (q.wx || 0), uy = q.vy + (q.wy || 0), ax = (gx - ux) / 0.3, ay = (gy - uy) / 0.3; const a = Math.hypot(ax, ay), m = 12; if (a > m) { ax *= m / a; ay *= m / a; }
        ux += ax * dt; uy += ay * dt; q.vx = ux - wx; q.vy = uy - wy; q.x += q.vx * dt; q.y += q.vy * dt;
        const d = Math.hypot(q.x, q.y); if (d > LEASH.late) { const e = (d - LEASH.late) / d * Math.min(1, dt * 7); q.x -= q.x * e; q.y -= q.y * e; }
      }
      q.wx = wx; q.wy = wy; const o = { x: p.x + q.x, y: p.y + q.y }; if (q.px !== null) { const e = 1 - Math.exp(-dt / 0.08); q.sx += ((o.x - q.px) / dt - q.sx) * e; q.sy += ((o.y - q.py) / dt - q.sy) * e; } q.px = o.x; q.py = o.y; return o;
    });
    F.T = L.slice(0, 11); F.O = L.slice(11);
    play(F, L, { h, fly, toGo, k, w, rec }, dt);
    was = { h: h >= 0 ? h : was ? was.h : -1, fly };
    return F;
  };

  /* Who is who, read from where they line up at the start: the last line, the front line and the men between, wide or
     central. It sets how quick each one is, how soon he reads things and what he does when the ball is elsewhere. */
  function cast(st) {
    const out = Array(22).fill('gk');
    [st.team, st.opp].forEach((X, o) => { if (!X) return; const d = o ? -1 : 1, L = X.map((p, i) => ({ i, x: p.x * d, w: Math.abs(p.y - 34) })).slice(1).sort((a, c) => a.x - c.x);
      L.forEach((p, r) => { out[p.i + o * 11] = r < 4 ? (p.w > 15 ? 'fb' : 'cb') : r > 6 ? (p.w > 14 ? 'w' : 'st') : 'cm'; }); });
    const top = { gk: 6, cb: 7.1, fb: 7.8, cm: 7.3, w: 8, st: 7.7 }, wit = { gk: 0.12, cb: 0.13, fb: 0.17, cm: 0.12, w: 0.2, st: 0.16 };
    who = out.map((r, n) => ({ r, top: top[r] + rnd(n, 51) * 0.6 - 0.3, lag: wit[r] + rnd(n, 52) * 0.12, seed: rnd(n, 53) * 6.28 }));
  }

  function react(F, plan, s, dt) {
    const { own, h, rec, toGo, fly, attOpp, spot, w, k } = s, A1 = attOpp ? 11 : 0, D0 = attOpp ? 0 : 11, dir = attOpp ? -1 : 1, G = { x: attOpp ? 0 : 105, y: 34 };
    const at = n => ({ x: plan[n].x + P[n].x, y: plan[n].y + P[n].y }), run = n => { const t = w && !w.over && (n > 10 ? w.pO : w.pT), p = t && t[n % 11]; return !!p && p.mover && M.p > p.d0 && M.p < p.d1; };
    const want = Array.from({ length: 22 }, () => ({ x: 0, y: 0 })), idx = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], away = unit(spot, G), pos = Array.from({ length: 22 }, (_, n) => at(n));
    const to = (n, q, f, m) => cap({ x: (q.x - plan[n].x) * f, y: (q.y - plan[n].y) * f }, m), shot = k && k.shot && (fly || toGo < 0.35), danger = clamp((45 - dist(spot, G)) / 25, 0, 1);

    /* ---------- without the ball ---------- */
    const D = idx.map(i => i + D0).sort((a, c) => dist(plan[a], spot) - dist(plan[c], spot)), A = idx.map(i => i + A1);
    if (!D.includes(presser) || dist(plan[D[0]], spot) < dist(plan[presser], spot) - 1.5) presser = D[0];
    const second = D.find(n => n !== presser), near = dist(pos[presser], spot), mates = A.filter(n => n !== own && n !== h && n !== rec).sort((a, c) => dist(plan[a], spot) - dist(plan[c], spot));
    /* The nearest man goes to the ball while it travels, then slows down and stands off, goal side. He bends his run so
       that the easiest pass is behind him. */
    { const r = fly ? 3 : held > 0.9 ? 2.5 : 3, u = mates.length ? unit(spot, pos[mates[0]]) : away, turn = clamp(Math.atan2(away.x * u.y - away.y * u.x, away.x * u.x + away.y * u.y), -0.6, 0.6) * 0.7, c = Math.cos(turn), z = Math.sin(turn);
      if (dist(plan[presser], spot) < 15 && dist(plan[presser], spot) > r - 0.3) want[presser] = to(presser, { x: spot.x + (away.x * c - away.y * z) * r, y: spot.y + (away.y * c + away.x * z) * r }, 1, LEASH.press); }
    /* the next man tucks in behind him */
    if (dist(plan[second], spot) < 18) want[second] = to(second, { x: spot.x + away.x * 7, y: spot.y + away.y * 7 + Math.sign(plan[second].y - spot.y) * 2.5 }, 0.55, LEASH.cover);
    /* the last line moves as one: up when the man on the ball is closed down, back when he has time to look up */
    const free = near > 4.5 && !fly, goal = free ? -1.7 : near < 3.4 && !fly ? 1.5 : 0; up += (goal - up) * (1 - Math.exp(-dt / 0.35));
    const back = [...D].sort((a, c) => (plan[c].x - plan[a].x) * dir).slice(0, 4), taken = new Set();
    /* everyone else has a man of his own: the nearest attacker nobody else has. He keeps him until another is clearly
       nearer, and marks him goal side, tightly near goal and loosely far from it. */
    const spare = D.filter(n => n !== presser && n !== second);
    spare.forEach(n => { const m = marks[n]; if (m !== undefined && m !== h && A.includes(m) && !taken.has(m) && dist(pos[m], plan[n]) < 9) taken.add(m); else marks[n] = undefined; });
    spare.forEach(n => {
      let m = marks[n], best = m === undefined ? 8 : dist(pos[m], plan[n]) - 2.5; A.forEach(a => { if (a === h || taken.has(a)) return; const d = dist(pos[a], plan[n]); if (d < best) { best = d; if (marks[n] !== undefined) taken.delete(marks[n]); marks[n] = m = a; taken.add(a); } });
      const p = plan[n], v = { x: 0, y: clamp((spot.y - p.y) * 0.06, -1.4, 1.4) };
      if (m !== undefined) { /* his man, and a little of where his man is running to */
        const q = pos[m], u = unit(q, G), gap = 3.8 - 1.1 * danger, g = to(n, { x: q.x + u.x * gap + P[m].sx * 0.22, y: q.y + u.y * gap + P[m].sy * 0.22 }, 0.4 + 0.4 * danger, LEASH.line); v.x += g.x; v.y += g.y;
      } else if (who[n].r === 'cm' || who[n].r === 'st') { /* nobody to pick up: stand in the pass into the front man */
        const tip = A.reduce((a, c) => pos[c].x * dir > pos[a].x * dir && c !== h ? c : a, A[0]), u = unit(spot, pos[tip]), t = clamp((p.x - spot.x) * u.x + (p.y - spot.y) * u.y, 3, Math.max(3.1, u.d - 3)), g = to(n, { x: spot.x + u.x * t, y: spot.y + u.y * t }, 0.5, 2.4); v.x += g.x; v.y += g.y;
      }
      if (back.includes(n)) v.x -= up * dir; want[n] = cap(v, LEASH.line);
    });
    { /* the last line stays a line, unless a man has to be followed into the box */
      const L = back.filter(n => n !== presser && n !== second); if (L.length > 1) { const x = L.reduce((a, n) => a + want[n].x, 0) / L.length; L.forEach(n => { want[n].x += (x - want[n].x) * (0.6 - 0.45 * danger); }); } }
    let hold;
    { /* they hold rather than step past a man who is about to be played in, so the drawn pass stays onside */
      const next = rec >= 0 ? [rec] : A.filter(n => nextRun.has(n)); if (rec < 0 && ahead) next.push(A.reduce((a, c) => dist(plan[c], ahead) < dist(plan[a], ahead) ? c : a, A[0]));
      const x = Math.max(...next.map(n => plan[n].x * dir)); hold = (n, v) => { const d = plan[n].x * dir - x; return d >= -0.6 && d < 9 ? dir * Math.max(v * dir, 1.6 - Math.max(0, d)) : v; }; D.forEach(n => { want[n].x = hold(n, want[n].x); }); }
    /* a shot: the nearest man puts himself in its way, and the keeper goes across to it */
    if (shot) { const from = k.a, u = unit(from, k.z), b = D.filter(n => { const t = (pos[n].x - from.x) * u.x + (pos[n].y - from.y) * u.y; return t > 0.8 && t < 9; }).sort((a, c) => dist(pos[a], from) - dist(pos[c], from))[0]; if (b !== undefined) { const t = clamp((pos[b].x - from.x) * u.x + (pos[b].y - from.y) * u.y, 1.8, 6); want[b] = to(b, { x: from.x + u.x * t, y: from.y + u.y * t }, 1, 3); } }
    { const p = plan[D0], u = unit(G, spot); want[D0] = shot ? cap({ x: 0, y: k.z.y - p.y }, 2.2) : cap({ x: u.x * (0.6 + danger * 0.5), y: (34 + u.y * Math.abs(p.x - G.x) - p.y) * 0.45 }, LEASH.keeper + danger * 0.5); }

    /* ---------- with the ball ---------- */
    const lastMan = [...D, D0].map(n => pos[n].x * dir).sort((a, c) => c - a)[1];
    if (was && !was.fly && fly && was.h >= 0) { passer = was.h; passedAt = clock; }
    const fronts = mates.filter(n => who[n].r === 'st' || who[n].r === 'w').sort((a, c) => pos[c].x * dir - pos[a].x * dir), wide = Math.abs(spot.y - 34) > 16 && danger > 0.2;
    mates.forEach((n, r) => {
      const p = plan[n], q = pos[n], v = want[n], me = who[n], foe = D.reduce((a, c) => dist(pos[c], q) < dist(pos[a], q) ? c : a, D[0]), fd = dist(pos[foe], q);
      if (shot) { const g = { x: G.x - dir * 6, y: 34 + Math.sign(p.y - 34) * 4 }; if (me.r !== 'cb' && dist(q, G) < 24) want[n] = to(n, g, 0.5, LEASH.support); return; }   /* follow it in */
      if (n === passer && clock - passedAt < 1.5 && me.r !== 'cb') { /* pass and move: forward, off the shoulder of the man who was on him */
        const u = unit(pos[foe], q); v.x += dir * 2.4 + u.x * 0.6; v.y += u.y * 1.5;
      } else if (r < 3) { /* is there a defender in the way? then step out of his shadow; if not, show for it */
        const u = unit(spot, q); let hit = 0; D.forEach(d => { const e = pos[d], t = (e.x - spot.x) * u.x + (e.y - spot.y) * u.y, sd = (e.x - spot.x) * -u.y + (e.y - spot.y) * u.x; if (t > 1 && t < u.d - 0.5 && Math.abs(sd) < 2.4 - Math.abs(hit)) hit = (2.4 - Math.abs(sd)) * (sd >= 0 ? -1 : 1); });
        const st = P[n], side = Math.abs(hit) <= 0.1 ? 0 : st.side && Math.sign(hit) !== st.side && clock - st.when < 1.2 ? 0 : Math.sign(hit); if (side) { st.side = side; st.when = clock; }
        const go = Math.abs(hit) > 0.1 ? st.side * (1.1 + Math.abs(hit)) : 0; v.x += -u.y * go - u.x * 0.8; v.y += u.x * go - u.y * 0.8;
      } else if (me.r === 'cb') { /* the men left behind stand by whoever is waiting for a counter */
        const t = D.reduce((a, c) => pos[c].x * dir < pos[a].x * dir ? c : a, D[0]); if (dist(pos[t], p) < 16) { const g = to(n, { x: pos[t].x - dir * 2.5, y: pos[t].y }, 0.3, 1.8); v.x += g.x; v.y += g.y; }
      } else { /* find room: away from the nearest opponent, wide men wide, the far one in at the back post for a cross */
        if (fd < 6) { const u = unit(pos[foe], q); v.x += u.x * (6 - fd) * 0.35; v.y += u.y * (6 - fd) * 0.35; }
        if (me.r === 'w' || me.r === 'fb') v.y += wide && Math.sign(p.y - 34) !== Math.sign(spot.y - 34) ? -Math.sign(p.y - 34) * 1.8 : Math.sign(p.y - 34) * 0.7;
        v.x += clamp((spot.x - p.x) * 0.03, -1, 1);
      }
      /* Forwards on the last line work in turns: as one comes short, the next goes away, so their markers have to choose. */
      const f = fronts.indexOf(n); if (f >= 0 && f < 3 && lastMan - p.x * dir < 8) { const t = clock * 1.7 + f * 2.1; v.x -= dir * (0.7 + 1.5 * Math.sin(t)); v.y += 1.4 * Math.cos(t * 0.7 + me.seed); }
      want[n] = cap(v, LEASH.support);
      if (p.x * dir <= lastMan) want[n].x = dir * Math.min(want[n].x * dir, Math.max(0, lastMan - 0.4 - p.x * dir));   /* and stay onside */
    });
    want[A1] = { x: clamp((spot.x - plan[A1].x) * 0.02, -0.8, 0.8), y: clamp((spot.y - 34) * 0.05, -1, 1) };
    /* the man about to get it goes away first, then comes to meet it */
    if (rec >= 0 && rec !== h) { const u = unit(spot, plan[rec]); want[rec] = !fly && toGo > 0.3 && !run(rec) ? { x: u.x * 1.3, y: u.y * 1.3 } : { x: 0, y: 0 }; }
    if (rec >= 0) { const x = plan[rec].x * dir; if (x <= lastMan) want[rec].x = dir * Math.min(want[rec].x * dir, Math.max(0, lastMan - 0.4 - x)); }
    /* the man on it carries it on a step when nobody comes to him */
    if (h >= 0) want[h] = near > 4.5 && held > 0.35 && toGo > 0.5 ? { x: dir * 0.9, y: 0 } : { x: 0, y: 0 };
    want.forEach((v, n) => {
      const p = plan[n]; v.x = clamp(v.x, Math.min(0, 1 - p.x), Math.max(0, 104 - p.x)); v.y = clamp(v.y, Math.min(0, 1 - p.y), Math.max(0, 67 - p.y));   /* on the pitch */
      const q = P[n], f = n === h ? 1 : (run(n) ? 0.2 : nextRun.has(n) ? 0.4 : 1) * (n < 11 && shape ? 0.7 : 1), e = 1 - Math.exp(-dt / who[n].lag);   /* some read it quicker than others */
      q.dx += (v.x * f - q.dx) * e; q.dy += (v.y * f - q.dy) * e;
    });
    /* nobody runs through anybody, or hides him from view */
    for (let a = 0; a < 22; a++) for (let c = a + 1; c < 22; c++) { const m = pos[a], n = pos[c], d = dist(m, n), r = (a < 11) === (c < 11) ? 3.6 : 2.9; if (d < r && d > 0.01) { const f = (r - d) * dt * 11 / d, x = (n.x - m.x) * f, y = (n.y - m.y) * f; if (a !== h && a !== rec) { P[a].dx -= x; P[a].dy -= y; } if (c !== h && c !== rec) { P[c].dx += x; P[c].dy += y; } } }
    if (!fly) D.forEach(n => { P[n].dx = hold(n, P[n].dx); });
    look(F, pos, { h, rec, fly, toGo, spot, D, G });
  }

  /* Where each man is looking when he is not running flat out. Defenders share their eyes between the ball and their man;
     everyone glances round now and then, and the man about to receive looks over his shoulder first. */
  function look(F, pos, { h, rec, fly, toGo, spot, D, G }) {
    F.look = pos.map((p, n) => {
      const toBall = Math.atan2(spot.y - p.y, spot.x - p.x), me = who[n], t = (clock + me.seed) % (2.6 + me.lag * 6), glance = t < 0.42;
      if (n === h) return null;
      if (n === rec) return !fly && toGo > 0.25 && toGo < 0.75 ? toBall + (p.y > 34 ? -1.5 : 1.5) : toBall;
      if (D.includes(n)) { const m = marks[n]; return m !== undefined && glance ? Math.atan2(pos[m].y - p.y, pos[m].x - p.x) : toBall; }
      return glance && me.r !== 'gk' ? Math.atan2(G.y - p.y, G.x - p.x) : toBall;
    });
  }

  function play(F, L, s, dt) {
    const { h, fly, toGo, k, w } = s, f0 = { ...F.B };
    if (!b) b = { x: f0.x, y: f0.y, vx: 0, vy: 0, drop: 0, foot: 1 };
    if (fly && k) { /* struck from wherever it really is */
      const u = clamp((M.p - k.s) / (k.e - k.s), 0, 1); if (!resid) resid = { x: b.x - f0.x, y: b.y - f0.y };
      const e = (1 - u) ** 2, rq = s.rec >= 0 && !k.shot ? P[s.rec] : null, z = rq ? u * u : 0, x = f0.x + resid.x * e + (rq ? rq.x * z : 0), y = f0.y + resid.y * e + (rq ? rq.y * z : 0); b.vx = (x - b.x) / dt; b.vy = (y - b.y) / dt; b.x = x; b.y = y;
      F.lift = M.loft + (k.from || 0) * (1 - u) + (k.to || 0) * u; b.drop = F.lift; F.B = { x, y }; return;
    }
    if (h < 0) { const d = dist(f0, b), e = d ? Math.min(0.3, 22 * dt / d) : 0; b.x += (f0.x - b.x) * e; b.y += (f0.y - b.y) * e; b.vx = b.vy = 0; resid = null; F.B = { x: b.x, y: b.y }; return; }
    if (hang) { F.B = { x: b.x, y: b.y }; F.lift = b.drop; if ((hang += dt) > 1.4) hang = 0; return; }
    const p = L[h], q = P[h], sp = Math.hypot(q.sx, q.sy), t = w && !w.over ? w.at({ i: h % 11, opp: h > 10 }, M.p + 0.38 / w.sec) : null, aim = t && dist(t, p) > 1.2 ? unit(p, t) : null;
    /* which way he wants to play next: his own run, or the next pass */
    const look = aim || (k && k.kind === 'pass' && toGo > 0 ? unit(p, k.z) : ahead && dist(ahead, p) > 2 ? unit(p, ahead) : { x: h > 10 ? -1 : 1, y: 0 });
    if (was && was.fly) { /* first touch: it takes the pace off the pass and sets the ball the way he wants to go */
      const v = clamp(Math.hypot(b.vx, b.vy) * 0.12, 1.4, 3.2); b.vx = look.x * v + b.vx * 0.04; b.vy = look.y * v + b.vy * 0.04; resid = null; b.tap = 0;
    }
    resid = null; b.tap = (b.tap || 0) + dt;
    { /* shielded: on the foot away from the man closing him down */ const e = presser >= 0 ? L[presser] : null, d = e && dist(e, p) < 4.5 ? (look.x * (e.y - p.y) - look.y * (e.x - p.x) > 0 ? -1 : 1) : 1; b.foot += (d - b.foot) * (1 - Math.exp(-dt / 0.2)); }
    const gap = dist(b, p), foot = { x: p.x + look.x * 0.62 - look.y * 0.24 * b.foot, y: p.y + look.y * 0.62 + look.x * 0.24 * b.foot }, sprint = aim && sp > 2;
    if (toGo < 0.24 && toGo > -0.05) { /* set for the strike */ const e = Math.min(1 - Math.exp(-dt / 0.05), 20 * dt / (dist(foot, b) || 1)); b.vx = (foot.x - b.x) * 6; b.vy = (foot.y - b.y) * 6; b.x += (foot.x - b.x) * e; b.y += (foot.y - b.y) * e; }
    else {
      if (sprint) { const lead = (b.x - p.x) * aim.x + (b.y - p.y) * aim.y; if (lead < 0.75 && b.tap > 0.2 && Math.hypot(b.vx, b.vy) < sp * 1.15) { const g = unit(b, { x: p.x + aim.x * (1.1 + sp * 0.42), y: p.y + aim.y * (1.1 + sp * 0.42) }), v = Math.min(24, sp * 1.5 + 0.9); b.vx = g.x * v; b.vy = g.y * v; b.tap = 0; } const d = Math.exp(-dt * 1.5); b.vx *= d; b.vy *= d; }
      else if (b.tap > 0.3) { /* standing on it: small touches from one foot to the other */ const c = Math.sin(clock * 3.1) * 0.24, fx = foot.x - look.y * c, fy = foot.y + look.x * c; b.vx += ((fx - b.x) * 42 - b.vx * 11) * dt; b.vy += ((fy - b.y) * 42 - b.vy * 11) * dt; }
      else { const d = Math.exp(-dt * 3.4); b.vx *= d; b.vy *= d; }
      if (gap > 1.9) { const g = unit(b, p), e = (gap - 1.9) * 9; b.vx += g.x * e * dt * 6 + (q.sx - b.vx) * dt * 5; b.vy += g.y * e * dt * 6 + (q.sy - b.vy) * dt * 5; }
      b.x += b.vx * dt; b.y += b.vy * dt; const g2 = dist(b, p); if (g2 > 2.4) { const e = Math.min(g2 - 2.4, 16 * dt) / g2; b.x += (p.x - b.x) * e; b.y += (p.y - b.y) * e; }
    }
    F.lift = M.loft; b.drop = 0; F.B = { x: b.x, y: b.y };
  }
  return M;
}
