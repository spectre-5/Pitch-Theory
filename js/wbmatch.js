import { dist, clamp } from './util.js';

/* ===================== WHITEBOARD MATCH MODEL =====================
   Plays a drawn move against the defence as it would go on a real pitch. Every action gets a chance of coming off,
   worked out from time and space: how fast the ball travels, how far each defender is from where it is going and how
   long he needs to get there, who is pressing the man on the ball, and, for a shot, distance, angle, bodies in the way
   and where the keeper stands. The move plays out its most likely course: an action that is more likely to fail than
   to come off is defended (cut out, tackled, won in the air, blocked, saved, flagged offside), and the board shows it.
   A shot is different: even a great chance is missed more often than not, so whether this one goes in is drawn from
   its chance, with the same drawing always giving the same result. Either way the move is rated by how often it would
   score. */

const V_ATT = 7.5, V_DEF = 7.0, REACT = 0.3, V_GROUND = 15, V_LOFT = 17, V_CARRY = 6;
const sig = x => 1 / (1 + Math.exp(-x));
const GOAL = { x: 105, y: 34 }, POSTS = [{ x: 105, y: 30.34 }, { x: 105, y: 37.66 }];
const inBox = p => p.x > 88.5 && Math.abs(p.y - 34) < 20.16;

/* the chance of scoring from a spot, before anyone is in the way: from distance to goal and the angle the posts make */
export function xg0(p) {
  const d = Math.max(0.5, dist(p, GOAL));
  const a1 = Math.atan2(POSTS[0].y - p.y, POSTS[0].x - p.x), a2 = Math.atan2(POSTS[1].y - p.y, POSTS[1].x - p.x);
  const ang = Math.abs(a2 - a1);
  if (p.x >= 105) return 0;
  return clamp(sig(-1.0 + 1.3 * ang - 0.09 * d), 0.005, 0.9);
}
/* where a point falls along a segment a→z: how far along it (s) and how far off it (off) */
function along(a, z, p) {
  const L = dist(a, z) || 1, vx = (z.x - a.x) / L, vy = (z.y - a.y) / L;
  return { s: (p.x - a.x) * vx + (p.y - a.y) * vy, off: Math.abs((p.x - a.x) * vy - (p.y - a.y) * vx), L, vx, vy };
}
const inTri = (p, a, b, c) => { const s = (p1, p2, p3) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y); const d1 = s(p, a, b), d2 = s(p, b, c), d3 = s(p, c, a); return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0)); };
const toward = (a, b, d) => { const L = dist(a, b) || 1; return { x: a.x + (b.x - a.x) * d / L, y: a.y + (b.y - a.y) * d / L }; };

/* how long the step lasts on screen, the same rule the board uses to play it */
const stepSecs = (prev, cur) => { let m = 0; cur.team.forEach((p, i) => { m = Math.max(m, dist(prev.team[i], p)); }); return clamp(1.5 + m * 0.03, 1.5, 2.6); };

/* a shot from p, with the defence as it stands: the chance it goes in, and what most likely stops it */
export function shotChance(p, opp) {
  const base = xg0(p), k = opp[0];
  /* bodies in the way: outfield defenders inside the triangle from the ball to the posts */
  let through = 1, blocker = null, bp = 0;
  opp.forEach((o, i) => { if (!i || dist(o, p) < 0.8) return; if (inTri(o, p, POSTS[0], POSTS[1])) { const near = clamp(1.25 - dist(o, p) / 25, 0.35, 1); const pb = 0.42 * near; through *= 1 - pb; if (pb > bp) { bp = pb; blocker = i; } } });
  /* the keeper: on the line from the ball to the middle of the goal and a few metres off his line is where he wants to be */
  const ideal = toward(GOAL, p, Math.min(4, dist(GOAL, p) * 0.3)), koff = dist(k, ideal);
  const keeper = koff > 6 ? 1.6 : koff > 3 ? 1.25 : 0.9;
  /* pressure on the shooter */
  const near = Math.min(...opp.slice(1).map(o => dist(o, p)));
  const press = near < 1.2 ? 0.7 : near < 2.5 ? 0.85 : 1;
  const onTarget = clamp(base * keeper * press, 0.005, 0.92);
  const pBlock = 1 - through;
  return { xg: onTarget * through, base, pBlock, blocker, keeper: koff, press: near };
}

/* the chance a pass comes off, and what is most likely to stop it. a→z is where the ball goes, rr the man it is meant for
   (null for a ball into space), from the passer; team and opp are everyone's positions when it is played. */
