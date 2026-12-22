/* The tactics board's model, shared by the page (board.js) and the build check (tools/build_course.mjs).

   A scene is plain data:
     T, O     your players and theirs, { id: [x, y, label, from] }; ids are unique across both; `from` hides a player until that step
     ball     who has it (an id)         view   [x0, y0, x1, y1] in metres on a 105 x 68 pitch; your team attacks to the right
     zones    { id: [x, y, w, h, label] }; the standard ones (T1-T3, L1-L5, L2T3…) need no definition
   A step changes it: move { id: [x, y] }, carry [x, y] (the player on the ball dribbles), pass "id", plus say, zones, focus, rays. */
export const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export const LANES = [['Left wing', 0, 13.84], ['Left half-space', 13.84, 11], ['Centre', 24.84, 18.32], ['Right half-space', 43.16, 11], ['Right wing', 54.16, 13.84]];
export const THIRDS = [['Own third', 0], ['Middle third', 35], ['Final third', 70]];
export function zone(id, sc) {
  if (sc && sc.zones && sc.zones[id]) { const [x, y, w, h, t] = sc.zones[id]; return { x, y, w, h, t }; }
  let m;
  if ((m = id.match(/^T([123])$/))) return { x: THIRDS[m[1] - 1][1], y: 0, w: 35, h: 68, t: THIRDS[m[1] - 1][0] };
  if ((m = id.match(/^L([1-5])$/))) return { x: 0, y: LANES[m[1] - 1][1], w: 105, h: LANES[m[1] - 1][2], t: LANES[m[1] - 1][0] };
  if ((m = id.match(/^L([1-5])T([123])$/))) { const l = LANES[m[1] - 1], t = THIRDS[m[2] - 1]; return { x: t[1], y: l[1], w: 35, h: l[2], t: l[0], full: `${l[0]}, ${t[0].toLowerCase()}` }; }
  return null;
}
export const inZone = (p, z) => p[0] >= z.x && p[0] <= z.x + z.w && p[1] >= z.y && p[1] <= z.y + z.h;
export const CELLS = [1, 2, 3].flatMap(t => [1, 2, 3, 4, 5].map(l => `L${l}T${t}`));

/* the first state of a scene, with step 0's highlights if it has steps */
export function start(sc) {
  const P = {};
  ['T', 'O'].forEach(s => Object.entries(sc[s] || {}).forEach(([id, v]) => { P[id] = { s, p: [v[0], v[1]], t: v[2] || '', from: v[3] || 0 }; }));
  const st = { P, hold: sc.ball || null, n: 0, arrows: [], ghosts: [], zones: sc.on || [], focus: sc.focus || null };
  return sc.steps ? { ...st, ...pick(sc.steps[0]), hold: sc.steps[0].ball || st.hold } : st;
}
const pick = s => ({ say: s.say || '', zones: s.zones || [], focus: s.focus || null, rays: s.rays || null });

export function next(st, s) {
  const P = {}, arrows = [], ghosts = [], mv = { ...(s.move || {}) };
  if (s.carry) mv[st.hold] = s.carry;
  for (const id in st.P) {
    const a = st.P[id], to = mv[id]; P[id] = to ? { ...a, p: to } : a;
    if (to && gap(a.p, to) > 1.2) { arrows.push([a.p, to, a.s === 'O' ? 'press' : s.carry && id === st.hold ? 'carry' : 'run', id]); if (a.s === 'T') ghosts.push(a.p); }
  }
  let hold = s.ball || st.hold;
  if (s.pass) { hold = s.pass.replace(/^o:/, ''); arrows.push([P[st.hold].p, P[hold].p, 'pass']); }
  return { P, hold, n: st.n + 1, arrows, ghosts, passed: !!s.pass, ...pick(s) };
}
export const run = (sc, steps, from) => { const out = [from || start(sc)]; (steps || []).forEach(s => out.push(next(out[out.length - 1], s))); return out; };
export const states = sc => run(sc, (sc.steps || []).slice(1));
export const nearest = (st, id) => Math.min(...Object.values(st.P).filter(q => q.s !== st.P[id].s).map(q => gap(q.p, st.P[id].p)));
/* where did a dragged player end up? the closest marked spot that holds them, or none */
export const spotFor = (spots, p) => spots.map(s => ({ s, d: gap(s.at, p) / s.r })).filter(x => x.d <= 1).sort((a, b) => a.d - b.d).map(x => x.s)[0] || null;
