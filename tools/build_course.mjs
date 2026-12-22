// Builds data/course.json and js/course-links.js from content/course/, and checks the football in every scene.
//
//   node tools/build_course.mjs
//
// The reading is Markdown (content/course/<module>/<lesson>.md), and everything that runs is JSON beside it.
// It stops on: a player off the pitch, out of view or on top of another; a pass that runs through an opponent or goes to a player
// who is offside; a run nobody could make; a distance or place in the text that does not match the picture ("facts");
// a question without exactly one best answer or without a reason for every answer; a missing trade-off, source or term.
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { gap, start, states, run, zone, inZone, nearest, CELLS } from '../js/board-core.js';

const root = fileURLToPath(new URL('..', import.meta.url)), dir = join(root, 'content/course'), errs = [];
const json = async p => JSON.parse(await readFile(p, 'utf8'));
const [outline, terms, src, site, art] = await Promise.all([json(join(dir, 'outline.json')), json(join(dir, 'terms.json')), json(join(dir, 'sources.json')), json(join(root, 'data/site.json')), json(join(root, 'data/articles.json'))]);
const MIDS = new Set(site.M.map(m => m.id)), r1 = v => Math.round(v * 10) / 10;

/* ---------- the football ---------- */
function facts(w, st, list) {
  (list || []).forEach(([k, a, b, c]) => {
    if (k === 'near') { const d = nearest(st, a); if (Math.abs(d - b) > .5) errs.push(`${w}: ${a}'s nearest opponent is ${r1(d)} m away, the text says ${b}`); }
    else if (k === 'dist') { const d = gap(st.P[a].p, st.P[b].p); if (Math.abs(d - c) > .5) errs.push(`${w}: ${a} to ${b} is ${r1(d)} m, the text says ${c}`); }
    else if (k === 'in') { if (!inZone(st.P[a].p, zone(b))) errs.push(`${w}: ${a} is not in ${b}`); }
    else errs.push(`${w}: fact ${k}`);
  });
}
function football(w, sc, list, steps) {
  const [x0, y0, x1, y1] = sc.view;
  list.forEach((st, n) => {
    const e = Object.entries(st.P).filter(([, q]) => q.from <= st.n), at = `${w} step ${n}`;
    e.forEach(([id, { p }]) => { if (p[0] < 0 || p[0] > 105 || p[1] < 0 || p[1] > 68) errs.push(`${at}: ${id} is off the pitch`); if (p[0] < x0 || p[0] > x1 || p[1] < y0 || p[1] > y1) errs.push(`${at}: ${id} is out of view`); });
    for (let i = 0; i < e.length; i++) for (let j = i + 1; j < e.length; j++) { const d = gap(e[i][1].p, e[j][1].p); if (d < 1.9) errs.push(`${at}: ${e[i][0]} and ${e[j][0]} overlap (${r1(d)} m)`); }
    if (st.hold && !st.P[st.hold]) errs.push(`${at}: nobody called ${st.hold}`);
    st.zones.forEach(z => { if (!zone(z, sc)) errs.push(`${at}: zone ${z}`); }); (st.focus || []).forEach(id => { if (!st.P[id]) errs.push(`${at}: focus ${id}`); });
    const s = steps && steps[n]; if (s) facts(at, st, s.facts);
    if (!n) return;
    const a = list[n - 1]; for (const id in st.P) { const d = gap(a.P[id].p, st.P[id].p); if (d > 15) errs.push(`${at}: ${id} runs ${r1(d)} m in one step`); }
    if (!st.passed) return;
    const from = a.P[a.hold], to = st.P[st.hold]; if (from.s !== to.s) return;
    Object.entries(st.P).filter(([, q]) => q.s !== from.s).forEach(([id, q]) => { let m = 99; for (let k = 1; k < 20; k++) { const u = k / 20, o = a.P[id].p; m = Math.min(m, gap([o[0] + (q.p[0] - o[0]) * u, o[1] + (q.p[1] - o[1]) * u], [from.p[0] + (to.p[0] - from.p[0]) * u, from.p[1] + (to.p[1] - from.p[1]) * u])); } if (m < 1.6) errs.push(`${at}: the pass to ${st.hold} runs through ${id} (${r1(m)} m)`); });
    if (st.P.g) { const xs = Object.values(a.P).filter(q => q.s === 'O').map(q => q.p[0]).sort((p, q) => q - p), x = a.P[st.hold].p[0], lim = Math.max(xs[1], from.p[0], 52.5); if (x > lim + .1) errs.push(`${at}: ${st.hold} is offside by ${r1(x - lim)} m`); }
  });
}
function board(w, sc) {
  if (!sc) { errs.push(`${w}: no board`); return; }
  if (!sc.alt) errs.push(`${w}: no text description`); if (!sc.view) errs.push(`${w}: no view`);
  const ids = [...Object.keys(sc.T || {}), ...Object.keys(sc.O || {})]; if (new Set(ids).size !== ids.length) errs.push(`${w}: an id is used by both teams`);
  football(w, sc, states(sc), sc.steps); facts(w, start(sc), sc.facts); delete sc.facts; (sc.steps || []).forEach(s => { delete s.facts; });
}
const plays = (w, sc, steps, from) => { if (!steps) return; football(w, sc, run(sc, steps, from), [null, ...steps]); steps.forEach(s => { delete s.facts; }); };