export function passOdds(a, z, from, rr, team, opp) {
  const Lp = dist(a, z), defs = opp.map((o, i) => ({ o, i })).filter(d => d.i);
  const cross = a.x > 80 && Math.abs(a.y - 34) > 12 && inBox(z) && Lp > 10 && z.x > 93, loft = Lp > 28 || cross;
  const tb = Lp / (loft ? V_LOFT : V_GROUND) + (loft ? 0.45 : 0.1);
  /* 1. the pass itself: longer, lofted and hurried passes go astray more often */
  const pNear = Math.min(...defs.map(d => dist(d.o, a)));
  const pAcc = clamp(0.99 - (loft ? 0.0025 : 0.0035) * Lp - (loft ? 0.03 : 0) - (pNear < 1.5 ? 0.12 : pNear < 3 ? 0.05 : 0), 0.55, 0.99);
  /* 2. a ground pass can be cut out by anyone who reaches its line before the ball goes past him */
  let pThru = 1, cutBy = null, cutP = 0, cutAt = null;
  if (!loft) defs.forEach(({ o, i }) => {
    const g = along(a, z, o); if (g.s < 1.5 || g.s > g.L - 1.2) return;
    const tBall = g.s / V_GROUND + 0.1, tDef = Math.max(0, g.off - 0.9) / V_DEF + REACT;
    const pi = 0.95 * sig((tBall - tDef) * 5); if (pi < 0.02) return;
    pThru *= 1 - pi; if (pi > cutP) { cutP = pi; cutBy = i; cutAt = { x: a.x + g.vx * g.s, y: a.y + g.vy * g.s }; }
  });
  /* 3. the race to the ball: the receiver against the quickest defender (the keeper too, for a ball into his box) */
  let pWin = 1, racer = null, tackle = false;
  const tR = rr != null ? dist(team[rr], z) / V_ATT : Infinity;
  let tD = Infinity;
  defs.forEach(({ o, i }) => { const t = Math.max(0, dist(o, z) - 1) / V_DEF + REACT; if (t < tD) { tD = t; racer = i; } });
  if (loft && inBox(z)) { const t = Math.max(0, dist(opp[0], z) - 3) / 6 + REACT; if (t < tD) { tD = t; racer = 0; } }
  if (rr == null) { /* nobody is going for it: whoever is nearest of either side gets it */
    let tA = Infinity; team.forEach((p, i) => { if (i !== from) tA = Math.min(tA, dist(p, z) / V_ATT); });
    pWin = sig((Math.max(tb, tD) - Math.max(tb, tA)) * 4);
  } else {
    const TR = Math.max(tb, tR), TD = Math.max(tb, tD);
    /* who gets there first decides it; how much room the receiver has (if he is free, the defender cannot even
       challenge) tips a close race */
    const room = clamp(tD - tR, -1.5, 1.5);
    pWin = sig((TD - TR + 0.35 * room + (loft ? 0.1 : 0.3)) * (loft ? 3 : 4));
    tackle = tR <= tb + 0.15;
  }
  const broke = defs.filter(({ o }) => o.x > a.x + 0.5 && o.x < z.x - 0.5 && along(a, z, o).off < 12).length; /* taken out of the game: goal-side of the passer, behind the receiver, near the ball's path */
  const p = pAcc * pThru * pWin;
  return { p, pAcc, pThru, pWin, loft, cross, tb, cutBy, cutAt, racer, tackle, pNear, broke, Lp, risk: [[1 - pAcc, 'acc'], [1 - pThru, 'cut'], [1 - pWin, 'race']].sort((x, y) => y[0] - x[0])[0] };
}

