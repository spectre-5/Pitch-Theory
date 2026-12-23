// Plays the course's last match, every way it can go, with the same rules as Build your tactics: npm run course does this before it writes the pages.
// The reader gives three instructions and makes one change after an hour, three options each, so there are 81 matches against each manager.
// Writes content/course/final.json: { a: { "0120": [your chances, their chances, what each instruction was worth (three numbers), the builder's share code] }, b: … }
// The options are in the same order as in questions5.py, and this stops if the answer marked best there isn't best in the match too.
import { readFile, writeFile } from 'node:fs/promises';
import { setFams, setStock, theirProfile, newTactics, myProfile, judge, encode, FORMS } from '../js/tactics.js';

const read = async f => JSON.parse(await readFile(new URL('../' + f, import.meta.url), 'utf8')), D = await read('data/site.json'), Q = await read('content/course/questions5.json');
setFams(D.FAM); setStock(D.OS);
const CASES = {
  a: { id: 'emery', form: '442', roles: { 1: 'over', 4: 'hold', 5: 'wing', 6: 'b2b', 7: 'hold', 8: 'wing', 9: 'run', 10: 'run' }, base: { press: { height: 'mid', how: 'inside', trigger: 'fb' } }, slots: [
    [{ build: { route: 'middle' } }, { build: { route: 'wide' } }, { build: { route: 'long' } }],
    [{ attack: { final: 'through', tempo: 'quick' } }, { attack: { final: 'cross', tempo: 'quick' } }, { attack: { final: 'cutback', tempo: 'patient' } }],
    [{ trans: { win: 'counter' } }, { trans: { win: 'keep' } }, { trans: { win: 'counter' }, block: { shape: 'one' } }],
    [{ block: { compact: 'wide' } }, { block: { compact: 'narrow' } }, { block: { mark: 'man' } }]] },
  b: { id: 'hayes', form: '4231', roles: { 1: 'over', 4: 'over', 5: 'anchor', 6: 'b2b', 7: 'ten', 8: 'wing', 9: 'tm', 10: 'wing' }, base: { press: { height: 'mid', how: 'outside', trigger: 'fb' } }, slots: [
    [{ build: { route: 'long' } }, { build: { route: 'middle' } }, { build: { route: 'wide' } }],
    [{ attack: { final: 'cutback', tempo: 'patient' } }, { attack: { final: 'cross', tempo: 'quick' } }, { attack: { final: 'through', tempo: 'quick' } }],
    [{ block: { compact: 'wide' } }, { block: { compact: 'narrow' } }, { block: { compact: 'narrow', line: 'deep' } }],
    [{ press: { how: 'inside' } }, {}, { press: { height: 'low' } }]] }
};
const out = {}, bad = [], r2 = v => Math.round(v * 100) / 100, N3 = [0, 1, 2];
for (const [k, c] of Object.entries(CASES)) {
  const them = theirProfile(D.M.find(m => m.id === c.id), D.SEQ), set = (T, o) => Object.entries(o).forEach(([p, v]) => Object.assign(T.c[p], v));
  const team = pick => { const T = newTactics(FORMS.findIndex(f => f.k === c.form)); for (const i in c.roles) T.r[i] = c.roles[i]; set(T, c.base); pick.forEach((v, i) => { if (v != null) set(T, c.slots[i][v]); }); return T; };
  const memo = {}, game = pick => memo[pick.join()] ??= judge(myProfile(team(pick)), them), diff = p => { const g = game(p); return g.you - g.them; };
  out[k] = {};
  for (const i of N3) for (const j of N3) for (const l of N3) for (const m of N3) {
    /* the hour before the change, and the half hour after it */
    const p = [i, j, l], one = game([...p, null]), two = game([...p, m]), mean = f => r2((f(one) * 2 + f(two)) / 3);
    const worth = N3.map(s => { const d = N3.filter(x => x !== p[s]).map(x => diff([...p.map((v, q) => q === s ? x : v), null])); return r2(diff([...p, null]) - (d[0] + d[1]) / 2); });
    out[k][[...p, m].join('')] = [mean(g => g.you), mean(g => g.them), ...worth, encode(team([...p, m]))];
  }
  [5, 6, 7, 8].forEach((n, s) => {
    const best = Q.find(q => q.id === n + k).opts.findIndex(o => o[1] === 2), avg = N3.map(x => { const v = Object.entries(out[k]).filter(([key]) => +key[s] === x).map(([, g]) => g[0] - g[1]); return v.reduce((a, b) => a + b) / v.length; });
    if (N3.some(x => x !== best && avg[best] - avg[x] < .01)) bad.push(`${n}${k}: the match says ${avg.map(v => v.toFixed(2)).join(', ')}, and the best answer is number ${best + 1}`);
    if (process.argv.includes('-v')) console.log(n + k, avg.map(v => v.toFixed(2)).join(' '));
  });
}
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
await writeFile(new URL('../content/course/final.json', import.meta.url), JSON.stringify(out));
const d = Object.values(out).flatMap(Object.values).map(g => g[0] - g[1]);
console.log(`The last match: ${d.length} ways to play it, from ${Math.min(...d).toFixed(2)} to +${Math.max(...d).toFixed(2)} in chances.`);