/* ---------- the questions ---------- */
function question(w, q) {
  if (!q.q) errs.push(`${w}: no question`); if (q.board) board(w, q.board);
  if (q.type === 'zone' || q.right) { if (Object.values(q.right).filter(x => x[0] === 2).length !== 1) errs.push(`${w}: needs one best answer`); if (!q.wrong['']) errs.push(`${w}: no default reason`); [...Object.keys(q.right), ...Object.keys(q.wrong).filter(Boolean)].forEach(c => { if (!CELLS.includes(c)) errs.push(`${w}: cell ${c}`); }); Object.entries(q.right).forEach(([c, x]) => plays(`${w} ${c}`, q.board, x[2])); return; }
  const o = q.opts, ok = o.map(x => Array.isArray(x) ? x[1] : x.ok), why = o.map(x => Array.isArray(x) ? x[2] : x.why);
  if (ok.filter(v => v === 2).length !== 1) errs.push(`${w}: needs exactly one best answer`); if (o.length < 3) errs.push(`${w}: fewer than three answers`); if (why.some(t => !t)) errs.push(`${w}: an answer has no reason`);
  if (q.type === 'tap') o.forEach(x => { if (!q.board.T[x.on]) errs.push(`${w}: no player ${x.on}`); plays(`${w} ${x.on}`, q.board, x.play); });
}
function task(w, t) {
  if (t.type === 'zones') return t.rounds.forEach((r, i) => question(`${w} round ${i + 1}`, r));
  if (t.type === 'tap') return question(w, t);
  board(w, t.board); if (t.spots.filter(s => s.ok === 2).length !== 1) errs.push(`${w}: needs one best place`); if (!t.miss) errs.push(`${w}: no hint`);
  t.spots.forEach((s, i) => { if (!s.why) errs.push(`${w} spot ${i}: no reason`); const st = start(t.board); st.P = { ...st.P, [t.who]: { ...st.P[t.who], p: s.at } }; if (s.play) plays(`${w} spot ${i}`, t.board, s.play, st); });
}

