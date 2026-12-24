// The five extras the badges open. Writes content/course/rewards.json for build_site.py: npm run course does this before it writes the pages.
//   ball     seven real goals for Ball Hidden, cut to the part that is played, with the moments where it stops
//   mystery  the four shapes of every manager for Mystery Manager, and a clue in words
//   tied     six matches for Tied Hands: a manager, a rule against you, and a plan to start from
// It stops when a frozen moment has nobody clearly on the ball, when a clue gives a name away, or when a match can't be won (or is won already).
import { readFile, writeFile } from 'node:fs/promises';
import { setFams, setStock, theirProfile, myProfile, judge, INSTR, decode, encode, newTactics } from '../js/tactics.js';
import { buildReplay } from '../js/replay.js';

const read = async f => JSON.parse(await readFile(new URL('../' + f, import.meta.url), 'utf8')), D = await read('data/site.json'), REAL = await read('data/real.json');
setFams(D.FAM); setStock(D.OS);
const bad = [], r1 = v => Math.round(v * 10) / 10;

/* ---------- Ball Hidden: [manager, which of their goals, where it starts, the moments it stops, the picture before it starts]
   Only goals whose positions come from the match itself (freeze-frames or tracking), never the ones that are partly guessed all over. */
const GOALS = [
  ['flick', 0, 0, [2.2, 5], 'Germany are one down and have just won the ball near their right touchline.'],
  ['klopp', 2, 0, [4.4, 6.95], 'Liverpool are one up, and the ball is with their right-back.'],
  ['luis-enrique', 1, 17, [21.6, 23.8, 25.5], 'Spain have had the ball for a while, and Costa Rica are all behind it.'],
  ['alonso', 0, 8.5, [11.7, 16, 20.8], 'Leverkusen are one up, and about to win the ball in midfield.'],
  ['wiegman', 1, 11, [15.2, 22, 24.64], 'England are one down, late in the match, and running out of time.'],
  ['nagelsmann', 0, 14, [19.5, 23.8, 28], 'Germany are one up and passing it around, waiting for a gap.'],
  ['van-gaal', 0, 13, [16.5, 25, 29.28], 'The Netherlands are being patient. The Americans are waiting for them.']
];
const ball = GOALS.map(([id, n, from, stops, before]) => {
  const r = REAL[id][n], t = D.REAL[id][n], R = buildReplay(r), i0 = Math.floor(from / r.dt), k0 = Math.round(i0 * r.dt / r.bdt), t0 = i0 * r.dt;
  if (!['360', 'tracking'].includes(t.data)) bad.push(`${id}: positions are not from the match`);
  if (Math.abs(k0 * r.bdt - t0) > .01) bad.push(`${id}: start at a multiple of half a second`);
  const at = stops.map(s => { const F = R.at(s), d = F.T.map(p => Math.hypot(p.x - F.B.x, p.y - F.B.y)), i = d.indexOf(Math.min(...d)), next = d.slice().sort((a, b) => a - b)[1]; if (d[i] > 1.8 || next < 2.5) bad.push(`${id} at ${s}: the ball is ${r1(d[i])} m from the nearest player and ${r1(next)} m from the next`); return { t: Math.round((s - t0) * 100) / 100, i }; });
  return { id: `${id}-${n}`, title: t.title, sub: t.sub, note: t.note, data: t.data, before, stops: at, dur: r.dur - t0, dt: r.dt, bdt: r.bdt, labels: r.labels, P: r.P.slice(i0), B: r.B.slice(k0) };
});

/* ---------- Mystery Manager */
const CLUES = {
  guardiola: 'Keep the ball, keep your place, and win it back within a few seconds. One of the defenders ends up in midfield.', arteta: 'Controls the match without the ball as much as with it. Every corner feels like a penalty.',
  'luis-enrique': 'Nobody has a fixed place, only a job. Whoever is nearest does it.', flick: 'The back line lives near halfway, and the attack goes forward the second the ball is won.',
  alonso: 'Patient until there’s space, and then very quick. A wing-back might well score.', maresca: 'Patience, and everybody in their zone. The ball goes round until you fall asleep, and then it goes through you.',
  slot: 'Pressing and passing, but calm. Control, not chaos.', iraola: 'Everybody picks a person and runs after them. The ball goes forward as soon as it’s won.',
  klopp: 'The best moment to win the ball is just after you’ve lost it.', ancelotti: 'First the players, then the plan. A narrow midfield, and no fuss.',
  simeone: 'Very close together, and very annoying. You may have the wings. You may not have the middle.', mourinho: 'Defend properly, break at full speed, and win the matches people remember.',
  inzaghi: 'Two up front, wing-backs everywhere, and centre-backs who turn up in the other box.', gasperini: 'One against one, all over the pitch. If your player goes to buy a drink, so do you.',
  conte: 'Every run has been practised until nobody has to think. The wing-backs do most of them.', tuchel: 'Three at the back, two 10s, and a different plan for every opponent.',
  'de-zerbi': 'Puts a foot on the ball and waits for you to come. When you do, there’s a space behind you.', emery: 'By Saturday, this one knows your team better than you do.',
  nagelsmann: 'The press is always there. The shape changes from match to match.', kompany: 'Wants the ball, wants it back at once, and keeps a very high back line.',
  amorim: 'Three at the back, two 10s inside, and the wing-backs do all the width.', glasner: 'Three at the back, a hard press, and then straight forward. The ball doesn’t hang around.',
  postecoglou: 'A very high back line, whoever you are and whatever the score.', pochettino: 'Runs more than you, presses higher than you, and sends both full-backs forward.',
  michels: 'Everybody can play everywhere, and the whole team hunts the ball together.', cruyff: 'A diamond in midfield, wingers on the touchline, and always one more player than you.',
  sacchi: 'From front to back, the whole team fits into about twenty-five metres. They move like one person.', ferguson: 'Wide players, crosses, a front two who understand each other, and a team that attacks until the last minute.',
  wenger: 'On paper it’s two straight rows. On the grass it never stands still, and it’s very fast.', zagallo: 'Too many number 10s for one team. So they all played.',
  menotti: 'Short passes, full-backs who attack, and the belief that a team is above all an idea.', bilardo: 'Seven players to defend, so that one could be free.',
  heynckes: 'Calm with the ball, and a press that always pushes you to the touchline.', 'van-gaal': 'Everybody has a zone and a job. The wingers have chalk on their boots.',
  wiegman: 'A settled team, clear jobs, and substitutes who change the match.', hayes: 'Three at the back or four, whichever helps. Two players between your lines, and strikers who love a cross.'
};
const LOOKS = ['attack', 'build', 'press', 'block'];
const mystery = D.M.map(m => {
  const clue = CLUES[m.id]; if (!clue) bad.push(`${m.id}: no clue`);
  else [...m.name.split(' ').slice(-1), ...m.ver.replace(/[\d–,]/g, ' ').split(' ').filter(w => w.length > 3)].forEach(w => { if (clue.includes(w)) bad.push(`${m.id}: the clue says ${w}`); });
  return { id: m.id, name: m.name, ver: m.ver, school: m.school, fam: m.fam, legend: !!m.legend, clue, p: LOOKS.map(k => m.ph[k].p), t: LOOKS.map(k => m.ph[k].t) };
});

