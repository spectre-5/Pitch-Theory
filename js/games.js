/* Stop the goal: the rules and the recreated moments, with no drawing. */

/* ---------- a recreated moment: keyframes for every player and the ball ---------- */
const gSmooth = u => u * u * (3 - 2 * u);
function gPath(keys, t) {
  if (t <= keys[0][0]) return { x: keys[0][1], y: keys[0][2] };
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const a = keys[i - 1], b = keys[i], u = gSmooth((t - a[0]) / (b[0] - a[0] || 1));
    return { x: a[1] + (b[1] - a[1]) * u, y: a[2] + (b[2] - a[2]) * u };
  }
  const l = keys[keys.length - 1]; return { x: l[1], y: l[2] };
}
export function scene(def) {
  const pos = (side, i, t) => gPath(def[side][i][1], t);
  const bpt = (k, t) => k.on ? (() => { const [s, i] = k.on, p = pos(s, i, t); return { x: p.x + .9, y: p.y + .5 }; })() : { x: k.x, y: k.y };
  const ball = t => {
    const K = def.ball; if (t <= K[0].t) return { ...bpt(K[0], t), lift: 0 };
    for (let i = 1; i < K.length; i++) if (t <= K[i].t) {
      const a = K[i - 1], b = K[i];
      if (a.on && b.on && a.on[0] === b.on[0] && a.on[1] === b.on[1]) return { ...bpt(a, t), lift: 0 };
      const pa = bpt(a, a.t), pb = bpt(b, b.t), u = (t - a.t) / (b.t - a.t || 1);
      return { x: pa.x + (pb.x - pa.x) * u, y: pa.y + (pb.y - pa.y) * u, lift: (b.lift || 0) * Math.sin(Math.PI * u) };
    }
    const l = K[K.length - 1]; return { ...bpt(l, t), lift: 0 };
  };
  return {
    dur: def.dur, labels: def.us.map(p => p[0]), olabels: def.them.map(p => p[0]),
    at(t) { const b = ball(t); return { T: def.us.map((_, i) => pos('us', i, t)), O: def.them.map((_, i) => pos('them', i, t)), B: { x: b.x, y: b.y }, lift: b.lift }; }
  };
}

/* ---------- stop the goal ---------- */
/* one defender, moved up to R metres at the freeze, then follows exactly the run he really made from there.
   The pass is cut out if the ball passes within REACH of him while it travels. */
