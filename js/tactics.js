import { P, dist, clamp } from './util.js';
import { shiftAll, holdLine, settle, settleStyle, simulate, MID_STYLE } from './engine.js';
import { backLine } from './style.js';

/* =================== Build your tactics ===================
   A team is a formation, a role for each outfield player and one choice for each team instruction. From those this
   file draws the team's shape in each phase, writes the moves it plays, and gives it a pressing and a defending
   behaviour. A match is judged by rules where every choice has a counter (see "the match" below), and every manager
   is read into the same roles and instructions from his drawn shapes and moves, so both sides are judged alike.
   Everything is in metres with the team attacking to the right (own goal at x = 0, pitch 105 x 68, y = 0 is the left
   touchline). */

let FAMS = null;
const avg = a => a.reduce((s, v) => s + v, 0) / a.length;
const R = (x, y) => ({ x: clamp(x, 1, 104), y: clamp(y, 1, 67) });
export const flip = t => t.map(p => ({ x: 105 - p.x, y: 68 - p.y }));
export const fmt = t => t.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ');

export const FORMS = [
  { k: '433', name: '4-3-3' }, { k: '4231', name: '4-2-3-1' }, { k: '3421', name: '3-4-2-1' }, { k: '442', name: '4-4-2' }, { k: '352', name: '3-5-2' }
];

/* ---------- positions and roles ---------- */
const TYPE = l => l === 'GK' ? 'gk' : /^(LB|RB)$/.test(l) ? 'fb' : /WB$/.test(l) ? 'wb' : l === 'CB' ? 'cb' : l === '6' ? 'dm' : l === '10' ? 'am' : /^(LW|RW|LM|RM)$/.test(l) ? 'w' : l === '9' ? 'st' : 'cm';
const SL = {};
/* the eleven of a formation: type, side (-1 left, 0 centre, +1 right) and teamsheet spot */
export function slots(k) {
  if (SL[k]) return SL[k];
  const F = FAMS[k], p = P(F.p), cbs = F.lab.map((l, i) => l === 'CB' ? i : -1).filter(i => i >= 0);
  return (SL[k] = F.lab.map((l, i) => { let t = TYPE(l); if (t === 'cb' && cbs.length === 3 && i !== cbs[1]) t = 'wcb'; return { i, l, t, s: p[i].y < 30 ? -1 : p[i].y > 38 ? 1 : 0, x: p[i].x, y: p[i].y }; }));
}
export const POS = { fb: 'full-back', wb: 'wing-back', cb: 'centre-back', wcb: 'centre-back', dm: 'holding midfielder', cm: 'central midfielder', am: 'attacking midfielder', w: 'wide forward', st: 'striker' };
export const ROLES = {
  fb: [
    { v: 'over', t: 'Overlapping full-back', x: 'Runs round the outside of the winger to the byline. Width and an extra crosser, but space behind him if you lose the ball.' },
    { v: 'inv', t: 'Inverted full-back', x: 'Steps into midfield beside the holding player when you have the ball. An extra passer in the middle and cover against counters; the winger must hold the width.' },
    { v: 'hold', t: 'Holding full-back', x: 'Stays back and tucks in, so the back four becomes a back three on the ball. Safe, but adds nothing going forward.' }],
  wb: [
    { v: 'att', t: 'Attacking wing-back', x: 'Plays as a winger when you have the ball, high on the touchline. All of the width on his side, and a long way from home when you lose it.' },
    { v: 'sup', t: 'Supporting wing-back', x: 'Stays level with midfield and arrives later. Less width up front, more cover behind.' }],
  cb: [
    { v: 'stay', t: 'Centre-back', x: 'Stays in the back line, wins the ball and gives it to a midfielder.' },
    { v: 'bpd', t: 'Ball-playing centre-back', x: 'Carries the ball into midfield when the space opens. An extra man to beat the press and to break man-marking; he must get back if you lose it.' }],
  wcb: [
    { v: 'stay', t: 'Centre-back', x: 'Stays in the back three, wins the ball and gives it simply.' },
    { v: 'ocb', t: 'Overlapping centre-back', x: 'Runs past the wing-back to join the attack. Width and an extra man forward, but the back line is a man short when you lose the ball.' }],
  dm: [
    { v: 'anchor', t: 'Anchor', x: 'Holds the space in front of the defence. Always one man screening behind the ball.' },
    { v: 'dlp', t: 'Deep-lying playmaker', x: 'Drops to collect from the defenders and sets the tempo. An extra creator, and he moves about, which drags markers.' },
    { v: 'half', t: 'Half-back', x: 'Drops between the centre-backs, who split wide. Three at the back to beat a two-man press, but one fewer in midfield.' }],
  cm: [
    { v: 'b2b', t: 'Box-to-box midfielder', x: 'Arrives late in the box when you attack, which beats an offside trap, and runs back when you lose it. Midfield is thinner on the break.' },
    { v: 'mez', t: 'Mezzala', x: 'Drifts wide into the gap between their full-back and centre-back to receive between the lines. Hard to mark man to man.' },
    { v: 'hold', t: 'Holding midfielder', x: 'Stays in midfield as a second screen. Safer, but one fewer runner forward.' }],
  am: [
    { v: 'ten', t: 'Number 10', x: 'Finds space between their midfield and defence, turns and plays the final pass.' },
    { v: 'ss', t: 'Shadow striker', x: 'Runs past the striker into the box from deep, which beats an offside trap. More goals from midfield, less link play.' }],
  w: [
    { v: 'wing', t: 'Winger', x: 'Stays on the touchline to beat his man and cross. Stretches their back line and gives you the byline.' },
    { v: 'if', t: 'Inside forward', x: 'Starts wide and cuts inside to shoot or run in behind. A goal threat and a counter outlet; the width has to come from the full-back.' }],
  st: [
    { v: 'run', t: 'Advanced forward', x: 'Plays on the shoulder of the last defender and runs in behind. Deadly against a high line, easy to catch offside alone.' },
    { v: 'tm', t: 'Target man', x: 'Holds the ball up and wins headers. Long balls and crosses have a target; he will not run in behind.' },
    { v: 'f9', t: 'False 9', x: 'Drops into midfield to link play. Their centre-backs have nobody to mark, but nobody is in the box unless others run.' }]
};
const RDEF = {
  '433': [null, 'over', 'stay', 'stay', 'hold', 'anchor', 'mez', 'b2b', 'if', 'run', 'wing'],
  '4231': [null, 'over', 'stay', 'stay', 'hold', 'anchor', 'dlp', 'ten', 'if', 'run', 'wing'],
  '3421': [null, 'stay', 'stay', 'stay', 'att', 'anchor', 'dlp', 'att', 'ten', 'run', 'ss'],
  '442': [null, 'over', 'stay', 'stay', 'hold', 'if', 'b2b', 'hold', 'wing', 'tm', 'run'],
  '352': [null, 'stay', 'bpd', 'stay', 'att', 'b2b', 'dlp', 'mez', 'att', 'tm', 'run']
};
/* the roles a player can take: a half-back only behind a back four, and only one */
export function roleOpts(T, i) {
  const s = slots(FORMS[T.f].k)[i], back4 = slots(FORMS[T.f].k).filter(x => x.t === 'cb').length === 2;
  return ROLES[s.t].filter(o => o.v !== 'half' || (back4 && !T.r.some((r, j) => j !== i && r === 'half')));
}
export const roleOf = (T, i) => { const s = slots(FORMS[T.f].k)[i]; return s.t === 'gk' ? null : ROLES[s.t].find(o => o.v === T.r[i]); };

/* ---------- team instructions ---------- */
export const PHASES = [
  { k: 'build', t: 'Build-up', d: 'Your keeper has the ball after a goal kick and the opponent presses.' },
  { k: 'attack', t: 'Attack', d: 'You have the ball in their half against a settled defence.' },
  { k: 'press', t: 'Press', d: 'Their keeper has the ball and they want to play out from the back.' },
  { k: 'block', t: 'Block', d: 'They have the ball in midfield and you defend as a unit.' },
  { k: 'trans', t: 'Transitions', d: 'The seconds after the ball changes hands.' }
];
export const INSTR = [
  { ph: 'build', id: 'height', t: 'Where the team starts', o: [
    { v: 'bait', t: 'Deep, to invite the press', x: 'Centre-backs on the edge of your box and the team close to them. It pulls a high press forward, so there is more space behind it once you play through, and a lost ball is closer to your goal. Wasted against a team that does not press.' },
    { v: 'normal', t: 'Edge of the box', x: 'The usual start: enough room to pass short without inviting all of their pressure.' },
    { v: 'high', t: 'Pushed up', x: 'The team waits higher and the centre-backs start wide of the box. Less at stake either way: a lost ball is further from goal, and beating the press gains less.' }] },
  { ph: 'build', id: 'route', t: 'Way forward', o: [
    { v: 'middle', t: 'Through midfield', x: 'Short passes into midfield, then into a player between their lines. Beats a press that shows you the touchline; walks into a press that forces you inside unless you have extra men there.' },
    { v: 'wide', t: 'Down the touchline', x: 'Out to the full-back, then down the line. Beats a press that shows you inside; the touchline becomes their extra defender against a press that forces you wide.' },
    { v: 'long', t: 'Long to the forwards', x: 'Skip the press. Works with a target man to win the header or a runner to chase it, and against man-marking that leaves nobody spare. Against a team that sits back, you just give the ball away.' }] },
  { ph: 'attack', id: 'focus', t: 'Where you attack', o: [
    { v: 'left', t: 'Down the left', x: 'Overload the left side: the ball goes there and your wide players and runners on that side combine.' },
    { v: 'centre', t: 'Through the middle', x: 'Combine through the centre, between their midfield and defence. Strong against a block that covers the width, blocked by a narrow one.' },
    { v: 'right', t: 'Down the right', x: 'Overload the right side: the ball goes there and your wide players and runners on that side combine.' }] },
  { ph: 'attack', id: 'final', t: 'Final ball', o: [
    { v: 'cross', t: 'Cross', x: 'Deliver it into the box from wide. Works with a target man and several runners; a deep back line with bodies in the box heads it away.' },
    { v: 'cutback', t: 'Cut-back', x: 'Get to the byline and pull it back to a runner arriving at the penalty spot, where defenders face their own goal. Needs someone wide to reach the byline; strongest against a deep line.' },
    { v: 'through', t: 'Through ball', x: 'Slip a runner in behind the back line. Deadly against a high line, useless against a deep one.' }] },
  { ph: 'attack', id: 'tempo', t: 'Tempo', o: [
    { v: 'patient', t: 'Patient', x: 'Move the ball side to side until a gap opens. Pulls a narrow block apart, but gives a high line time to squeeze.' },
    { v: 'quick', t: 'Quick', x: 'Play forward as soon as you can, before the defence is set. Catches a high line out; rushes into a deep block.' }] },
  { ph: 'press', id: 'height', t: 'Where you press', o: [
    { v: 'high', t: 'In their box', x: 'The forwards go straight at the keeper and centre-backs. Win it there and you are close to goal; get played through and they run at your defence.' },
    { v: 'mid', t: 'Outside their box', x: 'Let them have the first pass, then press once the ball leaves their box. Less running, less risk.' },
    { v: 'low', t: 'Do not press', x: 'Drop into your block and let them have the ball. Nothing to play through, and they keep it.' }] },
  { ph: 'press', id: 'trigger', t: 'When you jump', o: [
    { v: 'fb', t: 'Pass to a full-back', x: 'Wait until the ball goes wide, then trap him against the touchline. Strong against teams that go down the touchline.' },
    { v: 'back', t: 'A back pass', x: 'Jump when they pass backwards, when the receiver is facing his own goal. Strong against teams that keep the ball short, useless against long balls.' },
    { v: 'always', t: 'Straight away', x: 'Press every pass with an extra man. The most pressure, but against more men at the back it leaves gaps.' }] },
  { ph: 'press', id: 'how', t: 'How you press', o: [
    { v: 'inside', t: 'Force them inside', x: 'The presser comes from the outside and shows the ball inside, where your midfield waits. Beaten by teams with extra men in midfield.' },
    { v: 'outside', t: 'Force them wide', x: 'The presser comes from the inside and shows the ball the touchline, which becomes an extra defender. Beaten by teams that play through the middle.' },
    { v: 'man', t: 'Man for man', x: 'Everyone picks up a man all over the pitch. Nobody is free, but players who drop and swap positions drag your men away, and a long ball beats it.' }] },
  { ph: 'block', id: 'shape', t: 'Shape without the ball', o: [
    { v: 'two', t: 'Two up front', x: 'Two forwards screen their midfield. Two outlets when you win the ball, but their midfield can have an extra man.' },
    { v: 'one', t: 'One up front', x: 'An extra midfielder to close the middle. Harder to play through, but one forward is alone when you win the ball.' }] },
  { ph: 'block', id: 'line', t: 'Height of the back line', o: [
    { v: 'deep', t: 'Edge of the box', x: 'No space behind, but room in front for cut-backs and shots, and your counters start far from goal.' },
    { v: 'mid', t: 'Middle', x: 'About 27 m from goal: the usual block.' },
    { v: 'high', t: 'High', x: 'Squeeze them near halfway. Less room for their midfield and crosses, but a ball over the top is dangerous.' }] },
  { ph: 'block', id: 'behave', t: 'Line behaviour', o: [
    { v: 'drop', t: 'Drop off', x: 'The line drops when the passer has time. Nothing in behind, but space in front of the box for cut-backs.' },
    { v: 'stepup', t: 'Step up', x: 'The line steps up together to catch runners offside. Beats a lone forward running in behind, but a runner arriving from deep beats it.' }] },
  { ph: 'block', id: 'compact', t: 'Compactness', o: [
    { v: 'narrow', t: 'Narrow and tight', x: 'Close the middle and slide hard to the ball. They will have the flanks and the far side, so crosses and switches hurt you.' },
    { v: 'balanced', t: 'Balanced', x: 'Shift with the ball without leaving the far side empty.' },
    { v: 'wide', t: 'Cover the width', x: 'Keep players across the pitch. Crosses and switches are covered, but there are gaps between your players in the middle.' }] },
  { ph: 'block', id: 'mark', t: 'Marking', o: [
    { v: 'zonal', t: 'Zonal', x: 'Each player guards a space and passes runners on. Your shape stays intact.' },
    { v: 'man', t: 'Man to man', x: 'Each player follows his man. Strong against teams that stay in position; players who drop and drift pull your shape apart.' }] },
  { ph: 'trans', id: 'lose', t: 'When you lose the ball', o: [
    { v: 'counterpress', t: 'Counter-press', x: 'The nearest players hunt the ball at once. The more players you have near the ball, the more often you win it back; when it fails, fewer are behind it.' },
    { v: 'regroup', t: 'Regroup', x: 'Everyone runs back behind the ball and gets into the block first. Safe against fast counters, but you never win it back high.' }] },
  { ph: 'trans', id: 'win', t: 'When you win the ball', o: [
    { v: 'counter', t: 'Counter at once', x: 'Play forward straight away while their team is spread. Dangerous with fast forwards against a team with few players back; a counter-press wins it straight back.' },
    { v: 'keep', t: 'Keep it and settle', x: 'Secure the ball with a pass sideways or back, then attack again with your settled attack. Fewer quick chances, fewer lost balls.' }] }
];
export const DEFAULT = { build: { height: 'normal', route: 'middle' }, attack: { focus: 'left', final: 'cutback', tempo: 'patient' }, press: { height: 'mid', trigger: 'fb', how: 'inside' }, block: { shape: 'two', line: 'mid', behave: 'drop', compact: 'balanced', mark: 'zonal' }, trans: { lose: 'counterpress', win: 'counter' } };
export const newTactics = (f = 0) => ({ f, c: JSON.parse(JSON.stringify(DEFAULT)), r: RDEF[FORMS[f].k].slice(), d: { build: {}, attack: {}, press: {}, block: {} } });
export const setForm = (T, f) => { T.f = f; T.r = RDEF[FORMS[f].k].slice(); T.d = { build: {}, attack: {}, press: {}, block: {} }; };
export const opt = (ph, id, v) => INSTR.find(i => i.ph === ph && i.id === id).o.find(o => o.v === v);
export const isOff = (T, ph, id) => ph === 'press' && id !== 'height' && T.c.press.height === 'low';