/* ---------- Tied Hands: what is not allowed, and a plan to start from that doesn't win */
const TIED = [
  { m: 'postecoglou', rule: 'No through balls', why: 'Your fastest forward is on the bench with a tight hamstring.', no: { 'attack.final': ['through'] }, start: { f: 0 } },
  { m: 'simeone', rule: 'No crosses', why: 'The tallest person in your attack is five foot six.', no: { 'attack.final': ['cross'] }, start: { f: 3, 'attack.final': 'through' } },
  { m: 'alonso', rule: 'No counter-attacks', why: 'You told them to keep the ball this week, and you can’t take it back now.', no: { 'trans.win': ['counter'] }, start: { f: 0, 'trans.win': 'keep' } },
  { m: 'klopp', rule: 'A tired front line', why: 'Extra time on Wednesday. Nobody up there can press high, and nobody can chase the ball when it’s lost.', no: { 'press.height': ['high'], 'trans.lose': ['counterpress'] }, start: { f: 0, 'trans.lose': 'regroup' } },
  { m: 'hayes', rule: 'No cut-backs', why: 'Both your wingers are injured, and nobody else can get to the byline.', no: { 'attack.final': ['cutback'] }, start: { f: 0, 'attack.final': 'cross' } },
  { m: 'inzaghi', rule: 'Not through midfield', why: 'Two of your midfielders have the flu. The third is about to.', no: { 'build.route': ['middle'] }, start: { f: 0, 'build.route': 'wide' } }
];
const FREE = ['build.route', 'attack.final', 'attack.tempo', 'press.height', 'press.how', 'block.line', 'block.compact', 'trans.lose', 'trans.win'];
let seed = 7; const rnd = n => { seed = seed * 48271 % 2147483647; return seed % n; }, isW = (T, O) => judge(myProfile(T), O).r === 'w';
const tied = TIED.map(x => {
  const m = D.M.find(q => q.id === x.m), O = theirProfile(m, D.SEQ), set = (T, k, v) => { const [p, i] = k.split('.'); T.c[p][i] = v; }, T0 = newTactics(x.start.f);
  Object.entries(x.start).forEach(([k, v]) => { if (k !== 'f') set(T0, k, v); });
  Object.entries(x.no).forEach(([k, v]) => { const [p, i] = k.split('.'); if (v.includes(T0.c[p][i])) bad.push(`${x.m}: the starting plan breaks the rule`); });
  if (isW(T0, O)) bad.push(`${x.m}: the starting plan already wins`);
  let won = 0; const N = 700; for (let n = 0; n < N; n++) { const T = newTactics(rnd(5)); FREE.forEach(k => { const [p, i] = k.split('.'), o = INSTR.find(q => q.ph === p && q.id === i).o.filter(q => !(x.no[k] || []).includes(q.v)); T.c[p][i] = o[rnd(o.length)].v; }); won += isW(T, O); }
  if (won < N * .02 || won > N * .4) bad.push(`${x.m}: ${won} of ${N} plans win`);
  if (process.argv.includes('-v')) console.log(x.m, (100 * won / N).toFixed(0) + '% of plans win');
  if (!decode(encode(T0))) bad.push(`${x.m}: code`);
  return { id: x.m, name: m.name, ver: m.ver, form: D.FAM[m.fam].name, rule: x.rule, why: x.why, no: x.no, start: encode(T0) };
});
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
await writeFile(new URL('../content/course/rewards.json', import.meta.url), JSON.stringify({ ball, mystery, tied, labs: Object.fromEntries(Object.entries(D.FAM).map(([k, f]) => [k, [f.name, f.lab]])), schools: Object.fromEntries(Object.entries(D.SCHOOLS).map(([k, s]) => [k, s.name])) }));
console.log(`The rewards: ${ball.length} goals with ${ball.reduce((n, b) => n + b.stops.length, 0)} stops, ${mystery.length} managers, ${tied.length} matches.`);
