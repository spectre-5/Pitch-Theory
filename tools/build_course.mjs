// Builds data/course.json from content/course/*.mjs and checks the football in every scene.
//
//   node tools/build_course.mjs
//
// It stops on: a player off the pitch or on top of another, a pass to a player who is offside, a completed ground pass that
// runs through an opponent, a run nobody could make in the time, a lesson without two scenes, sources or a best answer,
// and links to pages that do not exist.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { gap, run, frozen, sideOf, posOf, parseStep } from '../js/course-core.js';
import { SHAPES } from '../content/course/shapes.mjs';
import { SOURCES } from '../content/course/sources.mjs';
import { PARTS } from '../content/course/parts.mjs';

const root = fileURLToPath(new URL('..', import.meta.url)), errs = [];
const site = JSON.parse(await readFile(join(root, 'data/site.json'), 'utf8')), con = JSON.parse(await readFile(join(root, 'data/articles.json'), 'utf8')).C;
const MIDS = new Set(site.M.map(m => m.id));

const place = (name, over, lab) => {
  const s = SHAPES[name]; if (!s) throw new Error('shape ' + name);
  const p = s.p.map(x => x.slice()), l = s.l.slice();
  if (over) over.trim().split(/\s+/).forEach(t => { const [i, xy] = t.split(':'); p[+i] = xy.split(',').map(Number); });
  if (lab) lab.trim().split(/\s+/).forEach(t => { const [i, x] = t.split(':'); l[+i] = x; });
  return { p, l };
};
const r1 = v => Math.round(v * 10) / 10;