/* share code: formation, one digit per instruction, one per outfield role, then any dragged players */
const num = v => v < 0 ? 'n' + -v : '' + v, unnum = s => s[0] === 'n' ? -+s.slice(1) : +s;
export function encode(T) {
  const c = INSTR.map(i => i.o.findIndex(o => o.v === T.c[i.ph][i.id])).join('');
  const sl = slots(FORMS[T.f].k), r = sl.slice(1).map(s => ROLES[s.t].findIndex(o => o.v === T.r[s.i])).join('');
  const d = Object.entries(T.d).flatMap(([ph, o]) => Object.entries(o).filter(([, v]) => v[0] || v[1]).map(([i, v]) => `${({ build: 'b', attack: 'a', press: 'p', block: 'k' })[ph]}${i}.${num(v[0])}.${num(v[1])}`)).join('_');
  return `${FORMS[T.f].k}-${c}-${r}${d ? '-' + d : ''}`;
}
export function decode(s) {
  const [f, c, r, d] = String(s || '').split('-'), fi = FORMS.findIndex(x => x.k === f);
  if (fi < 0 || !c || c.length !== INSTR.length || !r || r.length !== 10) return null;
  const T = newTactics(fi), sl = slots(f);
  for (let n = 0; n < INSTR.length; n++) { const i = INSTR[n], o = i.o[+c[n]]; if (!o) return null; T.c[i.ph][i.id] = o.v; }
  for (let n = 1; n < 11; n++) { const o = ROLES[sl[n].t][+r[n - 1]]; if (!o) return null; T.r[n] = o.v; }
  if (T.r.filter(v => v === 'half').length > 1 || (T.r.includes('half') && sl.filter(x => x.t === 'cb').length !== 2)) return null;
  if (d) d.split('_').forEach(t => { const m = t.match(/^([bapk])(\d+)\.(n?\d+)\.(n?\d+)$/); if (!m) return; const ph = { b: 'build', a: 'attack', p: 'press', k: 'block' }[m[1]]; if (+m[2] > 0 && +m[2] < 11) T.d[ph][m[2]] = [clamp(unnum(m[3]), -30, 30), clamp(unnum(m[4]), -30, 30)]; });
  return T;
}

/* ---------- shapes ---------- */
const drag = (t, T, ph) => t.map((p, i) => { const v = T.d[ph][i]; return v ? R(p.x + v[0], p.y + v[1]) : p; });
const spread = (n, w) => n === 1 ? [34] : Array.from({ length: n }, (_, k) => 34 - w / 2 + w * k / (n - 1));
const S = T => slots(FORMS[T.f].k);
const sideY = (s, v) => s < 0 ? v : s > 0 ? 68 - v : 34;
/* nobody stands on top of a team-mate: push pairs closer than 6 m apart */
function relax(t, fixed = new Set([0])) {
  for (let it = 0; it < 8; it++) for (let i = 1; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
    const a = t[i], b = t[j], d = dist(a, b); if (d >= 6) continue;
    const ux = d > 0.01 ? (b.x - a.x) / d : 0, uy = d > 0.01 ? (b.y - a.y) / d : (i % 2 ? 1 : -1), m = (6 - d) / 2;
    if (!fixed.has(i)) t[i] = R(a.x - ux * m, a.y - uy * m);
    if (!fixed.has(j)) t[j] = R(b.x + ux * m, b.y + uy * m);
  }
  return t;
}
/* the back line on the ball: centre-backs, a half-back and holding full-backs */
const backOnBall = T => S(T).filter(s => s.t === 'cb' || s.t === 'wcb' || (s.t === 'dm' && T.r[s.i] === 'half') || (s.t === 'fb' && T.r[s.i] === 'hold')).sort((a, b) => (a.t === 'dm' ? 34 : a.y) - (b.t === 'dm' ? 34 : b.y));

/* build-up: the shape at a goal kick once everyone is in place, and where the movers start from */
export function buildShape(T) {
  const c = T.c.build, x0 = { bait: 13, normal: 17, high: 25 }[c.height], t = Array(11), pre = {}, sl = S(T);
  t[0] = { x: c.height === 'high' ? 8 : 5, y: 34 };
  const back = backOnBall(T), ys = spread(back.length, { 1: 0, 2: 20, 3: 38, 4: 48, 5: 56 }[back.length]);
  back.forEach((s, k) => {
    t[s.i] = { x: x0 + (s.t === 'dm' ? -1 : s.t === 'fb' ? 1 : 0) + (T.r[s.i] === 'bpd' ? 4 : 0), y: ys[k] };
    if (s.t === 'dm') pre[s.i] = { x: x0 + 15, y: 34 };
    if (s.t === 'fb') pre[s.i] = { x: x0 + 7, y: sideY(s.s, 5) };
  });
  const dms = sl.filter(s => s.t === 'dm' && !t[s.i]);
  for (const s of sl) {
    if (!s.i || t[s.i]) continue;
    const r = T.r[s.i], y = v => sideY(s.s, v);
    if (s.t === 'fb') { t[s.i] = r === 'over' ? { x: x0 + 24, y: y(4) } : { x: x0 + 17, y: y(23) }; pre[s.i] = { x: x0 + 7, y: y(5) }; }
    else if (s.t === 'wb') { t[s.i] = r === 'att' ? { x: x0 + 30, y: y(4) } : { x: x0 + 14, y: y(6) }; if (r === 'att') pre[s.i] = { x: x0 + 14, y: y(6) }; }
    else if (s.t === 'dm') t[s.i] = { x: x0 + (r === 'dlp' ? 11 : 15), y: dms.length === 1 ? 34 : (s.s < 0 ? 27 : 41) };
    else if (s.t === 'cm') t[s.i] = r === 'hold' ? { x: x0 + 21, y: y(24) } : r === 'b2b' ? { x: x0 + 30, y: y(20) } : { x: x0 + 31, y: y(15) };
    else if (s.t === 'am') t[s.i] = r === 'ten' ? { x: x0 + 37, y: s.s ? y(24) : 34 } : { x: x0 + 44, y: s.s ? y(29) : 34 };
    else if (s.t === 'w') t[s.i] = r === 'wing' ? { x: x0 + 40, y: y(4) } : { x: x0 + 38, y: y(16) };
    else if (s.t === 'st') t[s.i] = { x: x0 + (r === 'run' ? 52 : r === 'tm' ? 43 : 33), y: s.s ? y(r === 'run' ? 22 : 31) : 34 };
  }
  if (c.route === 'long') sl.forEach(s => { if (['st', 'w', 'am'].includes(s.t) || (s.t === 'cm' && T.r[s.i] !== 'hold')) t[s.i] = { x: t[s.i].x + 8, y: t[s.i].y }; });
  const fixed = new Set([0, ...back.map(s => s.i)]);
  const out = drag(relax(t.map(p => R(Math.min(p.x, 74), p.y)), fixed), T, 'build');
  return { t: out, pre };
}

/* attack: the shape in their half with the ball in midfield; who stays back and who arrives in the box follow the roles */
export function attackShape(T) {
  const c = T.c.attack, t = Array(11), sl = S(T), fs = { left: -1, centre: 0, right: 1 }[c.focus];
  t[0] = { x: 30, y: 34 };
  const back = sl.filter(s => s.t === 'cb' || (s.t === 'wcb' && T.r[s.i] === 'stay') || (s.t === 'dm' && T.r[s.i] === 'half') || (s.t === 'fb' && T.r[s.i] === 'hold')).sort((a, b) => (a.t === 'dm' ? 34 : a.y) - (b.t === 'dm' ? 34 : b.y));
  const ys = spread(back.length, { 1: 0, 2: 24, 3: 34, 4: 44, 5: 50 }[back.length]);
  back.forEach((s, k) => { t[s.i] = { x: (T.r[s.i] === 'bpd' ? 53 : 46) + (s.t === 'fb' ? 2 : 0), y: ys[k] }; });
  const dms = sl.filter(s => s.t === 'dm' && !t[s.i]);
  /* who else is on this side decides the lane: one player holds the touchline, one the half-space */
  const on = (side, ...rs) => sl.some(x => x.i && x.s === side && rs.includes(T.r[x.i]));
  const two = sl.filter(x => x.t === 'st').length === 2;
  for (const s of sl) {
    if (!s.i || t[s.i]) continue;
    const r = T.r[s.i], y = v => sideY(s.s, v);
    if (s.t === 'wcb') t[s.i] = { x: 72, y: y(11) };
    /* an overlapping full-back waits behind a winger who holds the touchline, and overlaps him when he has the ball */
    else if (s.t === 'fb') t[s.i] = r === 'over' ? (on(s.s, 'wing') ? { x: 76, y: y(5) } : { x: 84, y: y(3) }) : { x: 58, y: y(23) };
    else if (s.t === 'wb') t[s.i] = r === 'att' ? { x: 85, y: y(3) } : { x: 68, y: y(7) };
    else if (s.t === 'dm') t[s.i] = { x: r === 'dlp' ? 61 : 57, y: dms.length === 1 ? 34 : (s.s < 0 ? 27 : 41) };
    /* a mezzala takes the channel the inside forward leaves; beside a winger he plays in the half-space */
    else if (s.t === 'cm') t[s.i] = r === 'hold' ? { x: 64, y: y(26) } : r === 'b2b' ? { x: 74, y: y(25) } : on(s.s, 'if') && !on(s.s, 'over', 'att') ? { x: 78, y: y(9) } : { x: 79, y: y(14) };
    else if (s.t === 'am') t[s.i] = r === 'ten' ? { x: 76, y: s.s ? y(23) : 34 } : { x: 84, y: s.s ? y(27) : 30 };
    else if (s.t === 'w') t[s.i] = r === 'wing' ? { x: 86, y: y(4) } : { x: 85, y: y(19) };
    else if (s.t === 'st') t[s.i] = r === 'f9' ? { x: 76, y: s.s ? y(30) : 34 } : { x: r === 'run' ? 88 : 87, y: s.s ? y(two ? (r === 'run' ? 28 : 31) : 31) : r === 'run' ? 32 : 35 };
  }
  /* the team leans towards the side it attacks: players on that side push higher, everyone slides across, but nobody
     is pushed off the pitch, and nobody stands beyond the edge of their box while the ball is in midfield (offside
     against a deep block) */
  if (fs) t.forEach((p, i) => { if (!i) return; const near = (p.y - 34) * fs > 0; t[i] = { x: p.x + (near && p.x > 60 ? 3 : 0), y: p.y + fs * (near ? 3 : 7) }; });
  const out = drag(relax(t.map((p, i) => i ? { x: Math.min(p.x, 88), y: clamp(p.y, 3, 65) } : p).map(p => R(p.x, p.y))), T, 'attack');
  const rest = new Set(out.map((p, i) => i && p.x < 66 ? i : -1).filter(i => i > 0));
  const order = ['dlp', 'anchor', 'hold', 'mez', 'b2b', 'inv'], holder = sl.filter(s => s.i).map(s => s.i).sort((a, b) => order.indexOf(T.r[a]) + (order.indexOf(T.r[a]) < 0 ? 99 : 0) - order.indexOf(T.r[b]) - (order.indexOf(T.r[b]) < 0 ? 99 : 0))[0];
  return { t: out, rest, holder };
}

/* the eleven split into lines without the ball: [back, midfield, front], each listed left to right */
function lines(T, nFront, press) {
  const sl = S(T), back = sl.filter(s => ['fb', 'wb', 'cb', 'wcb'].includes(s.t)).map(s => s.i), used = new Set([0, ...back]);
  const pri = press ? { st: 0, w: 1, am: 2, cm: 3, dm: 4 } : { st: 0, am: 1, cm: 2, w: 3, dm: 4 };
  /* within a position, the more attacking role steps up: a shadow striker before a number 10, a box-to-box runner
     before a mezzala before a holding midfielder */
  const RK = { ss: 0, ten: 1, run: 0, tm: 0, f9: 1, if: 0, wing: 1, b2b: 0, mez: 1, hold: 2 }, rk = s => RK[T.r[s.i]] ?? 0;
  const rest = sl.filter(s => !used.has(s.i)).sort((a, b) => pri[a.t] - pri[b.t] || rk(a) - rk(b) || a.y - b.y).map(s => s.i);
  const byY = a => a.sort((i, j) => sl[i].y - sl[j].y);
  return [byY(back), byY(rest.slice(nFront)), byY(rest.slice(0, nFront))];
}
const twoUp = T => S(T).filter(s => s.t === 'st').length === 2;