export const STOP_R = 5, STOP_REACH = 1;
export function stopCheck(G, j, off) {
  const sc = G.sc;
  for (let t = Math.max(G.freeze, G.pass[0]); t <= G.pass[1]; t += .02) {
    const F = sc.at(t); if (F.lift > .4) continue;
    const p = F.O[j]; if (Math.hypot(p.x + off.x - F.B.x, p.y + off.y - F.B.y) <= STOP_REACH) return { t, at: { x: F.B.x, y: F.B.y } };
  }
  return null;
}
export function stopRegions(G, step = .5) {
  return G.sc.olabels.map((lab, j) => {
    if (j === 0) return [];
    const ok = [];
    for (let dx = -STOP_R; dx <= STOP_R + 1e-6; dx += step) for (let dy = -STOP_R; dy <= STOP_R + 1e-6; dy += step) if (Math.hypot(dx, dy) <= STOP_R + 1e-6 && stopCheck(G, j, { x: dx, y: dy })) ok.push({ x: dx, y: dy });
    return ok;
  });
}
export const STOP = [
  {
    title: 'The cut-back', freeze: 1.2, pass: [2.25, 3.2], view: { x: 88, y: 40, w: 52 },
    idea: 'When a winger reaches the byline, defenders instinctively sprint towards their own goal. The ball almost never goes there: it comes back to the edge of the six-yard box and the penalty spot. The holding midfielder’s job is to stop at that edge and guard the cut-back, not to join the crowd on the goal line.',
    def: {
      dur: 4.6,
      us: [['GK', [[0, 16, 34]]], ['CB', [[0, 50, 28]]], ['CB', [[0, 50, 42]]], ['FB', [[0, 62, 10]]], ['FB', [[0, 70, 62], [3, 78, 62]]], ['6', [[0, 66, 36], [3, 70, 36]]],
        ['8', [[0, 80, 46], [2.2, 86.5, 43.5], [3.2, 91.5, 41], [4.6, 93, 40]]], ['8', [[0, 76, 26], [3, 84, 27]]], ['W', [[0, 89, 60], [2.2, 101.4, 58.6], [4.6, 100, 56]]], ['9', [[0, 92, 42], [2.2, 99.5, 39], [3.4, 101.5, 35.2]]], ['F', [[0, 91, 30], [2.2, 99, 31], [3.4, 101, 30]]]],
      them: [['GK', [[0, 102, 36], [2.2, 103.2, 37.5], [3.6, 103.6, 34.4]]], ['CB', [[0, 95, 40], [2.2, 100.4, 38.4], [3.4, 102.3, 35.6]]], ['CB', [[0, 94, 31], [2.2, 99.8, 31.4], [3.4, 101, 30.6]]], ['FB', [[0, 91, 58], [2.2, 94, 58], [3.4, 96, 57]]], ['FB', [[0, 92, 21], [2.2, 97, 24], [3.4, 98.5, 26]]],
        ['6', [[0, 86, 38], [2.2, 93.6, 37.6], [3.4, 95.0, 38.6]]], ['8', [[0, 80, 49], [2.2, 85.6, 52], [3.4, 88, 50]]], ['8', [[0, 78, 30], [2.2, 83, 31], [3.4, 86, 33]]], ['W', [[0, 72, 58], [3, 80, 59]]], ['W', [[0, 70, 14], [3, 74, 18]]], ['ST', [[0, 60, 36]]]],
      ball: [{ t: 0, on: ['us', 8] }, { t: 2.25, on: ['us', 8] }, { t: 3.2, on: ['us', 6] }, { t: 3.32, on: ['us', 6] }, { t: 4.0, x: 105.4, y: 37.1 }]
    }
  },
  {
    title: 'The channel', freeze: 0.8, pass: [1.62, 2.95], view: { x: 84, y: 40, w: 60 },
    idea: 'The pass went through the gap between the centre-back and the full-back, the channel. The full-back was wide marking nobody: the winger had already come inside. Three steps in and he sits on the line of the pass. A full-back tucks in when there is no one outside him.',
    def: {
      dur: 4.6,
      us: [['GK', [[0, 14, 34]]], ['CB', [[0, 45, 28]]], ['CB', [[0, 45, 42]]], ['FB', [[0, 58, 10], [3, 64, 10]]], ['FB', [[0, 60, 60], [3, 68, 60]]], ['6', [[0, 60, 34]]],
        ['8', [[0, 64, 24], [3, 72, 24]]], ['10', [[0, 66, 35], [1.6, 70.2, 34.6], [3, 74, 36]]], ['W', [[0, 78, 12], [3, 86, 16]]], ['9', [[0, 82, 32], [3, 91, 31]]], ['W', [[0, 79, 53], [1.6, 84.4, 49.8], [2.95, 95.1, 46.2], [4.6, 97, 45]]]],
      them: [['GK', [[0, 101, 35], [3, 101, 36], [3.7, 102.6, 33.2]]], ['CB', [[0, 84, 25], [3, 92, 26]]], ['CB', [[0, 85, 33], [1.6, 86.5, 33], [3, 92, 31]]], ['FB', [[0, 84, 13], [3, 92, 18]]], ['FB', [[0, 82, 48], [1.6, 84.5, 47.6], [3, 90, 49.5]]],
        ['6', [[0, 75, 29.4], [3, 79, 31]]], ['8', [[0, 72, 44], [3, 77, 44]]], ['8', [[0, 72, 22], [3, 76, 23]]], ['W', [[0, 64, 12]]], ['W', [[0, 64, 56]]], ['ST', [[0, 56, 34]]]],
      ball: [{ t: 0, on: ['us', 7] }, { t: 1.62, on: ['us', 7] }, { t: 2.95, on: ['us', 10] }, { t: 3.38, on: ['us', 10] }, { t: 4.0, x: 105.4, y: 37.0 }]
    }
  }
];
STOP.forEach(G => { G.sc = scene(G.def); });