/* distance from an opponent to the ball's path, with both moving */
function laneGap(a, z, from, to) { let m = 99; for (let k = 1; k < 20; k++) { const u = k / 20; m = Math.min(m, gap([a[0] + (z[0] - a[0]) * u, a[1] + (z[1] - a[1]) * u], [from[0] + (to[0] - from[0]) * u, from[1] + (to[1] - from[1]) * u])); } return m; }
function checkRun(where, list, steps) {
  list.forEach((s, n) => {
    const all = [...s.T.map((p, i) => ['T' + i, p]), ...s.O.map((p, i) => ['O' + i, p])];
    all.forEach(([k, p]) => { if (!(p[0] >= 0 && p[0] <= 105 && p[1] >= 0 && p[1] <= 68)) errs.push(`${where} step ${n}: ${k} is off the pitch (${p})`); });
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) { const d = gap(all[i][1], all[j][1]); if (d < 1.7) errs.push(`${where} step ${n}: ${all[i][0]} and ${all[j][0]} overlap (${r1(d)} m)`); }
    if (!n) return;
    const prev = list[n - 1], b = s.ball, from = sideOf(prev.hold);
    ['T', 'O'].forEach(k => s[k].forEach((p, i) => { const d = gap(p, prev[k][i]); if (d > 15.5) errs.push(`${where} step ${n}: ${k}${i} runs ${r1(d)} m in one step`); }));
    if (!b || b.kind === 'shot' || !from) return;
    const to = b.to != null ? sideOf(b.to) : null, opp = from === 'T' ? 'O' : 'T';
    if (to === from && b.kind === 'pass') s[opp].forEach((p, i) => { const g = laneGap(prev.B, s.B, prev[opp][i], p); if (g < 1.25) errs.push(`${where} step ${n}: pass to ${b.to} runs through ${opp}${i} (${r1(g)} m)`); });
    if (to === from && +b.to.replace('o', '')) {
      const dir = from === 'T' ? 1 : -1, x = posOf(prev, b.to)[0] * dir, line = prev[opp].map(p => p[0] * dir).sort((u, v) => v - u)[1], half = 52.5 * dir;
      if (x > line + .3 && x > prev.B[0] * dir + .3 && x > half) errs.push(`${where} step ${n}: ${b.to} is offside by ${r1(x - Math.max(line, prev.B[0] * dir))} m`);
    }
    if (to && to !== from && b.kind === 'pass') { /* a cut-out pass must be believable: the ball reaches the player who wins it */ if (gap(s.B, posOf(s, b.to)) > .1) errs.push(`${where} step ${n}: interception does not meet the ball`); }
  });
}
const linkCheck = (where, t) => { for (const m of String(t).matchAll(/\[\[([^|\]]+)\|/g)) { const r = m[1]; if (r.startsWith('m:') ? !MIDS.has(r.slice(2)) : !con[r]) errs.push(`${where}: no page for [[${r}]]`); } };

function scene(where, s, test) {
  const T = place(s.T, s.tw, s.tl), O = place(s.O, s.ow, s.ol), out = { T: T.p, lab: T.l, O: O.p, ball: s.ball, q: s.q };
  ['view', 'lead', 'zones', 'set'].forEach(k => { if (s[k]) out[k] = s[k]; });
  if (s.lead) checkRun(where + ' lead', run(out, s.lead));
  const f = frozen(out); checkRun(where, [f]);
  if (s.place) {
    out.place = s.place; const pl = s.place;
    if (!pl.spots.some(x => x.ok === 2)) errs.push(`${where}: no best spot`);
    [...pl.spots, pl.miss].forEach((x, i) => { if (!x || !x.why) errs.push(`${where}: spot ${i} has no reason`); else { const at = x.at || pl.show; const st = { ...f, T: f.T.map((p, k) => k === pl.who ? (x.at || p) : p) }; if (st.hold === String(pl.who)) st.B = st.T[pl.who]; if (x.play) checkRun(`${where} spot ${i}`, run(null, x.play, st)); } });
  } else {
    out.opts = s.opts; if (s.opts.filter(o => o.ok === 2).length !== 1) errs.push(`${where}: needs exactly one best answer`);
    if (s.opts.length < 3) errs.push(`${where}: fewer than 3 options`);
    s.opts.forEach((o, i) => { if (!o.why) errs.push(`${where} option ${i}: no reason`); linkCheck(where, o.why); if (!test && !o.play && !s.text) errs.push(`${where} option ${i}: nothing plays`); if (o.play) checkRun(`${where} option ${'ABC'[i]}`, run(null, o.play, f)); });
  }
  if (!s.q) errs.push(`${where}: no question`);
  return out;
}

const out = { parts: [], L: {}, src: SOURCES }, seen = new Set();
for (const P of PARTS) {
  const p = { n: P.n, name: P.name, dek: P.dek, lessons: [], test: `part-${P.n}-test` };
  P.lessons.forEach((l, i) => {
    const w = `${P.n}.${i + 1} ${l.id}`; if (seen.has(l.id) || l.id === 'plan-sheet') errs.push(`${w}: used twice`); seen.add(l.id);
    if (l.scenes.length !== 2) errs.push(`${w}: ${l.scenes.length} scenes`);
    if (!['Principle', 'Choice', 'Debated'].includes(l.label)) errs.push(`${w}: label ${l.label}`);
    if (!l.src || !l.src.length) errs.push(`${w}: no sources`); l.src.forEach(s => { if (!SOURCES[s]) errs.push(`${w}: source ${s}`); });
    [...l.idea, l.cost, l.real, l.task].forEach(t => linkCheck(w, t)); if (l.read && !con[l.read]) errs.push(`${w}: read ${l.read}`);
    p.lessons.push(l.id);
    out.L[l.id] = { n: `${P.n}.${i + 1}`, part: P.n, name: l.name, dek: l.dek, label: l.label, idea: l.idea, cost: l.cost, real: l.real, task: l.task, read: l.read, src: l.src, scenes: l.scenes.map((s, k) => scene(`${w} scene ${k + 1}`, s)) };
  });
  if (P.test.length !== 5) errs.push(`part ${P.n} test: ${P.test.length} questions`);
  out.L[p.test] = { test: 1, part: P.n, name: `Part ${P.n} test`, dek: P.testDek, qs: P.test.map((s, k) => scene(`part ${P.n} test ${k + 1}`, s, true)) };
  /* one question from the part before comes back, so passing needs memory as well */
  if (P.n > 1) out.L[p.test].qs.splice(2, 0, { ...out.L[`part-${P.n - 1}-test`].qs.filter(q => !q.from)[P.n % 5], from: P.n - 1 });
  out.parts.push(p);
}
if (errs.length) { console.error(errs.join('\n')); console.error(`\n${errs.length} problems.`); process.exit(1); }
const js = JSON.stringify(out); await writeFile(join(root, 'data/course.json'), js);
console.log(`Course: ${out.parts.length} parts, ${Object.values(out.L).filter(l => !l.test).length} lessons, ${Object.values(out.L).filter(l => l.test).length} tests, ${(js.length / 1024).toFixed(0)} KB.`);