/* the block: three lines at the chosen height, gap and width (their midfielder has the ball) */
export function blockShape(T) {
  const c = T.c.block, nFront = c.shape === 'two' ? 2 : 1, [b, m, f] = lines(T, nFront);
  const x0 = { deep: 17, mid: 27, high: 37 }[c.line], gap = { narrow: 9, balanced: 12, wide: 15 }[c.compact], W = { narrow: 36, balanced: 44, wide: 54 }[c.compact];
  const t = Array(11); t[0] = { x: c.line === 'high' ? 14 : 6, y: 34 };
  spread(b.length, b.length === 5 ? W + 8 : W).forEach((y, k) => { t[b[k]] = { x: x0, y }; });
  spread(m.length, m.length >= 4 ? W : W - 12).forEach((y, k) => { t[m[k]] = { x: x0 + gap, y }; });
  spread(f.length, 14).forEach((y, k) => { t[f[k]] = { x: x0 + 2 * gap + 3, y }; });
  return drag(t.map(p => R(p.x, p.y)), T, 'block');
}

/* the press: their keeper has the ball; three lines pushed up to the chosen height */
export function pressShape(T) {
  const c = T.c.press, nFront = twoUp(T) ? 2 : 3, [b, m, f] = lines(T, nFront, true);
  const off = { high: 0, mid: -14, low: -34 }[c.height];
  const t = Array(11); t[0] = { x: c.height === 'high' ? 26 : 14, y: 34 };
  spread(b.length, b.length === 5 ? 54 : 46).forEach((y, k) => { t[b[k]] = { x: 58 + off, y }; });
  /* with two up front, midfielders jump to make the press: in a 4-4-2 the wide midfielders go onto their full-backs (four
     pressers), in a 3-5-2 the more attacking of the two outside midfielders steps up beside the strikers (three) */
  const jump = nFront !== 2 ? [] : m.length >= 4 ? [m[0], m[m.length - 1]] : m.length === 3 ? [[m[0], m[2]].sort((a, z) => (['b2b', 'mez'].includes(T.r[z]) ? 1 : 0) - (['b2b', 'mez'].includes(T.r[a]) ? 1 : 0))[0]] : [];
  spread(m.length, m.length >= 4 ? 46 : 30).forEach((y, k) => { const j = jump.includes(m[k]); t[m[k]] = { x: 72 + off + (j ? 8 : 0), y: j && m.length === 3 ? 34 + (y - 34) * 1.4 : y }; });
  spread(f.length, f.length === 3 ? 36 : 16).forEach((y, k) => { t[f[k]] = { x: 86 + off, y }; });
  return drag(t.map(p => R(p.x, p.y)), T, 'press');
}