export function adjudicate(states, read, start) {
  const L = start.labels, nm = i => i === 0 ? 'keeper' : (L[i] || 'player');
  const verdicts = [], actions = [];
  read.warns.forEach(w => verdicts.push({ ok: false, stop: false, k: w.k, t: w.t }));
  let cut = states.length, shot = null, bypassed = 0, metres = 0;
  const steps = read.steps;
  const fail = (j, beat, cap, k, t) => { states[j].beat = beat; states[j].cap = cap; verdicts.push({ ok: false, stop: true, k, t }); cut = j + 1; };

  for (let j = 1; j < states.length && cut === states.length; j++) {
    const st = steps[j], meta = st.meta || {}, prev = states[j - 1], cur = states[j], k = meta.k ? meta.k[meta.k.length - 1] : -1;
    const opp = prev.opp, defs = opp.map((o, i) => ({ o, i })).filter(d => d.i);

    if (meta.pass) {
      const a = prev.ball, z = cur.ball, from = meta.pass.from;
      /* who is meant to get it: the man it is played to, or the runner who goes onto a ball into space */
      let rr = typeof st.b === 'number' ? st.b : null, rStep = j;
      if (rr == null) for (let q = j + 1; q < steps.length; q++) { const m = steps[q].meta || {}; if (m.meets != null) { rr = m.meets; rStep = q; break; } if (m.pass || m.shot) break; }
      /* offside, judged when the ball is played */
      if (rr != null && rr !== from) {
        const line = opp.map(p => p.x).sort((p, q) => q - p)[1], r = prev.team[rr];
        if (r.x > 52.5 && r.x > line + 0.3 && r.x > a.x + 1) { actions.push({ k, kind: 'pass', p: 0, what: 'offside' }); fail(j, 'Offside', `Offside: the ${nm(rr)} is past their last defender when the ball is played. The flag goes up.`, k, `Offside: the ${nm(rr)} was ${(r.x - line).toFixed(1)} m past their line when the ball was played.`); break; }
      }
      const od = passOdds(a, z, from, rr, prev.team, opp), { p, loft, cross, cutBy, cutAt, racer, tackle, pNear, pAcc, pWin, pThru, Lp, broke } = od;
      actions.push({ k, kind: 'pass', p, broke, loft, cross, risk: od.risk, cutBy, racer, rr });
      if (p < 0.5) {
        const mode = actions[actions.length - 1].risk[1];
        if (mode === 'cut') { cur.ball = { ...cutAt }; cur.opp[cutBy] = { ...cutAt }; fail(j, 'Cut out', `Cut out. Their ${who(cutBy)} reads it and steps into the passing lane.`, k, `Cut out: this pass comes off ${pct(p)} of the time, and the likeliest thing to go wrong is their ${who(cutBy)} getting across the line of the pass before the ball is past him.`); }
        else if (mode === 'race') {
          const d = racer, spot = rr != null ? toward(z, cur.opp[d] || opp[d], 0.8) : z;
          cur.opp[d] = toward(spot, opp[d], -0.6); cur.ball = { ...spot };
          const word = d === 0 ? (loft ? 'The keeper comes and claims it.' : 'The keeper is out quickly to smother it.') : loft ? `Their ${who(d)} wins it in the air.` : tackle ? `Their ${who(d)} is tight and nicks it as the ${nm(rr)} takes his touch.` : rr == null ? `Nobody goes for it and their ${who(d)} picks it up.` : `Their ${who(d)} gets there first.`;
          if (rStep !== j) { cut = j + 1; }
          fail(j, d === 0 ? 'Keeper' : tackle && !loft ? 'Tackled' : loft ? 'Won in the air' : 'Beaten to it', word, k, `${word} This pass comes off ${pct(p)} of the time${rr != null ? `: their ${who(d)} is ${dist(opp[d], z).toFixed(0)} m from where it lands, the ${nm(rr)} ${dist(prev.team[rr], z).toFixed(0)} m` : ''}.`);
        } else {
          const ang = Math.atan2(z.y - a.y, z.x - a.x) + 0.35, off = { x: clamp(z.x + Math.cos(ang) * 6, 0.5, 104.5), y: clamp(z.y + Math.sin(ang) * 6, 0.5, 67.5) };
          cur.ball = off; fail(j, 'Astray', `The pass is overhit and runs away from the ${rr != null ? nm(rr) : 'runner'}.`, k, `The pass goes astray: at ${Lp.toFixed(0)} m${pNear < 3 ? ' and under pressure' : ''} it comes off only ${pct(p)} of the time.`);
        }
        break;
      }
      bypassed += broke; metres += Math.max(0, z.x - a.x);
    } else if (meta.carry != null) {
      const i = meta.carry, a = prev.team[i], z = cur.team[i], g0 = along(a, z, z);
      let tackler = null, tp = 0, tAt = null; const tries = [];
      defs.forEach(({ o, i: d }) => {
        const g = along(a, z, o); if (g.s < -1 || g.s > g0.L + 2) return;
        const sAt = clamp(g.s, 0, g0.L), tC = sAt / V_CARRY + 0.2, tD = Math.max(0, g.off - 1) / V_DEF + REACT;
        const pi = 0.38 * sig((tC - tD) * 3.5) * (o.x > a.x - 1 ? 1 : 0.5); if (pi < 0.03) return; /* a defender behind the ball can only chase */
        tries.push(pi); if (pi > tp) { tp = pi; tackler = d; tAt = { x: a.x + g.vx * sAt, y: a.y + g.vy * sAt }; }
      });
      /* the nearest man makes the real challenge; the others only cover, so each extra one counts for less */
      const pKeep = tries.sort((x, y) => y - x).reduce((acc, pi, n) => acc * (1 - pi * [1, 0.3, 0.1, 0.04][Math.min(n, 3)]), 1);
      actions.push({ k, kind: 'carry', p: pKeep, tackler });
      if (pKeep < 0.5) { cur.team[i] = toward(tAt, a, 1.1); cur.opp[tackler] = { ...tAt }; cur.ball = toward(tAt, a, -0.4); fail(j, 'Tackled', `Their ${who(tackler)} steps across and wins it off the ${nm(i)}.`, k, `Tackled: the ${nm(i)} gets through only ${pct(pKeep)} of the time. Their ${who(tackler)} can get across to him.`); break; }
      metres += Math.max(0, z.x - a.x);
    } else if (meta.shot) {
      const a = prev.ball, sc = shotChance(a, opp);
      shot = { ...sc, at: a };
      actions.push({ k, kind: 'shot', p: sc.xg, sc });
      /* the same drawing always gets the same roll, so a result can be shown to someone else and repeated */
      let h = 2166136261; for (const c of JSON.stringify(steps.map(x => [x.b, x.mv]))) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
      const roll = ((h >>> 0) % 10000) / 10000; shot.scored = roll < sc.xg;
      if (shot.scored) { cur.shot = { out: 'goal' }; cur.ball = { x: 105.8, y: clamp(st.b[1], 30.8, 37.2) }; cur.beat = 'Goal'; cur.cap = `Goal! ${sc.xg >= 0.3 ? 'A big chance, taken.' : `A chance that goes in only ${pct(sc.xg)} of the time, and this one does.`}`; }
      else if (sc.pBlock >= 0.5 && sc.blocker) { const bl = opp[sc.blocker]; cur.opp[sc.blocker] = { ...bl }; cur.shot = { out: 'blocked' }; cur.ball = toward(bl, a, 0.7); cur.beat = 'Blocked'; cur.cap = `Blocked: their ${who(sc.blocker)} is in the way.`; }
      else if (roll > 0.72 && sc.pBlock < 0.5) { const side = st.b[1] < 34 ? -1 : 1; cur.shot = { out: 'wide' }; cur.ball = { x: 106.5, y: 34 + side * (4.6 + roll * 2) }; cur.beat = 'Wide'; cur.cap = `Wide of the post. It was a chance that goes in ${pct(sc.xg)} of the time.`; }
      else { cur.shot = { out: 'saved' }; cur.ball = toward(opp[0], a, 0.8); cur.beat = sc.base < 0.04 ? 'Easy save' : 'Saved'; cur.cap = sc.xg < 0.06 ? `A hopeful effort the keeper gathers. From there it goes in ${pct(sc.xg)} of the time.` : `Saved. A real chance, though: it goes in ${pct(sc.xg)} of the time.`; }
    }
  }

  /* the reward: how often the whole move would end in a goal, the chance of every action coming off times the shot */
  const reach = actions.filter(x => x.kind !== 'shot').reduce((s, x) => s * x.p, 1);
  const failed = verdicts.some(v => v.stop);
  const lastState = states[Math.min(cut, states.length) - 1];
  let pGoal = 0, threat = 0;
  if (!failed && shot) pGoal = reach * shot.xg;
  else if (!failed && lastState) { threat = shotChance(lastState.ball, lastState.opp).xg; }
  /* the chance it creates, rated as analysts rate chances; the risk of getting there is reported beside it */
  const q = shot ? shot.xg : 0;
  const grade = q >= 0.3 ? { stars: 3, t: 'Big chance' } : q >= 0.15 ? { stars: 2, t: 'Good chance' } : q >= 0.07 ? { stars: 1, t: 'Half chance' } : { stars: 0, t: shot ? 'Long shot' : '' };
  if (!failed && shot) verdicts.push({ ok: true, k: -1, t: `${shot.scored ? 'Goal! ' : ''}${grade.t}: this move scores about ${pct(pGoal)} of the time.` });
  else if (!failed) verdicts.push({ ok: true, k: -1, t: 'It comes off: nothing in it is likely to be defended.' });
  return { states: states.slice(0, cut), verdicts, last: lastState, report: { actions, reach, pGoal, threat, shot, grade, failed, bypassed, metres } };

  function who(i) { return i === 0 ? 'keeper' : 'defender'; }
}
const pct = v => Math.round(clamp(v, 0, 1) * 100) + '%';
export { pct };