/* ---------- the reading ---------- */
const termsIn = t => [...t.matchAll(/\[\[t:([^|\]]+)\|/g)].map(m => m[1]);
function text(w, t) {
  for (const [, r] of t.matchAll(/\[\[([^|\]]+)\|/g)) if (r.startsWith('t:') ? !terms[r.slice(2)] : r.startsWith('m:') ? !MIDS.has(r.slice(2)) : !art.C[r]) errs.push(`${w}: nothing called [[${r}]]`);
  if (/—|\bTODO\b|lorem/i.test(t)) errs.push(`${w}: dash or filler in "${t.slice(0, 50)}"`);
}
function parse(w, md) {
  const [, head, body] = md.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/), meta = {}, out = [];
  head.split('\n').forEach(l => { const i = l.indexOf(':'); meta[l.slice(0, i).trim()] = l.slice(i + 1).trim(); });
  ['terms', 'managers', 'articles', 'src'].forEach(k => { meta[k] = (meta[k] || '').split(',').map(s => s.trim()).filter(Boolean); }); meta.minutes = +meta.minutes;
  body.trim().split(/\n{2,}/).forEach(b => {
    let m; const L = b.split('\n');
    if ((m = b.match(/^## (.+?)(?: \{(.+)\})?$/))) out.push({ k: 'h', t: m[1], ...(m[2] ? { lab: m[2] } : {}) });
    else if (L[0] === '::trade') out.push({ k: 'trade', plus: L.filter(l => l[0] === '+').map(l => l.slice(2)), minus: L.filter(l => l[0] === '-').map(l => l.slice(2)) });
    else if (L[0] === '::recap') out.push({ k: 'recap', li: L.slice(1).map(l => l.slice(2)) });
    else if ((m = b.match(/^::pic (\w+) \| (.+)$/))) out.push({ k: 'pic', art: m[1], alt: m[2] });
    else if ((m = b.match(/^::(\w+)(?: (\S+))?$/))) out.push({ k: m[1], id: m[2] });
    else out.push({ k: 'p', t: L.join(' ') });
  });
  return { meta, out };
}

const L = {}, links = {}, link = (k, id, t) => { (links[k] = links[k] || []).push([id, t]); };
const num = {};
for (const lev of outline.levels) for (const mod of lev.modules || []) if (mod.lessons) {
  for (const id of mod.lessons) {
    const { meta, out } = parse(id, await readFile(join(dir, mod.id, id + '.md'), 'utf8')), d = await json(join(dir, mod.id, id + '.json')), used = k => out.filter(b => b.k === k).map(b => b.id);
    const words = out.flatMap(b => b.k === 'p' ? [b.t] : b.k === 'trade' ? [...b.plus, ...b.minus] : []).join(' ').split(/\s+/).length;
    out.forEach(b => { if (b.t) text(id, b.t); if (b.k === 'trade') { [...b.plus, ...b.minus].forEach(t => text(id, t)); if (!b.plus.length || !b.minus.length) errs.push(`${id}: a trade-off with one side`); } const set = { board: d.boards, guess: d.guess, answer: d.answer, task: d.task, explore: d.explore, fact: d.fact }[b.k]; if (set && !set[b.id]) errs.push(`${id}: no ${b.k} called ${b.id}`); });
    for (const [k, x] of Object.entries(d.fact || {})) { const w = `${id} fact ${k}`; text(w, x.t); text(w, x.p); if (!used('fact').includes(k)) errs.push(`${w}: not used`); if (!meta.src.includes(x.src)) errs.push(`${w}: its source is not in the lesson's list`); if (!x.alt) errs.push(`${w}: no text description`); x.art = (await readFile(join(dir, mod.id, 'art', x.art + '.svg'), 'utf8')).trim(); }
    for (const [i, b] of out.entries()) if (b.k === 'pic') { if (!b.alt || !out[i - 1] || out[i - 1].k !== 'p') errs.push(`${id}: picture ${b.art} needs a description and a paragraph before it`); b.art = (await readFile(join(dir, mod.id, 'art', b.art + '.svg'), 'utf8')).trim(); }
    const rc = out.filter(b => b.k === 'recap'); if (rc.length !== 1 || rc[0].li.length !== 3) errs.push(`${id}: needs one recap with three lines`); else rc[0].li.forEach(t => text(id, t));
    if (!used('trade').length) errs.push(`${id}: no trade-off`); if (!used('task').length) errs.push(`${id}: no task`); if (!used('check').length) errs.push(`${id}: no check`);
    ['In real football', 'Common mistake', 'Watch for this'].forEach(x => { if (!out.some(b => b.lab && b.lab.startsWith(x))) errs.push(`${id}: no "${x}"`); });
    if (words < 450 || words > 1000) errs.push(`${id}: ${words} words of reading`);
    if (!meta.src.length) errs.push(`${id}: no sources`); meta.src.forEach(s => { if (!src[s]) errs.push(`${id}: source ${s}`); });
    const defined = new Set(out.flatMap(b => termsIn(b.t || ''))); meta.terms.forEach(t => { if (!terms[t]) errs.push(`${id}: term ${t}`); else if (terms[t][2] === id && !defined.has(t) && !/\*\*(Space|Numbers)\*\*/.test(out.map(b => b.t).join())) errs.push(`${id}: never introduces ${t}`); });
    Object.entries(d.boards).forEach(([k, b]) => board(`${id} board ${k}`, b)); Object.entries(d.task).forEach(([k, t]) => task(`${id} task ${k}`, t));
    Object.entries(d.explore || {}).forEach(([k, x]) => { board(`${id} ${k}`, x.board); x.opts.forEach((o, n) => plays(`${id} ${k} ${n + 1}`, x.board, o.play)); });
    Object.entries(d.guess).forEach(([k, g]) => { if (!d.boards[g.board]) errs.push(`${id}: guess ${k} board`); g.opts.forEach(o => { if (!d.answer[k][o[0]]) errs.push(`${id}: guess ${k} never answers ${o[0]}`); }); if (!d.answer[k]['']) errs.push(`${id}: guess ${k} has no answer for someone who skipped it`); });
    if (d.check.length < 2 || d.check.length > 4) errs.push(`${id}: ${d.check.length} check questions`); d.check.forEach(q => { q.idea = id; question(`${id} ${q.id}`, q); });
    meta.managers.forEach(m => { if (!MIDS.has(m)) errs.push(`${id}: manager ${m}`); link('m-' + m, id, meta.title); }); meta.articles.forEach(a => { if (!art.C[a]) errs.push(`${id}: article ${a}`); link('c-' + a, id, meta.title); });
    L[id] = { kind: 'lesson', n: `${lev.n}.${num[lev.n] = (num[lev.n] || 0) + 1}`, mod: mod.id, title: meta.title, dek: meta.dek, outcome: meta.outcome, minutes: meta.minutes, terms: meta.terms, managers: meta.managers, articles: meta.articles, src: meta.src, words, body: out, boards: d.boards, guess: d.guess, answer: d.answer, task: d.task, explore: d.explore, fact: d.fact, check: d.check };
  }
  const c = await json(join(dir, mod.id, 'module.json')); c.questions.forEach(q => { question(`${c.id} ${q.id}`, q); q.id = mod.id + '-' + q.id; if (!mod.lessons.includes(q.idea)) errs.push(`${c.id}: idea ${q.idea}`); });
  L[c.id] = { kind: 'check', mod: mod.id, title: c.title, dek: c.dek, done: c.done, qs: c.questions };
}
for (const [k, t] of Object.entries(terms)) { if (!L[t[2]]) errs.push(`term ${k}: no lesson ${t[2]}`); }
L.glossary = { kind: 'glossary', title: 'Glossary', dek: 'Every term in the course, in plain words, with the lesson that teaches it.' };
L.refresher = { kind: 'refresher', title: 'Refresher', dek: 'A few questions on ideas you missed earlier, now that some time has passed.' };
if (errs.length) { console.error(errs.join('\n')); console.error(`\n${errs.length} problems.`); process.exit(1); }
const out = JSON.stringify({ outline: outline.levels, L, terms, src });
await writeFile(join(root, 'data/course.json'), out);
await writeFile(join(root, 'js/course-links.js'), `/* Written by tools/build_course.mjs: which lessons use a manager (m-…) or an article (c-…). */\nexport const LINKS = ${JSON.stringify(links)};\n`);
const les = Object.entries(L).filter(([, l]) => l.kind === 'lesson'); console.log(`Course: ${les.map(([id, l]) => `${id} ${l.words} words`).join(', ')}; ${(out.length / 1024).toFixed(0)} KB.`);