/* ---------- names in captions ---------- */
const nm = (T, i) => {
  const s = S(T)[i], r = roleOf(T, i), same = S(T).filter(x => x.t === s.t && T.r[x.i] === T.r[i]).length > 1;
  return (same && s.s ? (s.s < 0 ? 'left ' : 'right ') : '') + (r ? r.t.toLowerCase().replace('number 10', 'number 10').replace(/^false 9$/, 'false 9') : 'keeper');
};
const mvs = o => Object.entries(o).map(([i, p]) => `${i}:${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
/* a move that sends a player onto a team-mate's spot nudges the team-mate aside */
const clear = (t, o) => { const out = { ...o }; for (const [i, p] of Object.entries(o)) t.forEach((q, j) => { if (!j || out[j] || +i === j) return; const d = dist(p, q); if (d < 4.5) out[j] = R(q.x - 2, q.y + (q.y >= p.y ? 1 : -1) * (5 - d)); }); return out; };
/* the first player with one of these roles (or position types). "hold" is both a full-back and a midfield role: here it
   means the holding midfielder, never a full-back, so a pass "into midfield" is never played to a defender */
const find = (T, ...rs) => { for (const r of rs) { const s = S(T).find(x => x.i && (T.r[x.i] === r || x.t === r) && !(r === 'hold' && x.t === 'fb')); if (s) return s.i; } return null; };
const findSide = (T, side, ...rs) => { for (const r of rs) { const s = S(T).find(x => x.i && x.s === side && (T.r[x.i] === r)); if (s) return s.i; } return null; };
const WIDE = ['wing', 'over', 'att', 'ocb'], LATE = ['b2b', 'ss', 'mez', 'ten'], RUN = ['run', 'if', 'ss', 'b2b'], CREATE = ['ten', 'dlp', 'mez', 'f9', 'bpd'];

/* ---------- moves ---------- */
/* applied to every frame of your moves once the opponent has moved:
   - offside: off the ball, nobody waits beyond their second-last defender (keeper included) while the ball is behind
     him, so every pass is played to a player who was onside when it left the passer's foot. Runs in behind are timed
     to start level with the line. The last frame is after the final ball, so runners may be past the line there.
   - spacing: team-mates never stand within 3.5 m of each other (the player on the ball and the keeper stay put) */
function tidy(mine, def, b, last) {
  const hold = mine.map((p, i) => [i, dist(p, b)]).filter(([i, d]) => i && d < 2.5).sort((x, z) => x[1] - z[1])[0]?.[0] ?? -1;
  if (!last && def) {
    const line = def.map(p => p.x).sort((x, z) => z - x)[1], lim = Math.max(line - 0.6, b.x);
    mine.forEach((p, i) => { if (i && i !== hold && p.x > lim) mine[i] = { x: lim, y: p.y }; });
  }
  for (let it = 0; it < 8; it++) for (let i = 1; i < 11; i++) for (let j = i + 1; j < 11; j++) {
    const a = mine[i], z = mine[j], d = dist(a, z); if (d >= 3.5) continue;
    const ux = d > 0.01 ? (z.x - a.x) / d : 0, uy = d > 0.01 ? (z.y - a.y) / d : (z.y < 34 ? -1 : 1), m = 3.5 - d;
    const wi = i === hold ? 0 : j === hold ? 1 : 0.5, wj = 1 - wi;
    mine[i] = R(a.x - ux * m * wi, a.y - uy * m * wi); mine[j] = R(z.x + ux * m * wj, z.y + uy * m * wj);
  }
}

/* your build-up, from the goal kick to the pass that breaks their press */
export function buildSeq(T) {
  const c = T.c.build, { t, pre } = buildShape(T), base = t.map((p, i) => pre[i] || p), sl = S(T);
  const back = backOnBall(T), cb = back.find(s => s.t !== 'fb')?.i ?? back[0].i, steps = [];
  const moved = Object.fromEntries(Object.keys(pre).map(i => [i, t[i]]));
  const how = [find(T, 'half') && 'the half-back drops between the centre-backs', sl.some(s => s.t === 'fb' && T.r[s.i] === 'hold') && 'the holding full-back tucks in', find(T, 'inv') && 'the inverted full-back steps inside', (find(T, 'over') || find(T, 'att')) && 'the wide players push on'].filter(Boolean).join(', ');
  steps.push({ b: 0, beat: 'Goal kick', cap: `Goal kick. ${back.length} players and the keeper form the first line.` });
  steps.push({ b: cb, mv: mvs(moved), beat: how ? 'Into shape' : 'Keeper to centre-back', cap: `Keeper to the ${nm(T, cb)}${how ? ', while ' + how : ''}.` });
  const bpd = find(T, 'bpd');
  if (c.route !== 'long' && bpd) steps.push({ b: bpd, mv: mvs({ [bpd]: R(t[bpd].x + 13, t[bpd].y + (34 - t[bpd].y) * 0.3) }), beat: 'Carry', cap: `The ball-playing centre-back carries it into midfield and draws a presser.` });
  if (c.route === 'middle') {
    const recv = find(T, 'dlp', 'inv', 'anchor', 'hold', 'half', 'mez') ?? sl[5].i;
    const between = find(T, 'ten', 'mez', 'f9', 'b2b', 'ss') ?? sl[9].i, end = find(T, 'run', 'if', 'ss', 'wing', 'tm') ?? sl[9].i;
    steps.push({ b: recv, beat: `Into the ${nm(T, recv)}`, cap: `Into the ${nm(T, recv)} in midfield.` });
    steps.push({ b: between, mv: mvs({ [between]: R(t[between].x + 5, t[between].y + (34 - t[between].y) * 0.25) }), beat: 'Between the lines', cap: `The ${nm(T, between)} finds the space between their midfield and defence and receives facing forward.` });
    steps.push({ b: end, mv: mvs({ [end]: R(t[end].x + 14, t[end].y) }), beat: 'Through', cap: `He turns and finds the ${nm(T, end)} running beyond their midfield.` });
  } else if (c.route === 'wide') {
    const wL = sl.filter(s => s.s < 0 && WIDE.includes(T.r[s.i])).length, wR = sl.filter(s => s.s > 0 && WIDE.includes(T.r[s.i])).length, side = wR > wL ? 1 : -1;
    const fb = sl.find(s => s.s === side && (s.t === 'fb' || s.t === 'wb'))?.i ?? sl[1].i;
    const w = findSide(T, side, 'wing', 'if', 'mez', 'att') ?? sl[9].i, st = find(T, 'tm', 'run', 'f9', 'ten') ?? sl[9].i;
    steps.push({ b: fb, mv: mvs({ [fb]: R(Math.max(t[fb].x, 32), sideY(side, 4)) }), beat: 'Out wide', cap: `Out to the ${nm(T, fb)} on the touchline.` });
    steps.push({ b: w, mv: mvs({ [w]: R(t[w].x + 10, sideY(side, 6)) }), beat: 'Down the line', cap: `Down the line to the ${nm(T, w)}.` });
    steps.push({ b: st, mv: mvs({ [st]: R(t[st].x + 6, sideY(side, 26)) }), beat: 'Inside', cap: `Inside to the ${nm(T, st)}, who has come towards the ball.` });
  } else {
    const tm = find(T, 'tm'), run = find(T, 'run', 'if', 'ss'), sup = find(T, 'b2b', 'ss', 'ten', 'mez', 'hold') ?? sl[7].i, w = find(T, 'wing', 'if', 'att', 'over') ?? sl[1].i;
    if (tm) {
      steps.push({ b: tm, mv: mvs({ [tm]: R(t[tm].x + 3, 32) }), beat: 'Long ball', cap: `Long ball over the press to the target man, who heads it down.` });
      steps.push({ b: sup, mv: mvs({ [sup]: R(t[tm].x + 1, 39) }), beat: 'Second ball', cap: `The ${nm(T, sup)} has pushed up and wins the knock-down.` });
      steps.push({ b: w, mv: mvs({ [w]: R(t[w].x + 14, t[w].y < 34 ? 10 : 58) }), beat: 'Away', cap: `Out to the ${nm(T, w)} running into space.` });
    } else {
      const r = run ?? sl[9].i;
      steps.push({ b: [Math.min(t[r].x + 16, 90), 30], mv: mvs({ [r]: R(Math.min(t[r].x + 16, 90), 30) }), beat: 'Over the top', cap: `Long ball over the top for the ${nm(T, r)} to run onto.` });
      steps.push({ b: r, mv: mvs({ [sup]: R(t[sup].x + 14, 40) }), beat: 'Chase', cap: `He chases it while the ${nm(T, sup)} sprints up in support.` });
    }
  }
  return { side: 'att', opp: STOCK.D_HIGH, base: fmt(base), steps, mine: true, fix: tidy };
}

/* where runners attack the box when the ball is wide on one side (Y turns a y on that side): near post, far post,
   penalty spot, the cut-back zone, the edge of the box and the back post. Each role has its own order of preference,
   so a striker attacks the near post, a far-side winger the back post and a late midfielder the cut-back zone, and
   nobody arrives on a team-mate's spot */
const ZONE = Y => ({ near: [97, Y(29)], far: [96, Y(41)], spot: [93, 34], back: [90, Y(31)], edge: [85, Y(37)], post: [94, Y(48)] });
const ZPREF = { run: ['near', 'spot', 'far'], tm: ['spot', 'far', 'near'], if: ['near', 'far', 'spot'], ss: ['spot', 'back', 'near'], wing: ['far', 'post'], att: ['post', 'far'], over: ['post', 'far'], ocb: ['post', 'edge'], b2b: ['back', 'edge', 'spot'], mez: ['edge', 'back'], ten: ['edge', 'back', 'spot'], f9: ['back', 'edge', 'spot'] };
const ZORD = ['run', 'tm', 'if', 'ss', 'wing', 'att', 'over', 'ocb', 'b2b', 'mez', 'ten', 'f9'];
function boxRuns(T, ids, side, fixed = {}) {
  const Y = v => sideY(side, v), Z = ZONE(Y), used = new Set(Object.values(fixed)), out = {};
  /* an inside forward on the far side attacks the back post; a wide player on the ball side who has cut inside (the
     overlap) arrives at the penalty spot instead of crossing the whole box */
  const sl = S(T), pref = i => { const r = T.r[i], p = ZPREF[r] || ['edge']; return r === 'if' && sl[i].s === -side ? ['far', 'post', 'spot'] : WIDE.includes(r) && sl[i].s === side ? ['spot', 'back', 'edge'] : p; };
  ids.filter(i => !(i in fixed)).sort((a, b) => ZORD.indexOf(T.r[a]) - ZORD.indexOf(T.r[b])).forEach(i => {
    const z = pref(i).find(k => !used.has(k)) ?? Object.keys(Z).find(k => !used.has(k));
    if (z) { used.add(z); out[i] = R(...Z[z]); } else out[i] = R(84, Y(28));
  });
  for (const [i, z] of Object.entries(fixed)) out[i] = R(...Z[z]);
  return out;
}

/* your attack, from midfield in their half to the final ball: the side, the tempo and the final ball follow the
   instructions, and the players who arrive in the box follow the roles */
export function attackSeq(T) {
  const c = T.c.attack, { t, rest, holder } = attackShape(T), sl = S(T), steps = [];
  const fs = { left: -1, centre: 0, right: 1 }[c.focus];
  const wideOn = s => sl.filter(x => x.s === s && WIDE.includes(T.r[x.i])).map(x => x.i).sort((a, b) => t[b].x - t[a].x);
  const side = fs || (wideOn(1).length > wideOn(-1).length ? 1 : -1), Y = v => sideY(side, v);
  steps.push({ b: holder, beat: 'In their half', cap: `The ${nm(T, holder)} has the ball in their half.` });
  if (c.tempo === 'patient') {
    const far = sl.filter(s => s.i && rest.has(s.i) && s.i !== holder && (s.s === -side || !s.s)).sort((a, b) => Math.abs(t[b.i].y - 34) - Math.abs(t[a.i].y - 34))[0]?.i;
    if (far) steps.push({ b: far, beat: 'Patient', cap: `Patient: the ball goes across to the far side to drag their block over.` });
    steps.push({ b: holder, beat: 'Back to the middle', cap: `Back through the middle while the gaps open on the ${fs ? (side < 0 ? 'left' : 'right') : 'inside'}.` });
  }
  /* who attacks the box: the forwards and late runners up the pitch, and for a ball from wide, the wide players on the
     far side too */
  const wides = wideOn(side), wide = wides[0], second = wides[1];
  const arrive = sl.filter(s => s.i && !rest.has(s.i) && (['run', 'tm', 'if', 'ss', 'b2b', 'mez', 'ten'].includes(T.r[s.i]) || (c.final !== 'through' && s.s === -side && WIDE.includes(T.r[s.i])))).map(s => s.i);
  const creator = find(T, 'ten', 'mez', 'dlp', 'f9') ?? holder;
  if (c.final === 'through') {
    const runner = arrive.find(i => RUN.includes(T.r[i])) ?? arrive[0] ?? sl[9].i, passer = creator === runner ? holder : creator;
    if (!fs) steps.push({ b: passer, mv: mvs(clear(t, { [passer]: R(80, 34) })), beat: 'Between the lines', cap: `Into the ${nm(T, passer)} between their lines.` });
    else steps.push({ b: passer, mv: mvs(clear(t, { [passer]: R(78, Y(22)) })), beat: 'Into the half-space', cap: `Into the ${nm(T, passer)} in the gap on the ${side < 0 ? 'left' : 'right'}.` });
    const others = boxRuns(T, arrive.filter(i => i !== passer && i !== runner), side, {});
    steps.push({ b: runner, mv: mvs({ ...others, [runner]: R(97, Y(fs ? 25 : 32)) }), beat: 'Through ball', cap: `A through ball for the ${nm(T, runner)}, timed so he is level with their last defender when it is played${Object.keys(others).length ? `, with ${Object.keys(others).length} more arriving` : ''}.` });
  } else if (wide) {
    steps.push({ b: wide, mv: mvs({ [wide]: R(Math.max(t[wide].x, 86), Y(4)) }), beat: 'Out wide', cap: `Out to the ${nm(T, wide)} on the touchline.` });
    /* a full-back or wing-back behind a winger overlaps him: the winger cuts inside and the ball goes round the outside */
    let cr = wide;
    if (second != null && ['over', 'att'].includes(T.r[second])) {
      steps.push({ b: second, mv: mvs({ [second]: R(95, Y(4)), [wide]: R(88, Y(17)) }), beat: 'Overlap', cap: `The ${nm(T, second)} overlaps on the outside while the ${nm(T, wide)} cuts inside and draws their full-back.` });
      cr = second; arrive.push(wide);
    }
    const box = arrive.filter(i => i !== cr);
    if (c.final === 'cutback') {
      const late = box.find(i => LATE.includes(T.r[i])) ?? box[0] ?? sl[9].i;
      const runs = boxRuns(T, box, side, { [late]: 'back' });
      steps.push({ b: [100, Y(14)], mv: mvs({ ...runs, [cr]: R(100, Y(13)) }), beat: 'To the byline', cap: `The ${nm(T, cr)} gets to the byline while ${box.length} ${box.length === 1 ? 'player attacks' : 'players attack'} the box and ${box.length === 1 ? 'pins' : 'pin'} their defenders on the goal line.` });
      steps.push({ b: late, beat: 'Cut-back', cap: `Pulled back to the ${nm(T, late)}, arriving late between the penalty spot and the six-yard box.` });
    } else {
      const runs = boxRuns(T, box, side), tgt = box.find(i => T.r[i] === 'tm') ?? box.find(i => ['run', 'if', 'ss'].includes(T.r[i])) ?? box[0] ?? sl[9].i;
      steps.push({ b: tgt, mv: mvs({ ...runs, [cr]: R(Math.max(t[cr].x, 90), Y(5)) }), beat: 'Cross', cap: `Crossed into the box, where ${box.length} ${box.length === 1 ? 'player is' : 'players are'} arriving${box.length >= 3 ? ' at the near post, the far post and the penalty spot' : ''}${T.r[tgt] === 'tm' ? ', and the target man attacks it' : ''}.` });
    }
  } else {
    /* nobody holds the width on this side: an inside player has to carry it out there, which is slower */
    const out = arrive.find(i => ['if', 'mez', 'b2b'].includes(T.r[i])) ?? creator;
    const box = arrive.filter(i => i !== out);
    steps.push({ b: out, mv: mvs({ [out]: R(84, Y(10)) }), beat: 'No width', cap: `Nobody is wide on this side, so the ${nm(T, out)} drifts out to take the ball.` });
    if (c.final === 'cutback') {
      const late = box.find(i => LATE.includes(T.r[i])) ?? box[0] ?? sl[9].i;
      steps.push({ b: [99, Y(15)], mv: mvs({ ...boxRuns(T, box, side, { [late]: 'back' }), [out]: R(99, Y(15)) }), beat: 'To the byline', cap: `He works his way to the byline while ${box.length} ${box.length === 1 ? 'player attacks' : 'players attack'} the box.` });
      steps.push({ b: late, beat: 'Cut-back', cap: `Pulled back to the ${nm(T, late)} arriving in the cut-back zone.` });
    } else {
      const tgt = box.find(i => T.r[i] === 'tm') ?? box[0] ?? sl[9].i;
      steps.push({ b: tgt, mv: mvs(boxRuns(T, box, side)), beat: 'Early cross', cap: `An early cross from the half-space towards ${box.length} ${box.length === 1 ? 'runner' : 'runners'}.` });
    }
  }
  return { side: 'att', opp: STOCK.D_LOW, base: fmt(t), steps, rest: [...rest], mine: true, fix: tidy };
}

/* transitions: what happens in the seconds after you lose the ball at the end of an attack, and after you win it */
export function loseSeq(T) {
  const { t, rest } = attackShape(T), c = T.c.trans, near = [...Array(11).keys()].filter(i => i && !rest.has(i)).sort((a, b) => dist(t[a], { x: 92, y: 30 }) - dist(t[b], { x: 92, y: 30 })).slice(0, 3);
  const steps = [{ b: [92, 30], beat: 'Ball lost', cap: `You lose the ball on the edge of their box, with ${rest.size} players behind it.` }];
  if (c.lose === 'counterpress') {
    steps.push({ b: [88, 30], mv: mvs(Object.fromEntries(near.map((i, k) => [i, R(88 + [1.5, -2, -1][k], 30 + [0, -2.5, 3][k])]))), beat: 'Counter-press', cap: `The ${near.length} nearest players hunt the ball at once and cut off the short passes.` });
    steps.push({ b: near[0], beat: 'Won back', cap: 'Won back before they can turn and play forward. When it fails, those players are out of the game.' });
  } else {
    const blk = blockShape(T);
    steps.push({ b: [86, 32], mv: mvs(Object.fromEntries([...Array(11).keys()].filter(i => i).map(i => [i, R(Math.min(t[i].x, blk[i].x + 22), blk[i].y)]))), beat: 'Regroup', cap: 'Everyone sprints back behind the ball.' });
    steps.push({ b: [70, 34], mv: mvs(Object.fromEntries([...Array(11).keys()].filter(i => i).map(i => [i, R(blk[i].x + 10, blk[i].y)]))), beat: 'In shape', cap: 'Back in the block before they reach halfway.' });
  }
  return { side: 'att', opp: STOCK.D_LOW, base: fmt(t), steps, mine: true, fix: tidy };
}
export function winSeq(T) {
  const c = T.c.trans, t = blockShape(T), steps = [], sl = S(T);
  const won = find(T, 'anchor', 'hold', 'b2b', 'dlp', 'mez') ?? sl[6].i, front = lines(T, T.c.block.shape === 'two' ? 2 : 1)[2];
  const st = front.find(i => ['run', 'if', 'ss'].includes(T.r[i])) ?? front[0], w = find(T, 'if', 'wing', 'att', 'over') ?? sl[1].i;
  steps.push({ b: won, beat: 'Ball won', cap: `The ${nm(T, won)} wins the ball in midfield.` });
  if (c.win === 'counter') {
    steps.push({ b: st, mv: mvs({ [st]: R(t[st].x + 14, 30), [w]: R(t[w].x + 22, t[w].y < 34 ? 14 : 54) }), beat: 'Forward at once', cap: `Straight forward to the ${nm(T, st)} while the ${nm(T, w)} sprints past.` });
    steps.push({ b: w, mv: mvs({ [w]: R(t[w].x + 34, t[w].y < 34 ? 18 : 50) }), beat: 'Counter', cap: `Into the ${nm(T, w)} running in behind.` });
  } else {
    const cb = sl.find(s => s.t === 'cb' || s.t === 'wcb').i, fb = sl.find(s => s.t === 'fb' || s.t === 'wb').i;
    steps.push({ b: cb, beat: 'Secure it', cap: `Back to the ${nm(T, cb)} to keep the ball.` });
    steps.push({ b: fb, mv: mvs({ [fb]: R(t[fb].x + 10, sideY(sl[fb].s, 6)) }), beat: 'Settle', cap: 'The team spreads out and attacks again from a settled shape.' });
  }
  return { side: 'att', opp: STOCK.D_MID, base: fmt(t), steps, mine: true, fix: tidy };
}

/* ---------- defending behaviour, against the stock opponent here and against every manager in a match ----------
   The opponent is the attacking team (attacking to the right); your shape is turned round to face it. */
const STOCK = {};
export const setStock = os => { Object.assign(STOCK, os); };
export const setFams = f => { FAMS = f; for (const k in SL) delete SL[k]; };

function marks(base, att) {
  const used = new Set();
  return base.map((p, i) => { if (!i) return -1; let bi = -1, bd = 1e9; att.forEach((q, j) => { if (!j || used.has(j)) return; const d = dist(p, q); if (d < bd) { bd = d; bi = j; } }); used.add(bi); return bi; });
}
/* your press: screen the passing lanes until the trigger, then the nearest player jumps from the side you chose, a
   team-mate steps onto the pass you are forcing them into, another shadows the other pass, and the rest squeeze up */
export function myPress(T) {
  const c = T.c.press, base = flip(pressShape(T)), ref = { x: 6, y: 34 };
  const zone = { high: 0, mid: 12, low: 999 }[c.height];
  let M = null, prev = null, on = false;
  /* however high you press, the back line drops once the ball has got past the press and comes towards your goal */
  const bi = lines(T, twoUp(T) ? 2 : 3, true)[0], safe = (d, b) => { const cur = 105 - avg(bi.map(i => d[i].x)), w = lineDepth(99, b, 0.5); return w >= cur ? d : d.map((p, i) => bi.includes(i) ? R(p.x + (cur - w), p.y) : p); };
  return (att, b) => {
    let d = shiftAll(base, ref, b, { x: 0.3, y: 0.4 }, true);
    if (c.height === 'low') { prev = { ...b }; return holdLine(safe(settle(d, b, 105, MID_STYLE), b), b, 105); }
    if (c.how === 'man') { if (!M) M = marks(d, att); d = d.map((p, i) => i && M[i] >= 0 && b.x >= zone ? { x: att[M[i]].x + 2.2, y: att[M[i]].y + (34 - att[M[i]].y) * 0.06 } : p); }
    const inZone = b.x >= zone, toFb = Math.abs(b.y - 34) > 19, back = prev && b.x < prev.x - 3;
    if (inZone && (c.trigger === 'always' || (c.trigger === 'fb' && toFb) || (c.trigger === 'back' && back))) on = true;
    if (!inZone) on = false;
    prev = { ...b };
    const order = d.map((p, i) => [i, dist(p, b)]).filter(([i]) => i).sort((a, z) => a[1] - z[1]).map(([i]) => i);
    const holder = att.map((q, j) => [j, dist(q, b)]).sort((x, z) => x[1] - z[1])[0][0];
    if (on) {
      const out = b.y < 34 ? -1 : 1, from = c.how === 'outside' ? -out : out;
      const [a1, a2, a3] = order; d[a1] = R(b.x + 1.8, b.y + from * 2.4);
      if (c.how !== 'man') {
        /* the pass they are shown: inside (more central) or down the line (wider, further forward) */
        const opts = att.map((q, j) => j).filter(j => j && j !== holder && dist(att[j], b) < 32);
        const into = opts.filter(j => c.how === 'inside' ? Math.abs(att[j].y - 34) < Math.abs(b.y - 34) - 4 : Math.abs(att[j].y - 34) >= Math.abs(b.y - 34) - 4 && att[j].x > b.x - 2).sort((x, z) => dist(att[x], b) - dist(att[z], b))[0];
        const other = opts.filter(j => j !== into).sort((x, z) => dist(att[x], b) - dist(att[z], b))[0];
        if (into != null && a2) { const q = att[into]; d[a2] = R(q.x + 1.8, q.y + (b.y - q.y) * 0.12); }
        if (other != null && a3) { const q = att[other]; d[a3] = R(b.x + (q.x - b.x) * 0.45 + 1, b.y + (q.y - b.y) * 0.45); }
      }
      d = d.map((p, i) => i && i !== a1 && i !== a2 && i !== a3 ? R(p.x - 5, p.y + (b.y - p.y) * 0.2) : p);
    } else if (inZone) {
      /* waiting for the trigger: the nearest forward stands in the passing lane to the middle */
      const a1 = order[0], p = d[a1], L = dist(p, b);
      if (L > 7) d[a1] = R(b.x + 6, b.y + (34 - b.y) * 0.25);
    }
    return holdLine(safe(d, b), b, 105);
  };
}
/* the height of a back line defending the goal at x = 105: never further from goal than its set height, and closer as
   the ball comes nearer, so the ball never gets in behind it unopposed. A dropping line gives ground whenever the
   passer has time; a line that steps up holds a few metres higher and squeezes on a back or square pass. The rest of
   the team keeps its distance in front of the line, so the block moves as one. */
function lineDepth(set, b, slope) { return Math.min(set, 5.5 + slope * Math.max(0, 105 - b.x - (Math.abs(b.y - 34) > 20 ? 4 : 0))); }
function moveLine(d, backIdx, want) {
  const cur = avg(backIdx.map(i => d[i].x)), dx = want - cur, inBack = new Set(backIdx);
  return d.map((p, i) => !i ? p : inBack.has(i) ? R(p.x + dx, p.y) : R(Math.min(p.x + dx * 0.75, want - 5), p.y));
}
/* your block: slide and squeeze around the ball, follow men if man-marking, close the ball near your box, and the
   back line either drops off or steps up together */
export function myBlock(T) {
  const c = T.c.block, base = flip(blockShape(T)), ref = { x: 41, y: 34 };
  const s0 = settleStyle(avg(blockShape(T).slice(1).map(p => p.x)), false);
  const sty = { ...s0, lat: s0.lat + { narrow: 0.12, balanced: 0, wide: -0.08 }[c.compact] };
  const backIdx = lines(T, 1)[0], set = { deep: 17, mid: 27, high: 37 }[c.line];
  let M = null, prev = null, depth = null;
  return (att, b) => {
    let d = shiftAll(base, ref, b, { x: 0.4, y: 0.5 }, true);
    if (c.mark === 'man') { if (!M) M = marks(d, att); d = d.map((p, i) => i && M[i] >= 0 ? { x: att[M[i]].x + 2.5, y: att[M[i]].y + (34 - att[M[i]].y) * 0.08 } : p); }
    else d = settle(d, b, 105, sty);
    const fwd = prev && b.x > prev.x + 2, bwd = prev && (b.x < prev.x - 2 || Math.abs(b.y - prev.y) > 18 && b.x <= prev.x + 2);
    let want = c.behave === 'drop' ? lineDepth(set, b, 0.45) + (fwd ? 3 : 0) : lineDepth(set, b, 0.55) + (bwd ? -4 : 0);
    if (c.behave === 'stepup' && depth != null && !bwd) want = Math.max(want, Math.min(depth, lineDepth(set, b, 0.45)));
    want = clamp(want, 6.4, set + 3); depth = want; prev = { ...b };
    /* man-markers stay with their men, but the back line is never further up than the zone line */
    if (c.mark === 'man') d = d.map((p, i) => backIdx.includes(i) ? R(Math.max(p.x, 105 - want - 4), p.y) : p);
    else d = moveLine(d, backIdx, 105 - want);
    d = holdLine(d, b, 105);
    const order = d.map((p, i) => [i, dist(p, b)]).filter(([i]) => i).sort((a, z) => a[1] - z[1]);
    if (order[0][1] < 13) { const p = d[order[0][0]], L = dist(p, b); if (L > 2) d[order[0][0]] = R(b.x + (p.x - b.x) * 2 / L, b.y + (p.y - b.y) * 2 / L); }
    return d;
  };
}
/* a stock opponent: builds from its keeper, or attacks from midfield, to show your press and block at work */
export function stockBuild() {
  return { side: 'att', base: fmt(flip(P(STOCK.A_BUILD))), opp: STOCK.D_HIGH, steps: [
    { b: 0, beat: 'Their goal kick', cap: 'Their keeper has the ball.' },
    { b: 1, beat: 'To a centre-back', cap: 'Short to a centre-back.' },
    { b: 3, beat: 'Out to the full-back', cap: 'Out to their full-back.' },
    { b: 1, beat: 'Back pass', cap: 'Back to the centre-back.' },
    { b: 5, beat: 'Into midfield', cap: 'Into their holding midfielder.' },
    { b: 6, beat: 'Forward', cap: 'Forward to a midfielder.' }] };
}
export function stockAttack() {
  return { side: 'att', base: fmt(flip(P(STOCK.A_MID))), opp: STOCK.D_MID, steps: [
    { b: 5, beat: 'Their midfielder has it', cap: 'Their midfielder has the ball near halfway.' },
    { b: 6, beat: 'Into midfield', cap: 'A pass into a midfielder.' },
    { b: 5, beat: 'Back', cap: 'Back to the holding midfielder.' },
    { b: 3, mv: '3:80,6', beat: 'Out wide', cap: 'Out to their full-back on the touchline.' },
    { b: 9, mv: '9:93,30 8:90,42', beat: 'Into the box', cap: 'Crossed towards their forwards in the box.' }] };
}
/* the press and the block help text for each step of the stock moves */
export function pressNote(T, s, i, list) {
  const c = T.c.press; if (c.height === 'low') return 'You do not press: your team waits in its block.';
  const near = Math.min(...s.team.slice(1).map(p => dist(p, s.ball)));
  return near < 4 ? `Your nearest player is ${near.toFixed(0)} m from the ball: you are pressing.` : `Your nearest player is ${near.toFixed(0)} m from the ball: waiting for the trigger.`;
}

/* a state as seen from the other side: everything turned round and the two teams swapped, so your team is always
   the one in your colours, attacking to the right */
export function turn(s) {
  const f = p => ({ x: 105 - p.x, y: 68 - p.y }), ff = a => a && { ...a, a: f(a.a), z: f(a.z), c: a.c ? f(a.c) : null };
  const kind = k => ({ run: 'orun', orun: 'run', press: 'press', pass: 'pass' })[k] || k;
  return { ...s, team: s.opp.map(f), opp: s.team.map(f), ball: f(s.ball), side: s.side === 'att' ? 'def' : 'att', arrows: s.arrows.map(a => ({ ...ff(a), kind: kind(a.kind) })), vac: [], spot: [], rest: [], zones: [], float: [], movers: s.omovers || new Set(), omovers: s.movers || new Set() };
}

/* ---------- a manager as an opponent on the board ---------- */
export function theirPress(m, press01) {
  const base = flip(P(m.ph.press.p)), man = !!m.ph.block.man, ref = { x: 10, y: 34 }, reach = 8 + 8 * press01;
  let M = null;
  return (att, b) => {
    let d = shiftAll(base, ref, b, { x: 0.3, y: 0.4 }, true);
    if (man) { if (!M) M = marks(d, att); d = d.map((p, i) => i && M[i] >= 0 ? { x: att[M[i]].x + 2.2, y: att[M[i]].y + (34 - att[M[i]].y) * 0.06 } : p); }
    const order = d.map((p, i) => [i, dist(p, b)]).filter(([i]) => i).sort((a, z) => a[1] - z[1]);
    if (order[0][1] < reach) d[order[0][0]] = R(b.x + 1.4, b.y + (b.y < 34 ? -1 : 1));
    return holdLine(d, b, 105);
  };
}
export function theirBlock(m, sty, press01) {
  const base = flip(P(m.ph.block.p)), man = !!m.ph.block.man, ref = { x: 47, y: 34 }, reach = 10 + 6 * press01;
  let M = null;
  return (att, b) => {
    let d = shiftAll(base, ref, b, man ? { x: 0.5, y: 0.35 } : { x: 0.4, y: 0.5 }, true);
    if (man) { if (!M) M = marks(d, att); d = d.map((p, i) => i && M[i] >= 0 ? { x: att[M[i]].x + 2.5, y: att[M[i]].y + (34 - att[M[i]].y) * 0.08 } : p); }
    d = holdLine(settle(d, b, 105, sty), b, 105);
    const order = d.map((p, i) => [i, dist(p, b)]).filter(([i]) => i).sort((a, z) => a[1] - z[1]);
    if (order[0][1] < reach) { const p = d[order[0][0]], L = dist(p, b); if (L > 2) d[order[0][0]] = R(b.x + (p.x - b.x) * 2 / L, b.y + (p.y - b.y) * 2 / L); }
    return d;
  };
}

/* ---------- reading a manager into the same roles and instructions ----------
   From his drawn shapes (positions by teamsheet label), his moves and the words that describe them. */
const TXT = m => [m.ph.build.t, m.ph.attack.t, m.ph.press.t, m.ph.block.t, m.trans, ...m.roles.flat(), m.idea || ''].join(' ').toLowerCase();
const fronts = (p, sign = 1) => { const xs = p.slice(1).map(q => q.x * sign), mx = Math.max(...xs); return xs.filter(x => x > mx - 7).length; };
const backs = p => { const xs = p.slice(1).map(q => q.x), mn = Math.min(...xs); return xs.filter(x => x < mn + 4).length; };
function seqBalls(seq) { try { return simulate(seq).map(s => s.ball); } catch (_) { return []; } }
const MT = {};
export function managerTactics(m, SEQ) {
  if (MT[m.id]) return MT[m.id];
  const sl = slots(m.fam), tx = TXT(m), bu = P(m.ph.build.p), at = P(m.ph.attack.p), pr = P(m.ph.press.p), bl = P(m.ph.block.p);
  const cbs = sl.filter(s => s.t === 'cb' || s.t === 'wcb'), cbx = avg(cbs.map(s => bu[s.i].x));
  const v = k => { const s = SEQ[m.id][k]; return (s.variants || [s])[0]; };
  const bb = seqBalls(v('build')), ab = seqBalls(v('attack'));
  const r = sl.map(s => {
    const a = at[s.i], b = bu[s.i], wide = a.y < 14 || a.y > 54;
    switch (s.t) {
      case 'gk': return null;
      case 'fb': return /invert|tuck|third c/.test(tx) && !wide && a.x < 74 ? 'inv' : a.x >= 70 && wide ? 'over' : !wide && a.x < 74 ? 'inv' : 'hold';
      case 'wb': return a.x >= 76 ? 'att' : 'sup';
      case 'cb': return b.x > cbx + 6 || a.x > 56 || /into midfield|line-breaking|ball-carrying|front-foot/.test(tx) && b.x > cbx + 3 ? 'bpd' : 'stay';
      case 'wcb': { const w = sl.filter(x => x.t === 'wcb').sort((p, q) => at[q.i].x - at[p.i].x)[0]; return s === w && (a.x >= 60 || /overlapping centre-back|attacking centre-backs/.test(tx)) ? 'ocb' : 'stay'; }
      case 'dm': { const between = b.x < cbx + 4; if (between && cbs.length === 2) return 'half'; return /playmaker|regista|deep 6|dropping|tempo 6|controller|the 6/.test(tx) ? 'dlp' : 'anchor'; }
      case 'cm': return a.x >= 84 ? 'b2b' : a.x >= 74 && (a.y < 24 || a.y > 44) ? 'mez' : a.x < 68 ? 'hold' : 'b2b';
      case 'am': return a.x >= 88 ? 'ss' : 'ten';
      case 'w': return a.y > 13 && a.y < 55 ? 'if' : 'wing';
      case 'st': { const n = sl.filter(x => x.t === 'st').length; if (n === 1 && (a.x < 85 || /false 9/.test(tx))) return 'f9'; return /target|aerial|header|focal|line leader/.test(tx) && s === sl.filter(x => x.t === 'st')[0] ? 'tm' : 'run'; }
    }
    return null;
  });
  if (r.filter(x => x === 'half').length > 1) { let seen = false; r.forEach((x, i) => { if (x === 'half') { if (seen) r[i] = 'anchor'; seen = true; } }); }
  /* instructions */
  const prX = avg(pr.slice(1).map(p => p.x)), lineX = backLine(bl);
  const span = a => Math.max(...a) - Math.min(...a), area = span(bl.slice(1).map(p => p.x)) * span(bl.slice(1).map(p => p.y));
  const longBall = bb.some((b, i) => i && bb[i - 1].x < 25 && b.x > 55) || /long ball|direct|over the press|knock/.test(m.ph.build.t.toLowerCase());
  const wideBuild = !longBall && bb.slice(0, 5).some(b => Math.abs(b.y - 34) > 25);
  const fin = (() => { for (let i = ab.length - 1; i > 0; i--) { const z = ab[i], a = ab[i - 1]; if (z.x > 88 && z.x < 102 && z.y > 13 && z.y < 55 && dist(a, z) > 6) return a.x > 95 && z.x < a.x - 2 && Math.abs(a.y - 34) > 8 ? 'cutback' : (a.y < 15 || a.y > 53) ? 'cross' : 'through'; } return 'through'; })();
  const beats = (v('attack').steps || []).map(x => (x.beat || '') + ' ' + (x.cap || '')).join(' ').toLowerCase(), fin2 = /cut-?back|byline|pull(s|ed)? (it |the ball )?back|low ball across/.test(m.ph.attack.t.toLowerCase() + ' ' + beats) ? 'cutback' : fin;
  const third = ab.filter(b => b.x > 66), fy = third.length ? avg(third.map(b => b.y)) : 34;
  const pt = m.ph.press.t.toLowerCase(), bt = m.ph.block.t.toLowerCase();   // the words for the block decide its height when they name it
  const c = {
    build: { height: cbx < 13 || /bait/.test(tx) ? 'bait' : cbx > 21 ? 'high' : 'normal', route: longBall ? 'long' : wideBuild ? 'wide' : 'middle' },
    attack: { focus: Math.abs(fy - 34) < 7 ? 'centre' : fy < 34 ? 'left' : 'right', final: fin2, tempo: /patient|circulat|control|possession|switch/.test(tx) && !/fast and vertical|vertical counters/.test(tx) ? 'patient' : ab.length >= 6 ? 'patient' : 'quick' },
    press: { height: /no high press|little high pressing|retreat|let opponents come|does not press/.test(pt) ? 'low' : /mid-height|mid-block|mid block|waits? (in a [^.]*|around halfway)|in midfield rather|not a constant high press/.test(pt) ? 'mid' : /very high|high press|high pressure|first pass|press(es)? the back line|all over the pitch|win it back high|the hunt/.test(pt) ? 'high' : prX > 66 ? 'high' : prX > 52 ? 'mid' : 'low', trigger: /back pass|backwards|bad touch|heavy touch/.test(pt) ? 'back' : /full-back|touchline|wide|cues/.test(pt) ? 'fb' : 'always', how: m.ph.press.man || /man-to-man|man-oriented|every player picks|man to man/.test(pt) ? 'man' : /(show|curv|push|force)[^.]{0,40}(wide|touchline|outside)/.test(pt) ? 'outside' : 'inside' },
    block: { shape: fronts(bl) >= 2 ? 'two' : 'one', line: /mid-to-low|low block|deep block|(deep|low),? \d|deep,? narrow|narrow, deep/.test(bt) ? 'deep' : /mid-?\s?block|mid-high|medium height/.test(bt) ? 'mid' : /high line|high block|high and compact|still high|stays (very )?high|holds high|a high \d/.test(bt) ? 'high' : lineX < 21 ? 'deep' : lineX < 31 ? 'mid' : 'high', behave: /offside|step(s|ping)? up|squeez|push(es)? (right )?up/.test(tx) ? 'stepup' : 'drop', compact: area < 900 ? 'narrow' : area < 1350 ? 'balanced' : 'wide', mark: m.ph.block.man ? 'man' : 'zonal' },
    trans: { lose: /counter-press|counterpress|gegenpress|hunt|win it back|win it high|high intensity|press at once|press on the ball|immediate|lose it, win/.test((m.trans || '').toLowerCase()) ? 'counterpress' : 'regroup', win: /counter|fast|vertical|quick|direct|speed|break/.test((m.trans || '').toLowerCase()) ? 'counter' : 'keep' }
  };
  /* the greats are coherent: crosses and cut-backs go down the side that has the width, and a team with nobody wide
     plays through balls */
  const wid = side => sl.filter(x => x.i && x.s === side && ['wing', 'over', 'att', 'ocb'].includes(r[x.i])).length;
  if (!wid(-1) && !wid(1)) { c.attack.final = 'through'; c.attack.focus = 'centre'; }
  else if (c.attack.final !== 'through' && (c.attack.focus === 'centre' || !wid(c.attack.focus === 'left' ? -1 : 1))) c.attack.focus = wid(-1) > wid(1) ? 'left' : wid(1) > wid(-1) ? 'right' : fy < 34 ? 'left' : 'right';
  /* where the reading above disagrees with the manager's own page, the page wins: each "eng" entry in data/site.json
     was checked by hand against his phase texts and articles */
  for (const k in m.eng?.c || {}) { const [ph, id] = k.split('.'); c[ph][id] = m.eng.c[k]; }
  for (const i in m.eng?.r || {}) r[+i] = m.eng.r[i];
  return (MT[m.id] = { fam: m.fam, c, r, shapes: { press: pr, block: bl } });
}

/* ---------- the match ----------
   Each side is reduced to a profile: how many players build from the back, how many arrive in the box, how many
   stay behind the ball, who gives width, pace and a target, and its press and block. Six duels are then played:
   each side's build-up against the other's press, each side's settled attack against the other's block, and each
   side's counter after the other's attack breaks down. Every rule is a counter: no choice is right against everyone.
   Each duel gives chances (in expected goals) to one side or the other, and the reasons behind them. */
const W = {
  over: { width: 1, pace: 0.5, arrive: 0.25 }, inv: { mid: 1, rest: 1, rot: 1 }, hold: { back: 1, rest: 1 },
  att: { width: 1, pace: 0.5, arrive: 0.25 }, sup: { width: 0.5, rest: 0.5, mid: 0.5 },
  stay: { back: 1, rest: 1 }, bpd: { back: 1, mid: 0.5, rest: 0.5, rot: 0.5, create: 0.5 }, ocb: { back: 1, width: 0.5 },
  anchor: { mid: 1, rest: 1, screen: 1 }, dlp: { mid: 1, rest: 0.6, create: 1, rot: 0.5 }, half: { back: 1, rest: 1 },
  chold: { mid: 1, rest: 1, screen: 0.5 }, b2b: { mid: 1, arrive: 1, late: 1, pace: 0.5 }, mez: { mid: 0.5, arrive: 0.5, late: 0.5, rot: 1, create: 0.5 },
  ten: { mid: 0.5, create: 1, rot: 1, arrive: 0.5, late: 0.5 }, ss: { arrive: 1, late: 1, pace: 1 },
  wing: { width: 1, pace: 1, arrive: 0.25 }, if: { arrive: 1, pace: 1, rot: 0.5, out: 1 },
  run: { arrive: 1, pace: 1, out: 1 }, tm: { arrive: 1, aerial: 1, out: 1 }, f9: { mid: 0.5, rot: 1, create: 0.5, arrive: 0.25 }
};
function profile(sl, r, c, shapes) {
  const P0 = { back: 0, mid: 0, rest: 0, rot: 0, create: 0, arrive: 0, late: 0, pace: 0, aerial: 0, width: 0, out: 0, screen: 0, wL: 0, wR: 0, wC: 0 };
  sl.forEach(s => { if (!s.i) return; const w = W[s.t === 'cm' && r[s.i] === 'hold' ? 'chold' : r[s.i]] || {}; for (const k in w) P0[k] += w[k]; if (w.width) { if (s.s < 0) P0.wL += w.width; else if (s.s > 0) P0.wR += w.width; } });
  P0.back += c.build.height === 'high' ? 0.5 : 1;   // the keeper as a passer
  P0.pressFront = fronts(shapes.press); P0.blockBack = sl.filter(s => ['fb', 'wb', 'cb', 'wcb'].includes(s.t)).length; P0.blockFront = fronts(shapes.block);
  /* counter outlets: the forwards left up when defending, faster if they are runners */
  P0.outlets = P0.blockFront + 0.5 * sl.filter(s => s.i && ['run', 'if', 'ss'].includes(r[s.i])).length;
  /* the flank where the wide forward or wing-back does not track back (side +1 is their right, your left) */
  P0.weak = side => { const s = sl.find(x => x.i && x.s === side && ['w', 'wb'].includes(x.t) && ['if', 'att'].includes(r[x.i])); return s ? (s.t === 'w' ? 'inside forward' : 'wing-back') : null; };
  P0.c = c; P0.r = r; P0.wFocus = c.attack.focus === 'left' ? P0.wL : c.attack.focus === 'right' ? P0.wR : Math.max(P0.wL, P0.wR) * 0.75;
  P0.runners = sl.filter(s => s.i && ['run', 'if', 'ss'].includes(r[s.i])).length;
  P0.flaws = flawsOf(P0);
  return P0;
}
export function myProfile(T) { return profile(S(T), T.r, T.c, { press: pressShape(T), block: blockShape(T) }); }
/* a manager's flaws are kept for checking how he is read, but not charged: his team is real and rehearsed, so a
   contradiction in his reading is a fault of the reading, not of his football */
export function theirProfile(m, SEQ) { const mt = managerTactics(m, SEQ), p = profile(slots(m.fam), mt.r, mt.c, mt.shapes); p.readFlaws = p.flaws; p.flaws = []; return p; }

/* ---------- the staff room: choices inside one tactic that contradict each other ----------
   Each conflict names the phase to fix it in and the Tactics explained page behind it. In a match it costs the part of
   the game it belongs to: `cut` is the share of your own chances there that never happen, `give` the chances (xG) it
   hands the opponent. These are charged on top of the duels, whoever the opponent is, because they are mistakes
   against football, not against one manager. */
const CONCEPT = { 'build-up-shapes': 'Build-up shapes', 'half-spaces': 'Half-spaces', 'overload-to-isolate': 'Overload to isolate', 'high-line': 'High line and offside trap', 'man-oriented-pressing': 'Man-oriented pressing', 'rest-defence': 'Rest defence', 'counter-pressing': 'Counter-pressing', 'low-block': 'Low and mid blocks', 'third-man': 'The third man' };
function flawsOf(A) {
  const c = A.c, out = [], add = (id, ph, part, cut, give, t, x, cid, level = 'conflict') => out.push({ id, ph, part, cut, give, t, x, c: cid, cn: CONCEPT[cid], level });
  const side = c.attack.focus === 'left' ? 'left' : 'right';
  if (c.build.route === 'long' && !A.aerial) {
    if (!A.runners) add('long-nobody', 'build', 'build', 0.8, 0.16, 'Long to the forwards, but nobody up front to aim at.', 'You have no target man to win the header and no runner to chase it, so every long ball is their ball. Pick a target man or an advanced forward, or build through midfield.', 'build-up-shapes');
    else add('long-no-target', 'build', 'build', 0, 0, 'Long to the forwards with runners but no target man.', 'Your runners can chase a ball over a high line, but nobody wins the header, so against a team that defends deep the long ball just comes back. Fine against a high press; think twice against a deep block.', 'build-up-shapes', 'note');
  }
  if (c.build.route === 'long' && c.build.height === 'bait') add('bait-long', 'build', 'build', 0.35, 0.06, 'You invite the press, then kick it long.', 'Starting deep only pays if you then pass through the press into the space behind it. Going long throws that space away and leaves the second ball near your own box. Start on the edge of the box, or build through midfield.', 'build-up-shapes');
  if (c.attack.final === 'cross' && c.attack.focus === 'centre') add('cross-centre', 'attack', 'attack', 0.7, 0, 'Crosses, but you attack through the middle.', 'A cross comes from wide, so a team that combines through the centre has nobody out there to deliver it. Attack down one side, or pick a through ball.', 'overload-to-isolate');
  if (c.attack.final === 'cutback' && c.attack.focus === 'centre') add('cutback-centre', 'attack', 'attack', 0.6, 0, 'Cut-backs, but you attack through the middle.', 'The cut-back is pulled back from the byline, and you only reach the byline down a flank. Attack down one side, or pick a through ball.', 'half-spaces');
  if (c.attack.final !== 'through' && c.attack.focus !== 'centre' && A.wFocus < 1) add('no-width', 'attack', 'attack', 0.45, 0, `${c.attack.final === 'cross' ? 'Crosses' : 'Cut-backs'} down the ${side}, but nobody wide on the ${side}.`, `Nobody on the ${side} holds the touchline, so the ball never reaches the byline or a crossing position. Make the ${side} winger a winger, the full-back an overlapping full-back or the wing-back an attacking wing-back, or attack the other side.`, 'overload-to-isolate');
  if (c.attack.final === 'cross' && !A.aerial && A.arrive < 3) add('cross-empty-box', 'attack', 'attack', 0.35, 0, 'Crosses, but almost nobody in the box.', `Only about ${NUM[Math.round(A.arrive)]} of your players get into the box and none of them is a target man, so the crosses land on their centre-backs. Add a target man or runners from midfield, or pick the cut-back.`, 'half-spaces');
  if (c.attack.final === 'through' && !A.runners && A.late < 1) add('through-no-runner', 'attack', 'attack', 0.7, 0, 'Through balls, but nobody runs in behind.', 'A through ball needs a runner. You have no advanced forward, inside forward or shadow striker, and nobody arriving late from midfield. Give one of your forwards a running role, or pick another final ball.', 'third-man');
  if (c.block.mark === 'man' && c.block.compact !== 'balanced') add('man-compact', 'block', 'attack', 0, 0.15, `Man-to-man marking, but told to ${c.block.compact === 'wide' ? 'cover the width' : 'stay narrow'}.`, `A man-marker goes wherever his man goes, so the shape of your block is set by their players, not by you. The two instructions pull each player two ways, and the gaps appear between them. Choose zonal marking to set the shape, or balanced to let the markers follow.`, 'man-oriented-pressing');
  if (c.block.mark === 'man' && c.block.behave === 'stepup') add('man-stepup', 'block', 'attack', 0, 0.15, 'Man-to-man marking, but a line that steps up for offside.', 'An offside trap needs the back line to move as one; man-markers are following different men at different depths, so somebody always plays the runner on. Drop off, or mark zonally.', 'high-line');
  if (c.press.height === 'low' && c.block.line === 'high') add('high-line-no-press', 'block', 'attack', 0, 0.18, 'A high line, but nobody presses the ball.', 'A high line survives only when the passer is under pressure; left alone, he picks out the run in behind every time. Press outside their box, or drop the line.', 'high-line');
  if (c.trans.win === 'counter' && A.outlets < 1.5 + 1e-9 && !A.runners) add('counter-nobody', 'trans', 'trans', 0.7, 0, 'Counter at once, but nobody left up to counter.', 'Without the ball you keep one forward up and none of your forwards runs in behind, so the quick ball forward has nobody to find. Keep two up front, give a forward a running role, or keep the ball and settle.', 'counter-pressing');
  if (c.trans.lose === 'counterpress' && A.rest < 3) add('thin-rest', 'trans', 'trans', 0, 0.15, `Counter-press, but only ${NUM[Math.round(A.rest)]} behind the ball.`, `When the counter-press is beaten there are only about ${NUM[Math.round(A.rest)]} of your players left between the ball and your goal. Counter-pressing needs a rest defence behind it: hold a full-back or a midfielder back, or regroup.`, 'rest-defence');
  return out;
}
export const critique = T => myProfile(T).flaws;

export const DRAW = 0.05, FAMILIAR = 0.11, CONFUSION = 0.06;
const H = { high: 1, mid: 0.65, low: 0.15 }, POSS = { high: 1, mid: 1.06, low: 1.2 };
/* A builds up against B's press */
function duelBuild(A, B, who) {
  const why = [], a = A.c.build, p = B.c.press, h = H[p.height];
  if (p.height === 'low') return { a: 0.03, d: 0, s: 0.4, why: [[1, `${who.B} do not press, so ${who.a} build up without trouble.`]] };
  let s = -0.08;
  const pN = p.how === 'man' ? A.back : B.pressFront + (p.trigger === 'always' ? 1 : 0);
  /* a long ball skips the press, so the count at the back and in midfield hardly matters */
  const lng = a.route === 'long' ? 0.25 : 1, num = clamp((A.back - pN) * 0.2, -0.4, 0.4) * lng; s += num;
  if (Math.abs(num) >= 0.15) why.push([Math.abs(num), num > 0 ? `${who.a} have ${A.back % 1 ? Math.floor(A.back) + ' and a half' : A.back} players (counting the keeper) against ${who.Bp} ${pN} pressers, so there is always a free man.` : `${who.Bp} ${pN} pressers outnumber ${who.ap} ${A.back % 1 ? Math.floor(A.back) + ' and a half' : A.back} players at the back.`]);
  const md = clamp((A.mid - B.pressFront - 1) * 0.06, -0.15, 0.15) * lng; s += md;
  if (a.route === 'middle') {
    s += 0.06;
    if (p.how === 'outside') { s += 0.18; why.push([0.18, `${who.B} show the ball wide, but ${who.a} go through the middle, which they leave open.`]); }
    else if (p.how === 'inside') { const t = A.create >= 2 ? 0.05 : -0.25; s += t; why.push([0.25, t > 0 ? `${who.B} force the ball inside, but ${who.a} have enough creators in midfield to play through the trap.` : `${who.B} force the ball inside into their midfield trap, and ${who.a} do not have the extra creator to play through it.`]); }
  } else if (a.route === 'wide') {
    if (p.how === 'inside') { s += 0.18; why.push([0.18, `${who.B} force the ball inside, so ${who.ap} passes down the touchline go round the press.`]); }
    else if (p.how === 'outside') { s -= 0.22; why.push([0.22, `${who.B} show the ball the touchline, exactly where ${who.a} want to go: the touchline is their extra defender.`]); }
    if (p.trigger === 'fb') { s -= 0.15; why.push([0.15, `${who.B} jump on the pass to the full-back, ${who.ap} first pass.`]); }
  } else {
    const t = -0.22 + 0.24 * Math.min(1, A.aerial) + 0.12 * Math.min(1, A.pace / 2) + (p.how === 'man' ? 0.15 : 0) - (p.height === 'mid' ? 0.14 : 0) + (B.blockBack >= 5 ? -0.06 : 0);
    s += t; why.push([Math.abs(t) + 0.1, t > 0 ? `${who.a} go long over the press${A.aerial ? ' to the target man' : ' for the runners'}${p.how === 'man' ? ', and man-marking leaves nobody spare to win the second ball' : ''}.` : A.aerial || A.runners ? `${who.a} go long, but ${who.Bp} ${p.height === 'mid' ? 'press waits outside the box, so their defenders are set to win the long ball' : 'defenders win the long ball and it just comes back'}.` : `${who.a} go long, but without a target man or runners in behind the ball just comes back.`]);
  }
  if (p.how === 'man') { const t = (A.rot >= 2.5 ? 0.18 : A.rot >= 1.5 ? 0 : -0.24) + 0.06 * Math.min(2, A.pace / 1.5); s += t; if (a.route !== 'long') why.push([Math.abs(t) + 0.05, t > 0 ? `${who.B} mark man for man, and ${who.ap} players who drop and drift drag the markers away.` : `${who.B} mark man for man and ${who.ap} players stay in their positions, so every pass has a man on it.`]); }
  if (B.c.block.line === 'high' && a.route !== 'long') { s -= 0.07; why.push([0.07, `${who.Bp} high back line keeps the press compact, so there is little room between ${who.Bp} lines to play into.`]); }
  if (B.c.block.line === 'high' && a.route === 'long') { s += 0.08; why.push([0.08, `${who.a} go long into the space behind ${who.Bp} high line.`]); }
  if (p.trigger === 'back' && a.route !== 'long') { s -= 0.12; why.push([0.12, `${who.B} jump on back passes, which ${who.ap} short build-up keeps making.`]); }
  if (p.trigger === 'back' && a.route === 'long') { s += 0.1; why.push([0.1, `${who.B} wait for a back pass that never comes: ${who.a} go long.`]); }
  if (p.trigger === 'always' && a.route !== 'long') { const t = A.back > pN - 1 ? 0.15 : -0.12; s += t; why.push([0.15, t > 0 ? `${who.B} press every pass, but with enough men at the back ${who.a} find the gaps it leaves.` : `${who.B} press every pass with an extra man and ${who.a} have nobody spare.`]); }
  const k = { bait: a.route === 'long' ? 0.9 : p.height === 'high' ? (s > 0 ? 1.1 : 1.6) : (s > 0 ? 0.9 : 1.3), normal: 1, high: s > 0 ? 0.9 : 0.6 }[a.height];
  if (a.height === 'bait' && a.route === 'long') why.push([0.15, `${who.a} invite the press and then kick it long, so the space the bait created is never used.`]);
  if (a.height === 'bait' && p.height === 'high' && s > 0) why.push([0.2, `${who.a} start deep and invite ${who.Bp} press, so beating it leaves space behind.`]);
  if (a.height === 'bait' && s < 0) why.push([0.2, `${who.a} start deep, so the balls ${who.B} win are close to goal.`]);
  if (p.height === 'high' && s > 0.1) why.push([0.12, `${who.a} play through ${who.Bp} high press and run at a defence with few players left behind the ball.`]);
  return { a: h * k * (0.05 + 0.42 * Math.max(0, s)) + (p.height === 'high' && s > 0.1 ? 0.06 : 0), d: h * k * 0.38 * Math.max(0, -s), s, why };
}
/* A's settled attack against B's block */
function duelAttack(A, B, who) {
  const why = [], a = A.c.attack, b = B.c.block; let s = 0;
  const add = (t, txt) => { s += t; if (txt && Math.abs(t) >= 0.05) why.push([Math.abs(t), txt]); };
  if (a.final === 'through') {
    const pace = Math.min(1, A.pace / 2), t = { high: 0.42, mid: 0, deep: -0.2 }[b.line] * (0.35 + 0.65 * pace);
    add(t, t > 0 ? `${who.ap} through balls find runners behind ${who.Bp} ${b.line === 'high' ? 'high ' : ''}line.` : `${who.Bp} deep line leaves no space for ${who.ap} through balls.`);
    if (b.behave === 'stepup') add(A.late >= 1 ? 0.1 : -0.22, A.late >= 1 ? `${who.B} step up for offside, but ${who.ap} runners arrive from deep and stay onside.` : `${who.B} step up together and catch ${who.ap} lone runner offside.`);
    if (a.tempo === 'quick') add(b.line === 'deep' ? 0 : 0.1, `${who.a} play the ball early, before the line is set.`);
  } else if (a.final === 'cross') {
    add(-0.14 + 0.04 * Math.min(4, A.arrive) + 0.13 * Math.min(1, A.aerial), A.aerial ? `${who.a} cross for the target man with ${Math.round(A.arrive)} ${Math.round(A.arrive) === 1 ? 'player' : 'players'} arriving.` : `${who.a} cross with ${Math.round(A.arrive)} ${Math.round(A.arrive) === 1 ? 'player' : 'players'} arriving but no target man.`);
    add(A.wFocus >= 1 ? 0.05 : -0.2, A.wFocus >= 1 ? '' : `${who.a} have nobody wide on the side ${who.a} attack, so the crosses come from the half-space.`);
    add({ narrow: 0.12, balanced: 0, wide: -0.1 }[b.compact], b.compact === 'narrow' ? `${who.Bp} narrow block gives ${who.ap} crossers all the time they want.` : b.compact === 'wide' ? `${who.B} cover the width, so the crossers are pressed.` : '');
    add(b.line === 'deep' ? -0.1 : b.line === 'high' ? 0.08 : 0, b.line === 'deep' ? `${who.Bp} deep line has bodies in the box to head the crosses away.` : '');
    add(B.blockBack >= 5 ? -0.08 : 0, B.blockBack >= 5 ? `${who.B} defend the box with five.` : '');
  } else {
    add(A.wFocus >= 1 ? 0.05 : -0.22, A.wFocus >= 1 ? '' : `${who.a} have nobody wide on that side to reach the byline for the cut-back.`);
    add({ deep: 0.22, mid: 0.02, high: -0.1 }[b.line], b.line === 'deep' ? `${who.Bp} deep line leaves the penalty spot open for ${who.ap} cut-backs.` : b.line === 'high' ? `${who.Bp} high line keeps ${who.ao} away from the byline.` : '');
    add(b.behave === 'drop' ? 0.08 : 0, `${who.B} drop off, giving ${who.ao} space in front of the box.`);
    add(B.blockBack >= 5 ? -0.1 : 0, `${who.Bp} five at the back leave a spare defender to cover the cut-back zone.`);
    add(B.screen >= 1 && b.line !== 'high' ? -0.06 : 0, `${who.Bp} holding midfielder drops in to block the cut-back.`);
    add(b.compact === 'narrow' ? -0.2 : 0, `${who.Bp} narrow block has players standing on the penalty spot.`);
    add(0.05 * Math.min(2, A.late) - 0.05, A.late >= 1 ? `${who.ap} late runners arrive for the cut-back.` : `${who.a} have nobody arriving late for the cut-back.`);
  }
  /* the block itself: a deep block lets them camp in front of the box, a high one squeezes them; neither extreme of
     width is free */
  add({ deep: 0.13, mid: -0.04, high: -0.06 }[b.line], b.line === 'mid' ? `${who.Bp} mid block keeps its lines close together.` : b.line === 'deep' ? `${who.B} sit deep, so ${who.a} camp around their box.` : b.line === 'high' ? `${who.Bp} high line squeezes the space ${who.a} have to play in.` : '');
  if (false) add(0, b.line === 'deep' ? `${who.B} sit deep, so ${who.a} camp around their box.` : b.line === 'high' ? `${who.Bp} high line squeezes the space ${who.a} have to play in.` : '');
  add({ narrow: 0, balanced: 0, wide: 0.08 }[b.compact], b.compact === 'wide' ? `${who.B} spread across the width, leaving gaps between their players.` : '');
  if (a.final === 'through' && b.compact === 'wide') add(0.08, `${who.ap} through balls go through the gaps in ${who.Bp} wide block.`);
  add(-0.06 * Math.min(2, B.screen) * (a.focus === 'centre' || a.final === 'through' ? 1 : 0.4), B.screen >= 1 ? `${who.Bp} anchor screens the space in front of their defence.` : '');
  if (a.final === 'through') add(0.05 * Math.min(1.5, A.create), A.create >= 1 ? `${who.a} have a creator to play the through ball.` : '');
  if (a.final !== 'through') add(0.03 * Math.min(2, A.wFocus), A.wFocus >= 1.5 ? `${who.a} have two wide players to deliver it.` : '');
  if (a.final !== 'through' && A.aerial && b.line === 'deep') add(0.08, `${who.ap} target man holds the ball up in the box against the deep line.`);
  if (b.compact === 'narrow' && A.width >= 2) add(0.08, `${who.ap} wide players stretch ${who.Bp} narrow block.`);
  /* their weak side: attack the flank where their wide player does not track back */
  /* forwards they leave up for the counter do not defend, so their block is a man or two short */
  add(clamp(0.06 * (B.outlets - 2.5), -0.06, 0.12), B.outlets > 3 ? `${who.Bp} forwards stay up for the counter instead of defending, so ${who.Bp} block is short of men.` : '');
  if (a.focus !== 'centre') { const fs = a.focus === 'left' ? 1 : -1, wk = B.weak(fs); add(wk ? 0.08 : 0, `${who.a} attack the side where ${who.Bp} ${wk} does not track back.`); }
  if (a.focus === 'centre') {
    add(0.06 * Math.min(2, A.create), A.create >= 1.5 ? `${who.ap} creators combine between the lines.` : '');
    add({ narrow: -0.3, balanced: 0, wide: 0.1 }[b.compact], b.compact === 'narrow' ? `${who.Bp} narrow block shuts the middle where ${who.a} want to play.` : b.compact === 'wide' ? `${who.B} cover the width, which leaves gaps in the middle for ${who.ao}.` : '');
    add(b.shape === 'one' ? -0.1 : 0, `${who.Bp} extra midfielder clogs the middle.`);
  } else {
    add((A.c.attack.focus === 'left' ? A.wL : A.wR) >= 2 ? 0.06 : 0, `${who.a} overload one flank with two wide players.`);
    add(b.compact === 'wide' ? -0.1 : 0, b.compact === 'wide' ? `${who.B} keep a player on each flank, so ${who.ap} overload meets a full-back and a winger.` : '');
  }
  if (a.tempo === 'patient') {
    add(b.compact === 'narrow' ? 0.12 : 0, `${who.ap} patient passing switches play and pulls ${who.Bp} narrow block apart.`);
    add(b.line === 'high' ? -0.1 : 0, `${who.ap} patience gives ${who.Bp} high line time to squeeze.`);
  } else add(b.line === 'deep' ? -0.12 : 0, `${who.a} rush forward into ${who.Bp} set, deep block.`);
  add(B.c.press.height === 'low' ? -0.08 : 0, `${who.B} never leave their shape to press, so ${who.ap} attack always meets a set block.`);
  if (a.final === 'through' && b.compact === 'narrow') add(-0.08, `${who.Bp} narrow block closes the lanes for through balls.`);
  if (a.tempo === 'patient' && b.compact === 'wide') add(-0.08, `${who.B} cover the width, so ${who.ap} switches of play find a man waiting.`);
  if (b.mark === 'man') add(0.1 * Math.min(3, A.rot) - 0.15, A.rot >= 1.5 ? `${who.B} mark man to man, and ${who.ap} players who drop and drift pull their shape apart.` : `${who.B} mark man to man and ${who.ap} players stay where they are, so everyone is picked up.`);
  add(clamp(0.02 * (A.arrive - B.blockBack), -0.08, 0.04), A.arrive > B.blockBack ? `${who.a} get more players into the box than ${who.B} have in their back line.` : A.arrive < B.blockBack - 1.5 ? `${who.a} get too few players into the box against ${who.Bp} back line.` : '');
  return { a: clamp(0.32 + 0.5 * s, 0.05, 0.95), s, why };
}
/* after A's attack breaks down: A's counter-press and rest defence against B's counter */
function duelTrans(A, B, who) {
  const why = [], lose = A.c.trans.lose, win = B.c.trans.win;
  const cp = lose === 'counterpress' ? clamp(0.04 + 0.05 * A.arrive + (A.c.press.height === 'high' ? 0.05 : 0) + (A.c.block.line === 'high' ? 0.06 : 0) + (win === 'counter' ? 0.05 : -0.1), 0, 0.42) : 0;
  /* a failed counter-press has taken players out of the game; regrouping puts more behind the ball */
  const R0 = A.rest + (lose === 'regroup' ? 1 : -0.7) + (A.c.press.height === 'low' ? 0.6 : 0);
  let d = 0, a = 0, keep = 0;
  if (win === 'counter') {
    const space = { high: 1.15, mid: 1, deep: 0.95 }[A.c.block.line] * { deep: 0.75, mid: 1, high: 1.1 }[B.c.block.line];
    const threat = clamp(0.12 * (B.outlets * 1.15 + 0.5 * Math.min(2, B.pace / 2) - R0 + 2.4), 0, 0.7) * space;
    d = (1 - cp) * threat; a = cp * 0.24;
    why.push([d + 0.01, d > 0.2 ? `When ${who.a} lose the ball, ${who.B} counter at once with ${B.outlets >= 2.5 ? 'fast forwards' : 'their forwards'} against only ${Math.round(A.rest)} of ${who.ap} players behind it.` : `When ${who.a} lose the ball, ${who.Bp} counters meet ${Math.round(A.rest)} ${Math.round(A.rest) === 1 ? 'player' : 'players'} behind it.`]);
    if (cp > 0.25) why.push([cp * 0.5, `${who.ap} counter-press wins the ball straight back from ${who.Bp} quick forward passes.`]);
  } else {
    d = 0.04; a = cp * 0.1; keep = 0.12;
    why.push([0.12, `${who.B} keep the ball when they win it, so ${who.ap} ${lose === 'counterpress' ? 'counter-press rarely wins it back' : 'rest defence is rarely tested'}, and ${who.B} attack again from a settled shape.`]);
  }
  if (lose === 'regroup' && win === 'counter') why.push([0.1, `${who.a} regroup behind the ball, so ${who.Bp} counters run into a set team.`]);
  return { a, d, keep, why };
}
/* the whole match. Returns the chances each side made in each part and the reasons, best first */
export function judge(Y, O) {
  const wy = { a: 'you', ao: 'you', ap: 'your', B: 'they', Bo: 'them', Bp: 'their' }, wt = { a: 'they', ao: 'them', ap: 'their', B: 'you', Bo: 'you', Bp: 'your' };
  const yb = duelBuild(Y, O, wy), tb = duelBuild(O, Y, wt);
  const ya = duelAttack(Y, O, wy), ta = duelAttack(O, Y, wt);
  const yt = duelTrans(Y, O, wy), tt = duelTrans(O, Y, wt);   // yt: after YOUR attack breaks down
  const tidy = w => [...new Set(w.filter(x => x[1]).sort((x, z) => z[0] - x[0]).map(x => x[1][0].toUpperCase() + x[1].slice(1)))];
  const noPress = (o, txt) => o.c.press.height === 'low' ? [[0.1, txt]] : [];
  const part = {
    build: { you: yb.a + tb.d, them: tb.a + yb.d, mine: tidy(yb.why), theirs: tidy(tb.why) },
    attack: { you: ya.a * POSS[O.c.press.height] + tt.keep * ya.a, them: ta.a * POSS[Y.c.press.height] + yt.keep * ta.a, mine: tidy([...ya.why, ...noPress(O, 'They never press, so you have the ball for longer and attack more often.')]), theirs: tidy([...ta.why, ...noPress(Y, 'You never press, so they have the ball for longer and attack more often.')]) },
    trans: { you: yt.a + tt.d, them: tt.a + yt.d, mine: tidy(tt.why), theirs: tidy(yt.why) }
  };
  /* contradictions inside a tactic: each side's own conflicts cost it in the part of the game where they show */
  const flaws = []; let org = 0;
  for (const [S0, mine, other] of [[Y, 'you', 'them'], [O, 'them', 'you']]) for (const f of S0.flaws || []) {
    const P0 = part[f.part], lost = P0[mine] * f.cut; P0[mine] -= lost; P0[other] += f.give;
    if (mine === 'you' && f.level === 'conflict') flaws.push({ ...f, cost: lost + f.give });
  }
  /* and players given two jobs do neither well: every conflict also takes a little off everything that side does */
  for (const [S0, mine] of [[Y, 'you'], [O, 'them']]) {
    const n = (S0.flaws || []).filter(f => f.level === 'conflict').length, k = Math.min(0.3, CONFUSION * n);
    if (!n) continue;
    for (const P0 of Object.values(part)) { const lost = P0[mine] * k; P0[mine] -= lost; if (mine === 'you') org += lost; }
  }
  /* tactical familiarity: their side has rehearsed its system for years, yours is new */
  const you = part.build.you + part.attack.you + part.trans.you, them = part.build.them + part.attack.them + part.trans.them + FAMILIAR;
  return { you, them, part, flaws, org, familiar: FAMILIAR, r: you - them > DRAW ? 'w' : them - you > DRAW ? 'l' : 'd' };
}

/* ---------- a match: the verdict, and the four moves shown on the board ---------- */
export function play(T, m, ctx) {
  const Y = myProfile(T), O = ctx.prof || theirProfile(m, ctx.SEQ), g = judge(Y, O);
  if (ctx.light) return g;
  const mine = { build: simulate(buildSeq(T), theirPress(m, ctx.press01)), attack: simulate(attackSeq(T), theirBlock(m, ctx.sty, ctx.press01)) };
  const theirs = { build: simulate(ctx.build, myPress(T)), attack: simulate(ctx.attack, myBlock(T)) };
  return { ...g, mine, theirs };
}

/* ---------- reading a move: how free each receiver was when the ball was played ---------- */
export function passes(list) {
  const out = [];
  for (let i = 1; i < list.length; i++) {
    const a = list[i - 1], z = list[i]; if (dist(a.ball, z.ball) < 6) { out.push(null); continue; }
    const D = a.opp, near = Math.min(...D.map(p => dist(p, z.ball)));
    out.push({ i, near });
  }
  return out;
}

/* ---------- your shapes measured like the managers' (for the coaching DNA) ---------- */
export function myRaw(T) {
  const pr = pressShape(T).slice(1), bl = blockShape(T).slice(1), at = attackShape(T).t.slice(1), bu = buildShape(T).t.slice(1);
  const span = a => Math.max(...a) - Math.min(...a);
  return { press: avg(pr.map(p => p.x)), line: backLine(bl), compact: -(span(bl.map(p => p.x)) * span(bl.map(p => p.y))), width: span(at.map(p => p.y)), build: avg(bu.map(p => p.x)) };
}
/* the words for one axis of the DNA. Width is how far apart your players stand in attack, which is not where the ball
   goes: a team that keeps its wingers on the touchlines can still combine through the middle, so say both */
export function axWord(T, k, i) {
  const w = AX_WORDS[k][i], f = T.c.attack.focus;
  if (k !== 'width') return w;
  if (f === 'centre' && i % 2 === 0) return w + ' to pin their full-backs, then combine through the middle';
  if (f !== 'centre' && i % 2 === 1) return w + ', overloading the ' + f;
  return w;
}
export const AX_WORDS = {
  press: ['press higher than most', 'wait further back than most before pressing', 'press higher', 'press less high'],
  line: ['hold a higher back line than most', 'defend with a deeper back line than most', 'hold a higher line', 'defend deeper'],
  compact: ['defend more compactly than most', 'cover more of the pitch than most without the ball', 'defend more compactly', 'cover more of the pitch'],
  width: ['keep more width in attack than most', 'keep your attackers closer together than most', 'keep more width in attack', 'keep your attackers closer together'],
  build: ['start the build-up higher than most', 'build from deeper than most', 'start the build-up higher', 'build from deeper']
};

/* ---------- your tactics in words ---------- */
const SAY = {
  'build.height': { bait: 'start the build-up deep to draw their press', normal: 'start the build-up on the edge of your box', high: 'start the build-up with the team pushed up' },
  'build.route': { middle: 'and go through midfield.', wide: 'and go down the touchline.', long: 'and go long over the press.' },
  'attack.focus': { left: 'In attack you overload the left', centre: 'In attack you combine through the middle', right: 'In attack you overload the right' },
  'attack.tempo': { patient: 'patiently', quick: 'quickly' },
  'attack.final': { cross: 'looking for crosses', cutback: 'looking for the cut-back', through: 'looking for through balls' },
  'press.height': { high: 'Without the ball you press in their box', mid: 'Without the ball you press once the ball leaves their box', low: 'Without the ball you do not press: you drop into your block' },
  'press.trigger': { fb: ', jumping when they pass to a full-back', back: ', jumping on a back pass', always: ', jumping on every pass' },
  'press.how': { inside: ' and forcing them inside.', outside: ' and showing them the touchline.', man: ' with everyone picking up a man.' },
  'block.shape': { two: 'two up front', one: 'one up front' },
  'block.line': { deep: 'a deep back line', mid: 'a back line about 27 m from goal', high: 'a high back line' },
  'block.behave': { drop: 'that drops off', stepup: 'that steps up for offside' },
  'block.compact': { narrow: 'narrow and tight', balanced: 'balanced across the pitch', wide: 'spread across the width' },
  'trans.lose': { counterpress: 'When you lose the ball you counter-press', regroup: 'When you lose the ball you regroup behind it' },
  'trans.win': { counter: 'and when you win it you counter at once.', keep: 'and when you win it you keep it and settle.' }
};
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export function summary(T) {
  const g = (ph, id) => SAY[ph + '.' + id][T.c[ph][id]], c = T.c, b = c.block, Y = myProfile(T);
  const roles = S(T).filter(s => s.i).map(s => roleOf(T, s.i).t), count = {}; roles.forEach(r => { count[r] = (count[r] || 0) + 1; });
  const WORD = ['', 'one', 'two', 'three', 'four', 'five'], plural = r => r.replace(/man$/, 'men').replace(/(back|forward|midfielder|winger|striker|maker|anchor|mezzala|10)$/, '$1s');
  const items = Object.entries(count).map(([r, n]) => n > 1 ? `${WORD[n] || n} ${plural(r.toLowerCase())}` : `${/^[aeiou]/i.test(r) ? 'an' : 'a'} ${r.toLowerCase()}`);
  const list = items.length > 1 ? items.slice(0, -1).join(', ') + ' and ' + items[items.length - 1] : items[0];
  return [
    `You play a ${FORMS[T.f].name} with ${list}.`,
    `You ${g('build', 'height')}, with ${Y.back % 1 ? NUM[Math.floor(Y.back)] + ' and a half' : NUM[Y.back]} players in your first line counting the keeper, ${g('build', 'route')}`,
    `${g('attack', 'focus')} ${g('attack', 'tempo')}, ${g('attack', 'final')}, with about ${NUM[Math.round(Y.arrive)]} ${Math.round(Y.arrive) === 1 ? 'player' : 'players'} arriving in the box and ${NUM[Math.round(Y.rest)]} staying behind the ball.`,
    `${g('press', 'height')}${c.press.height === 'low' ? '.' : g('press', 'trigger') + g('press', 'how')} Your block has ${g('block', 'shape')}, ${g('block', 'line')} ${g('block', 'behave')}, ${g('block', 'compact')}, with ${b.mark === 'man' ? 'man-to-man marking' : 'zonal marking'}.`,
    `${g('trans', 'lose')}, ${g('trans', 'win')}`
  ];
}

/* ---------- quick start: eight match situations; each answer sets one instruction ---------- */
export const QUIZ = [
  { set: ['press', 'height'], q: 'Their keeper has the ball. Their centre-backs split wide to receive it.', o: [['Go after them: forwards on the centre-backs, midfield pushes up behind', 'high'], ['Let them have the first pass, then press once the ball leaves their box', 'mid'], ['Drop off and let them come to you', 'low']] },
  { set: ['trans', 'lose'], q: 'You lose the ball in their half.', o: [['Win it back straight away: everyone near the ball hunts it', 'counterpress'], ['Everyone sprints back behind the ball', 'regroup']] },
  { set: ['block', 'line'], q: 'Their striker is quick and loves to run in behind.', o: [['Keep the line high and trust the keeper to sweep', 'high'], ['Drop a few metres and keep him in front', 'mid'], ['Sit deep so there is no space behind', 'deep']] },
  { set: ['block', 'behave'], q: 'Their midfielder looks up with time on the ball and a runner on your shoulder.', o: [['Step up together and leave the runner offside', 'stepup'], ['Drop off and keep him in front of you', 'drop']] },
  { set: ['block', 'compact'], q: 'The ball goes out to their winger on the touchline.', o: [['The whole team slides across and leaves the far side open', 'narrow'], ['Shift a little but keep someone on the far side', 'balanced'], ['Hold your positions across the width of the pitch', 'wide']] },
  { set: ['attack', 'final'], q: 'Your winger has beaten his man near their box. Their defence is retreating towards goal.', o: [['Whip it in for the striker', 'cross'], ['Get to the byline and pull it back', 'cutback'], ['Slide a runner in behind before they turn', 'through']] },
  { set: ['build', 'route'], q: 'Goal kick to you, and they press high.', o: [['Play through the middle, even under pressure', 'middle'], ['Get it out to the full-back on the touchline', 'wide'], ['Go long over the press', 'long']] },
  { set: ['trans', 'win'], q: 'You win the ball in midfield and their full-backs are high.', o: [['Go forward at once, into the space they left', 'counter'], ['Keep it, settle and build again', 'keep']] }
];
