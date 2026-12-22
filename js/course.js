/* The course: overview, lessons, the module check, the refresher and the glossary. Loaded only when a course page is opened.
   All of the content comes from data/course.json, built from content/course/ by tools/build_course.mjs. */
import { $, esc, reduce, href } from './util.js';
import { inline as rich, slug } from './read.js';
import { start, run, states, spotFor } from './board-core.js';
import { Board, still } from './board.js';
import { fieldArt } from './field-art.js';

/* ---------- progress, kept on this device ---------- */
const KEY = 'pt-learn', DAY = 864e5, WAIT = [3, 10]; /* a missed idea comes back after about three days, then about ten */
const read = () => { let p = {}; try { p = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { /* unreadable: start clean */ } return { done: {}, guess: {}, miss: {}, seen: {}, ...p }; };
const write = fn => { const p = read(); fn(p); try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (_) { /* private mode: the course works, it just forgets */ } };
const missed = idea => write(p => { p.miss[idea] = { due: Date.now() + WAIT[0] * DAY, stage: 0 }; });
const due = () => Object.entries(read().miss).filter(([, m]) => m.due <= Date.now()).map(([id]) => id);

let live = [], C, X; /* boards on the page, the course, and what inline() needs */
export const leave = () => { live.forEach(b => b.stop()); live = []; hideTerm(); };
/* how tall the words above a board are, when they share its page */
const lead = host => { const p = host.closest('.pn')?.previousElementSibling; return p?.matches('.with') ? p.offsetHeight + 28 : 0; };
const board = (host, sc, o) => { const b = new Board(host, sc, { max: phone() ? innerHeight * .34 : Math.max(280, innerHeight - Math.max(395, 430 + lead(host))), ...o }); live.push(b); return b; };
const inline = s => rich(String(s).replace(/(\d)–(\d)/g, '$1\u2060–\u2060$2').replace(/\[\[t:([^|\]]+)\|([^\]]+)\]\]/g, '{{$1|$2}}'), X.A, X.MG).replace(/\{\{([^|}]+)\|([^}]+)\}\}((?:<\/b>)?[.,;:]?)/g, (_, id, t, end) => `<span class="nw"><button type="button" class="term" data-term="${id}" aria-expanded="false">${t}</button>${end.replace('</b>', '')}</span>${end.startsWith('</b>') ? '</b>' : ''}`);
const L3 = 'ABCDE', phone = () => matchMedia('(max-width:900px)').matches, smooth = reduce ? 'auto' : 'smooth';

/* ---------- a term's meaning, on tap ---------- */
let pop = null;
function hideTerm() { if (pop) { pop.by.setAttribute('aria-expanded', 'false'); pop.el.remove(); pop = null; } }
function showTerm(b) {
  const same = pop && pop.by === b; hideTerm(); if (same) return;
  const t = C.terms[b.dataset.term], el = document.createElement('span'); el.className = 'termpop'; el.setAttribute('role', 'status');
  el.innerHTML = `<b>${esc(t[0])}</b> ${esc(t[1])} <a href="${href('l-glossary')}">Glossary</a>`;
  b.parentNode.after(el); b.setAttribute('aria-expanded', 'true'); pop = { by: b, el };
  const box = b.closest('p,li').getBoundingClientRect(), r = b.getBoundingClientRect(); el.style.left = Math.max(0, Math.min(r.left - box.left, box.width - el.offsetWidth)) + 'px'; el.style.top = r.bottom - box.top + 6 + 'px';
}
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.term'); if (b) showTerm(b); else if (pop && !e.target.closest('.termpop')) hideTerm(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && pop) { const b = pop.by; hideTerm(); b.focus(); } });

/* ---------- parts of a lesson ---------- */
const frame = (cls, inner, sc) => `<figure class="cb ${cls || ''}"><div class="cb-board"></div>${inner || ''}<p class="cb-key">${esc((sc && sc.key) || 'Your team attacks this way →')}</p></figure>`;

function legend() {
  const S = (vb, x) => `<svg viewBox="${vb}" aria-hidden="true">${x}</svg>`, ln = (c, d, h) => S('0 0 44 16', `<g class="cb-a a-${c}"><path class="cb-ln" d="${d}"/>${h}</g>`), tri = '<path class="cb-h" d="M42 8L34 3.5L34 12.5Z"/>';
  const I = [[S('0 0 24 24', '<circle class="t-t" cx="12" cy="12" r="10"/><text class="lg-n" x="12" y="16">8</text>'), 'Your team', 'Filled. You always attack to the right.'], [S('0 0 24 24', '<circle class="t-o" cx="12" cy="12" r="9.500"/>'), 'The opponent', 'An empty ring.'], [S('0 0 24 24', '<circle class="t-ball" cx="12" cy="12" r="5"/>'), 'The ball', ''],
    [ln('pass', 'M2 8H34', tri), 'Pass', 'Dashed.'], [ln('run', 'M2 8H34', tri), 'Run without the ball', 'Solid.'], [ln('carry', 'M2 8Q6 0 10 8Q14 16 18 8Q22 0 26 8Q30 16 34 8', tri), 'Dribble', 'Wavy: the ball goes too.'], [ln('press', 'M2 8H41', '<path class="cb-bar" d="M41 2V14"/>'), 'Opponent closing in', 'Ends in a flat bar.'], [S('0 0 44 24', '<rect class="t-zone" x="2" y="2" width="40" height="20"/>'), 'An area to notice', 'Shaded.']];
  return `<ul class="lgnd">${I.map(([s, a, b]) => `<li>${s}<span><b>${a}</b>${b ? ` ${b}` : ''}</span></li>`).join('')}</ul><p class="lgnd-n">Players who are not part of the idea are left off or faded. The small numbers are only names.</p>`;
}

/* a board the reader steps through, one movement at a time */
function stepper(host, sc) {
  const N = sc.steps.length, list = states(sc); let i = 0;
  host.innerHTML = frame('cb-steps', `<div class="cb-side"><ol class="cb-say">${sc.steps.map((s, k) => `<li data-i="${k}"><button type="button">${inline(s.say)}</button></li>`).join('')}</ol><p class="cb-n" aria-live="polite"></p></div>`, sc);
  const b = board(host.querySelector('.cb-board'), sc), li = [...host.querySelectorAll('.cb-say li')], n = host.querySelector('.cb-n');
  const mark = () => { li.forEach((e, k) => { e.classList.toggle('on', k === i); e.classList.toggle('past', k < i); if (k === i) e.setAttribute('aria-current', 'step'); else e.removeAttribute('aria-current'); }); n.innerHTML = `Step ${i + 1} of ${N}<span class="sr">. ${esc(sc.steps[i].say.replace(/\*/g, ''))}</span>`; if (host.moved) host.moved(); };
  const go = k => { const fwd = k === i + 1; i = k; if (fwd) b.to(list[k]); else b.show(list[k]); mark(); };
  /* the page's own Back and Next buttons move the board; false when there is nothing left to show that way */
  host.step = (d, dry) => { if (i + d < 0 || i + d >= N) return false; if (!dry) go(i + d); return true; };
  li.forEach((e, k) => { e.firstChild.onclick = () => go(k); }); mark();
}

/* a first guess: remembered, never marked */
function guess(host, id, g, sc, k, then) {
  const gk = id + ':' + k, zones = !Object.keys(sc.T).length;
  host.innerHTML = frame('cb-guess', '', sc) + `<div class="ask"><h2 class="ask-q">${esc(g.q)}</h2><ul class="aopts">${g.opts.map(([v, t]) => `<li><button type="button" class="opt" data-v="${v}">${esc(t)}</button></li>`).join('')}</ul><p class="ask-n" aria-live="polite"></p></div>`;
  const b = board(host.querySelector('.cb-board'), sc), n = host.querySelector('.ask-n'), bs = [...host.querySelectorAll('.opt')];
  const set = v => { bs.forEach(e => { const on = e.dataset.v === v; e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); }); n.classList.toggle('kept', !!(v && then)); n.innerHTML = !v ? 'Just a guess. Nobody is counting.' : then ? inline(then) : 'Noted. No marks for this one. Read on, and we will come back to it.'; };
  const pick = v => { write(p => { p.guess[gk] = v; }); set(v); document.querySelectorAll(`[data-ans="${gk}"]`).forEach(e => e.fill()); };
  bs.forEach(e => { e.onclick = () => pick(e.dataset.v); }); if (!zones) b.tapPlayers(g.opts.map(o => o[0]).filter(v => sc.T[v]), pick); set(read().guess[gk]);
}

const VERD = ['Not this one', 'A reasonable choice', 'The strongest choice'], VC = ['bad', 'mid', 'good'];
const reason = (ok, why) => `<div class="why ${VC[ok]}"><p class="why-v">${VERD[ok]}</p><p>${inline(why)}</p></div>`;
const seeBoard = el => { const t = el.getBoundingClientRect().top; if (t < 60) window.scrollBy({ top: t - 76, behavior: smooth }); };

/* one question: choose from a list, tap a player, or tap part of the pitch. The first answer is the one that counts; the others can
   then be explored. onDone(ok) is called once. */
function ask(host, q, { onDone, more, label }) {
  const zone = !!q.right, tap = q.type === 'tap', bd = q.board;
  host.innerHTML = `${bd ? frame(zone ? 'cb-zone' : '', '<p class="cb-cap" aria-live="polite"></p>', bd) : ''}<div class="ask">${label ? `<p class="ask-l">${label}</p>` : ''}<h3 class="ask-q" tabindex="-1">${esc(q.q)}</h3>${zone || tap ? `<p class="ask-n">${zone ? esc(q.say || 'Tap a part of the pitch.') : 'Tap a player on the board, or choose below.'}</p>` : ''}
    ${zone ? '' : `<ul class="aopts${tap ? ' row' : ''}">${q.opts.map((o, i) => `<li><button type="button" class="opt" data-i="${i}">${tap ? 'Player ' + esc(bd.T[o.on][2]) : `<span class="ol">${L3[i]}</span><span>${esc(o[0])}</span>`}</button></li>`).join('')}</ul>`}<div class="ask-w" aria-live="polite"></div><div class="ask-m"></div></div>`;
  const w = host.querySelector('.ask-w'), m = host.querySelector('.ask-m'), cap = host.querySelector('.cb-cap'), say = t => { if (cap) cap.innerHTML = t ? inline(t) : ''; }, b = bd && board(host.querySelector('.cb-board'), bd), st0 = bd && start(bd);
  let first = true, busy = 0;
  const settle = (ok, why) => { w.innerHTML = reason(ok, why) + (first && ok < 2 && !zone ? '<p class="ask-n">Tap any other answer to see how that would have gone.</p>' : ''); if (first) { first = false; onDone(ok); more(m, ok); } else if (zone && ok === 2) more(m, ok); if (phone()) { const r = w.getBoundingClientRect(); if (r.bottom > innerHeight - 150) window.scrollBy({ top: Math.min(r.bottom - innerHeight + 170, r.top - 80), behavior: smooth }); } };
  if (zone) {
    b.tapZones(async c => {
      const r = q.right[c], me = ++busy, ok = r ? r[0] : 0; b.gh.querySelectorAll('.good,.mid,.bad').forEach(e => { e.classList.remove('good', 'mid', 'bad'); }); b.markCell(c, VC[ok]); b.show(st0); say('');
      if (r && r[2]) { seeBoard(b.host); if (!(await b.play(run(null, r[2], st0).slice(1), say)) || me !== busy) return; }
      const why = r ? r[1] : q.wrong[c] || q.wrong[''];
      settle(ok, why); if (ok < 2) w.insertAdjacentHTML('beforeend', '<p class="ask-n">Try another part of the pitch.</p>');
    }); return;
  }
  const bs = [...host.querySelectorAll('.opt')];
  const pick = async i => {
    const o = q.opts[i], ok = tap ? o.ok : o[1], me = ++busy;
    bs.forEach((e, k) => { e.classList.toggle('on', k === i); e.setAttribute('aria-pressed', k === i); });
    if (tap) { b.show(st0); say(''); w.innerHTML = ''; if (o.play) { b.gh.classList.add('off'); seeBoard(b.host); const fin = await b.play(run(null, o.play, st0).slice(1), say); if (me !== busy) return; b.gh.classList.remove('off'); if (!fin) return; } }
    bs[i].classList.add(VC[ok]); settle(ok, tap ? o.why : o[2]);
  };
  bs.forEach((e, i) => { e.onclick = () => pick(i); }); if (tap) b.tapPlayers(q.opts.map(o => o.on), v => pick(q.opts.findIndex(o => o.on === v)));
}
const nextBtn = (host, t, fn) => { host.innerHTML = `<button type="button" class="btn solid" data-next>${esc(t)}</button>`; host.firstChild.onclick = fn; };

/* a series of questions in one place */
function series(host, qs, { label, onEach, end }) {
  /* inside a lesson the page's own main button moves the questions on; `on` is what it should do next */
  let k = 0; const got = [], tell = (on, over) => { host.on = on; host.over = over; if (host.moved) host.moved(); };
  const show = focus => { const q = qs[k]; ask(host, q, { label: label(k), onDone: ok => { got[k] = ok; onEach(q, ok); }, more: (m) => { const t = k < qs.length - 1 ? 'Next question' : 'Finish', fn = () => { tell(null, k === qs.length - 1); k++; live = live.filter(b => { if (host.contains(b.host)) { b.stop(); return false; } return true; }); if (k < qs.length) { show(true); } else end(got); }; nextBtn(m, t, fn); tell({ t, fn }); } }); if (focus) { host.querySelector('.ask-q').focus({ preventScroll: true }); const t = host.getBoundingClientRect().top; if (t < 60 || t > innerHeight * .5) window.scrollBy({ top: t - 84, behavior: smooth }); } };
  tell(null, false); show(false);
}

function dragTask(host, t) {
  host.innerHTML = frame('', '<p class="cb-cap" aria-live="polite"></p>', t.board) + `<div class="ask"><h3 class="ask-q">${esc(t.q)}</h3><p class="ask-n">Drag the ringed player, or tap the grass. On a keyboard, use the arrow keys.</p><div class="ask-m"><button type="button" class="btn solid" disabled>Stand here</button></div><div class="ask-w" aria-live="polite"></div></div>`;
  const b = board(host.querySelector('.cb-board'), t.board), go = host.querySelector('.ask-m button'), w = host.querySelector('.ask-w'), cap = host.querySelector('.cb-cap'), say = s => { cap.innerHTML = s ? inline(s) : ''; }, st0 = start(t.board);
  const d = b.drag(t.who, () => { go.disabled = false; }), placed = at => ({ ...st0, P: { ...st0.P, [t.who]: { ...st0.P[t.who], p: at } } });
  const again = () => { b.show(placed(d.at)); say(''); w.innerHTML = ''; go.parentNode.hidden = false; go.disabled = true; d.resume(); };
  const reveal = async (s, at) => { const f = placed(at || s.at); b.show(f); w.innerHTML = ''; say(''); if (s.play) { seeBoard(b.host); if (!(await b.play(run(null, s.play, f).slice(1), say))) return; } w.innerHTML = reason(s.ok, s.why) + `<div class="ask-m"><button type="button" class="btn" data-a="again">Try another place</button>${s.ok < 2 ? '<button type="button" class="btn" data-a="best">Show me the strongest one</button>' : ''}</div>`; w.querySelector('[data-a=again]').onclick = again; const x = w.querySelector('[data-a=best]'); if (x) x.onclick = () => { const z = t.spots.find(s => s.ok === 2); reveal(z); }; };
  const place = () => { const s = spotFor(t.spots, d.at); if (!s) { w.innerHTML = `<div class="why mid"><p class="why-v">Not quite</p><p>${inline(t.miss)}</p></div>`; return; } d.stop(); go.parentNode.hidden = true; reveal(s, d.at); };
  go.onclick = place; b.gh.addEventListener('keydown', e => { if (e.key === 'Enter' && !go.disabled) { e.preventDefault(); place(); } });
}

/* change one thing and watch what follows; nothing here is right or wrong */
function explore(host, x) {
  host.innerHTML = frame('', '<p class="cb-cap" aria-live="polite"></p>', x.board) + `<div class="ask"><h3 class="ask-q">${esc(x.q)}</h3><ul class="aopts row">${x.opts.map((o, i) => `<li><button type="button" class="opt" data-i="${i}">${esc(o.t)}</button></li>`).join('')}</ul><p class="ask-n" aria-live="polite">Try all ${['', '', 'two', 'three', 'four'][x.opts.length]}.</p></div>`;
  const b = board(host.querySelector('.cb-board'), x.board), cap = host.querySelector('.cb-cap'), n = host.querySelector('.ask-n'), bs = [...host.querySelectorAll('.opt')], st0 = start(x.board), seen = new Set();
  bs.forEach((e, i) => { e.onclick = async () => { bs.forEach((z, k) => { z.classList.toggle('on', k === i); z.setAttribute('aria-pressed', k === i); }); b.show(st0); seeBoard(b.host); seen.add(i); if (await b.play(run(null, x.opts[i].play, st0).slice(1), t => { cap.innerHTML = inline(t); })) { e.classList.add('seen'); n.textContent = seen.size === bs.length ? x.done : `${bs.length - seen.size} left to try.`; } }; });
}

/* ---------- pages ---------- */
const mods = () => C.outline.flatMap(l => (l.modules || []).filter(m => m.lessons).map(m => ({ ...m, lev: l })));
const order = () => mods().flatMap(m => [...m.lessons, m.check]);
const tick = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.8l4 4.2L16.2 5"/></svg>';
/* the check, the refresher and the glossary: one sheet on the same artwork as the lessons */
const sheet = (host, title, dek, html, seed) => { host.innerHTML = `<div class="lx cx-page" data-at="page"><canvas class="lx-bg" aria-hidden="true"></canvas><div class="lx-sheet"><header class="cx-head"><a href="${href('course')}">← All lessons</a><h1>${esc(title)}</h1><p>${esc(dek)}</p></header>${html}</div></div>`; live.push({ host, stop: fieldArt(host.querySelector('.lx-bg'), seed) }); };

export function renderCourse(course) {
  C = course; leave();
  const p = read(), all = order(), n = all.filter(id => p.done[id]).length, nx = all.find(id => !p.done[id]), d = due();
  const cta = nx ? `<a class="btn solid" href="${href('l-' + nx)}">${n ? 'Continue' : 'Start'}: ${esc(C.L[nx].title)}</a>` : '<span class="co-n">You have finished everything written so far.</span>';
  const up = C.L[nx || all[0]], show = up.boards ? up : C.L[all[0]], thumb = l => still(l.boards.thumb || Object.values(l.boards)[0]);
  $('courseBody').innerHTML = `<div class="lx cx-home" data-at="start"><canvas class="lx-bg" aria-hidden="true"></canvas><div class="lx-wrap"><div class="lx-main"><div class="lx-sheet"><header class="lx-cover"><div><h1>The course</h1><p class="lx-dek">Learn to read a football match from the beginning. Each lesson is a short read with a board you can step through, then one decision to make and a quick check.</p></div><div class="lx-art" aria-hidden="true">${thumb(show)}</div></header><div class="lx-ctl">${cta}<a href="${href('l-glossary')}">Glossary</a></div></div></div></div></div><div class="lx cx-body"><div class="cx-in">
    ${d.length ? `<p class="co-due"><b>${d.length === 1 ? 'One idea is' : d.length + ' ideas are'} worth another look.</b> You missed ${d.length === 1 ? 'it' : 'them'} a few days ago. <a href="${href('l-refresher')}">Take the refresher</a></p>` : ''}
    ${C.outline.filter(lev => lev.modules).map(lev => `<section class="co-part" aria-labelledby="lev${lev.n}"><header><p class="co-num">Level ${lev.n}</p><h2 id="lev${lev.n}">${esc(lev.name)}</h2><p>${esc(lev.dek)}</p></header><div class="co-mods">${lev.modules.map(m => m.lessons ? `<div class="co-mod"><h3>${esc(m.name)}</h3><ol>${m.lessons.map(id => { const l = C.L[id]; return `<li><a href="${href('l-' + id)}"><span class="co-th">${thumb(l)}</span><span class="co-t"><b>${esc(l.title)}</b><span>${esc(l.dek)}</span></span><span class="co-k">${p.done[id] ? tick + '<span class="sr">Done</span>' : `<span class="co-min">${l.minutes} min</span>`}</span></a></li>`; }).join('')}<li class="co-test"><a href="${href('l-' + m.check)}"><span class="co-t"><b>${esc(C.L[m.check].title)}</b><span>${esc(C.L[m.check].dek)}</span></span><span class="co-k">${p.done[m.check] ? tick + '<span class="sr">Done</span>' : ''}</span></a></li></ol></div>` : `<div class="co-mod soon"><h3>${esc(m.name)}</h3><p>Not written yet: ${m.soon.map(esc).join(', ')}.</p></div>`).join('')}</div></section>`).join('')}
    <section class="co-part co-later"><header><h2>Still to come</h2></header><ol>${C.outline.filter(lev => !lev.modules).map(lev => `<li><b>Level ${lev.n}: ${esc(lev.name)}</b><span>${esc(lev.dek)}</span></li>`).join('')}</ol></section>
    <p class="co-note">This course teaches tactics to fans. It is not a coaching qualification. Moves on the boards are examples drawn for the lesson, not real matches. Every lesson lists its sources.${n || Object.keys(p.guess).length ? ' Your progress is saved in this browser. <button class="clink" id="coReset">Start over</button>' : ''}</p></div></div>`;
  live.push({ host: $('courseBody'), stop: fieldArt($('courseBody').querySelector('.lx-bg'), 4) });
  const r = $('coReset'); if (r) r.onclick = () => { if (r.dataset.sure) { try { localStorage.removeItem(KEY); } catch (_) { /* nothing saved */ } renderCourse(C); } else { r.dataset.sure = 1; r.textContent = 'Clear all progress? Tap again to confirm'; } };
}

export function renderLesson(course, id, D, A, MG) {
  C = course; X = { A, MG }; leave();
  const l = C.L[id]; if (l.kind === 'glossary') return renderGlossary(); if (l.kind === 'check') return renderCheck(id, l); if (l.kind === 'refresher') return renderRefresher();
  const lev = mods().find(m => m.id === l.mod), all = order(), nx = all[all.indexOf(id) + 1];
  const txt = b => b.k === 'h' ? `${b.lab ? `<p class="lab ${/^In real/.test(b.lab) ? 'real' : /mistake/.test(b.lab) ? 'miss' : ''}">${esc(b.lab)}</p>` : ''}<h2>${esc(b.t)}</h2>` : b.k === 'p' ? `<p>${inline(b.t)}</p>` : b.k === 'legend' ? legend() : `<p class="recall" data-ans="${id}:${b.id}" data-b="${b.id}"></p>`;
  const side = (t, x) => `<section><h3>${t}</h3><ul>${x.map(t => `<li>${inline(t)}</li>`).join('')}</ul></section>`;
  /* the lesson is a row of panels: a run of text, or one thing to look at or do. Each layout arranges the same panels. */
  const pan = [], secs = [], told = new Set(); let run = null, sec = -1;
  const add = (k, html) => { pan.push({ k, sec, html }); };
  /* a long passage becomes several panels: a new one for each idea in bold, and whenever about a hundred words have gone by */
  const KEYW = /^\*\*(?:\[\[t:[^|]+\|)?([^*\]]+?)(?:\]\])?\*\*/, words = t => t.split(/\s+/).length; let n = 0, head = null, after = ''; /* what the lesson says once a guess is made */
  l.body.forEach((b, i) => {
    if (b.k === 'p' && i && l.body[i - 1].k === 'guess') { after = b.t; return; }
    if (b.k === 'h') { secs.push(b.t); sec = secs.length - 1; add('text', ''); run = pan[pan.length - 1]; run.h = head = txt(b); n = 0; return; }
    if (['p', 'legend', 'answer'].includes(b.k)) {
      const key = b.k === 'p' && b.t.match(KEYW), w = b.k === 'p' ? words(b.t) : 40;
      if (run && run.html && (key || n + w > 105)) run = null;
      if (!run) { add('text', ''); run = pan[pan.length - 1]; n = 0; if (head) { run.again = !key; run.key = !!key; run.h = key ? `<h2>${esc(key[1])}</h2>` : head; } }
      if (b.t) for (const [, k] of b.t.matchAll(/\[\[t:([^|\]]+)\|/g)) if (l.terms.includes(k) && !told.has(k)) { told.add(k); (run.words = run.words || []).push(k); }
      run.html += txt(b); n += w; return;
    }
    if (b.k === 'pic') { run.pic = `<div class="pn-p" role="img" aria-label="${esc(b.alt)}">${b.art}</div>`; return; }
    run = null;
    if (b.k === 'fact') { const x = l.fact[b.id]; add('fact', `<div class="fact"><div class="fact-a" role="img" aria-label="${esc(x.alt)}">${x.art}</div><div class="fact-t"><p class="fact-l">Fun fact</p><h2>${esc(x.t)}</h2><p>${esc(x.p)}</p></div></div>`); }
    else if (b.k === 'trade') add('trade', `<div class="trade">${side('What it gives you', b.plus)}${side('What it costs', b.minus)}</div>`);
    else if (b.k === 'recap') add('recap', `<div class="recap"><h2>If you remember three things</h2><ol>${b.li.map(t => `<li>${inline(t)}</li>`).join('')}</ol></div>`);
    else add(b.k, `<div class="blk b-${b.k}" data-k="${b.k}" data-b="${b.id || ''}"></div>`);
  });
  pan.forEach(p => { p.say = p.k === 'text' && !p.pic && !p.words && !/lgnd|recall/.test(p.html) && p.html.replace(/<[^>]+>/g, '').length < 260; });
  /* one page for each panel, except that a line or two of text shares a page with the thing it introduces */
  const pages = pan.reduce((a, p, i) => { const t = pan[i - 1], last = a[a.length - 1]; if (i && last.length < 2 && t.k === 'text' && !t.pic && (!p.pic || p.key) && !t.words && t.html.length < 460 && !/lgnd|recall/.test(t.html) && (p.k === 'text' ? p.key && t.h && !t.again && !t.key : p.k !== 'recap' && (p.k !== 'fact' || t.again))) { t.with = true; if (p.k === 'text') t.lead = true; last.push(i); } else a.push([i]); return a; }, []);
  const tops = []; pages.forEach((g, i) => { const k = pan[g[g.length - 1]].sec; if (!tops.length || tops[tops.length - 1].k !== k) tops.push({ k, t: k < 0 ? 'First thought' : secs[k], at: i, n: 0 }); tops[tops.length - 1].n++; });
  const more = [...l.managers.map(m => [href('m-' + m), MG[m].name, 'Manager']), ...l.articles.map(a => [href('c-' + a), A.C[a].name, 'Article']), [href('builder'), 'Tactic builder', 'Try it yourself']];
  const cover = Object.values(l.boards).find(b => b.steps && Object.keys(b.T).length > 1) || l.boards.thumb || Object.values(l.boards)[0];
  const wbox = p => p.words ? `<div class="words"><h3>${p.words.length > 1 ? 'New words' : 'New word'}</h3><dl>${p.words.map(k => `<div><dt>${esc(C.terms[k][0])}</dt><dd>${esc(C.terms[k][1])}</dd></div>`).join('')}</dl></div>` : '';
  $('lesson').innerHTML = `<div class="lx" data-at="start"><canvas class="lx-bg" aria-hidden="true"></canvas><div class="lx-wrap">
    <nav class="lx-side" id="lxSide" aria-label="In this lesson"><a href="${href('course')}">← All lessons</a><h2>${esc(l.title)}</h2>
      <ol class="lx-toc">${tops.map((t, i) => `<li><button type="button" data-i="${i}"><i aria-hidden="true"></i><span>${esc(t.t)}</span></button></li>`).join('')}</ol></nav>
    <div class="lx-main"><div class="lx-bar"><button type="button" class="lx-list" aria-expanded="false" aria-controls="lxSide">Contents</button><div class="lx-prog" aria-hidden="true">${tops.map(t => `<i style="flex-grow:${t.n}"></i>`).join('')}</div></div>
    <div class="lx-sheet">
    <header class="lx-cover"><div><h1>${esc(l.title)}</h1><p class="lx-dek">${esc(l.dek)}</p><p class="lx-out"><b>What you will be able to do</b>${esc(l.outcome[0].toUpperCase() + l.outcome.slice(1))}.</p><p class="lx-lev">About ${l.minutes} minutes. Level ${lev.lev.n}: ${esc(lev.lev.name)}</p></div><div class="lx-art" aria-hidden="true"></div></header>
    <article class="cl-body"><p class="lx-now"></p>${pan.map(p => `<div class="pn pn-${p.k}${p.with ? ' with' : ''}${p.lead ? ' lead' : ''}${p.pic ? ' pics' : ''}${p.say && !p.with ? ' say' : ''}${p.again ? ' again' : ''}" hidden>${p.h ? `<div class="pn-h">${p.h}</div>` : ''}${p.k === 'text' ? `<div class="pn-t">${p.html}</div>` : p.html}${p.pic || ''}${wbox(p)}</div>`).join('')}</article>
    <footer class="lx-foot"><h2 class="lx-fin">Full time</h2><div class="lx-fb"><div class="cl-next" id="clNext"></div>
      <section class="lx-more"><h2>See it on the rest of the site</h2><ul>${more.map(([u, t, k]) => `<li><a href="${u}"><span>${k}</span><b>${esc(t)}</b></a></li>`).join('')}</ul></section>
      <section class="lx-src"><h2>Sources</h2><ol>${l.src.map(s => `<li><a href="${esc(C.src[s][1])}" target="_blank" rel="noopener">${esc(C.src[s][0])}</a></li>`).join('')}</ol></section></div></footer>
    <div class="lx-ctl"><button type="button" class="btn" data-a="pback">Back</button><p class="lx-pg"></p><button type="button" class="btn solid" data-a="pnext">Continue</button></div></div></div></div></div>`;
  $('lesson').querySelectorAll('[data-ans]').forEach(e => { e.fill = () => { e.innerHTML = inline(l.answer[e.dataset.b][read().guess[e.dataset.ans] || '']); }; e.fill(); });
  const end = got => { const box = $('clNext'), t = C.L[nx], miss = got ? got.filter(v => v < 2).length : 0; box.innerHTML = `${got ? `<p>${miss ? `Lesson done. ${miss === 1 ? 'One question' : miss + ' questions'} caught you out, so this idea will come back in a few days.` : 'Lesson done, and every answer was the strongest one.'}</p>` : ''}<a class="btn solid" href="${href('l-' + nx)}">Next: ${esc(t.title)}</a><a href="${href('course')}">All lessons</a>`; };
  $('lesson').querySelectorAll('.blk').forEach(e => {
    const k = e.dataset.k, b = e.dataset.b;
    if (k === 'board') stepper(e, l.boards[b]); else if (k === 'guess') guess(e, id, l.guess[b], l.boards[l.guess[b].board], b, after); else if (k === 'explore') explore(e, l.explore[b]);
    else if (k === 'task') { const t = l.task[b]; if (t.type === 'drag') dragTask(e, t); else if (t.type === 'tap') ask(e, t, { onDone: () => {}, more: () => {} }); else series(e, t.rounds, { label: i => `Call ${i + 1} of ${t.rounds.length}`, onEach: () => {}, end: () => { e.innerHTML = '<div class="ask"><p class="why-v">You can read the map.</p><p>From now on, the lessons will use these names without stopping to explain them.</p><div class="ask-m"><button type="button" class="btn">Do it again</button></div></div>'; e.querySelector('button').onclick = () => renderBlockAgain(e, t); } }); }
    else if (k === 'check') series(e, l.check, { label: i => `Question ${i + 1} of ${l.check.length}`, onEach: (q, ok) => { write(p => { p.seen[q.id] = 1; }); if (ok < 2) missed(id); }, end: got => { write(p => { p.done[id] = Date.now(); }); const s = got.filter(v => v === 2).length; e.innerHTML = `<div class="ask"><p class="why-v">${s} of ${got.length}${s === got.length ? '. You have got this.' : ''}</p>${s < got.length ? '<p>Worth reading the part you missed once more while it is fresh.</p>' : ''}</div>`; end(got); } });
  });
  end(null);
  live.push({ host: $('lesson'), stop: fieldArt($('lesson').querySelector('.lx-bg'), all.indexOf(id) + 1) });
  /* the cover plays one move from the lesson, once */
  const art = $('lesson').querySelector('.lx-art'), show = new Board(art, cover, { max: phone() ? innerHeight * .3 : innerHeight * .46 }); live.push(show); art.querySelectorAll('[role]').forEach(e => e.removeAttribute('role'));
  if (cover.steps && !reduce) setTimeout(() => { if (live.includes(show)) show.play(states(cover).slice(1), () => {}); }, 900);
  paged(id, pan, pages, tops);
}

/* one page at a time. The bar above has a piece for each topic, and it fills as the topic's pages go by. */
function paged(id, pan, pages, tops) {
  const root = $('lesson').firstElementChild, body = root.querySelector('.cl-body'), ps = [...body.querySelectorAll('.pn')], bs = [...root.querySelectorAll('.lx-toc button')], pg = root.querySelector('.lx-pg'), list = root.querySelector('.lx-list'), now = root.querySelector('.lx-now'), [bk, nx] = root.querySelectorAll('.lx-ctl button'), N = pages.length; let i = -1;
  const kept = () => { const p = read(); return p.done[id] ? 0 : (p.at || {})[id] || 0; };
  const steps = () => { const e = body.querySelector('.pn-board:not([hidden]) .blk'); return i >= 0 && i < N && e && e.step ? e : null; }, asked = () => i >= 0 && i < N ? [...body.querySelectorAll('.pn:not([hidden]) .blk')].find(e => 'on' in e) : null, label = () => { const e = steps(), q = asked(); return q ? q.on ? q.on.t : q.over ? 'Continue' : 'Skip the questions' : e && e.step(1, true) ? 'Next step' : 'Continue'; };
  body.querySelectorAll('.blk').forEach(e => { e.moved = () => { nx.textContent = label(); }; });
  const open = v => { root.classList.toggle('open', v); list.setAttribute('aria-expanded', v); }; list.onclick = () => open(!root.classList.contains('open'));
  const go = (k, quiet) => {
    i = k; const on = pages[i] || [], first = i < 0, end = i >= N; root.dataset.at = first ? 'start' : end ? 'end' : pan[on[on.length - 1]].k; root.classList.toggle('named', on.some(n => pan[n].h && !pan[n].again && !pan[n].key)); body.classList.toggle('show', on.length > 0); body.classList.toggle('two', on.some(n => pan[n].with)); ps.forEach((p, n) => { p.hidden = !on.includes(n); });
    const T = tops.filter(t => t.at <= i).length - 1; root.querySelectorAll('.lx-prog i').forEach((e, n) => e.style.setProperty('--p', Math.max(0, Math.min(1, (i - tops[n].at + 1) / tops[n].n)))); open(false);
    bs.forEach((b, n) => { const past = n < T || end; b.classList.toggle('past', past); b.firstChild.innerHTML = past ? tick : ''; if (n === T && !end) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); now.textContent = first || end ? '' : tops[T].t; pg.textContent = first || end ? '' : `Page ${i + 1} of ${N}`;
    const back = first && kept() > 0; bk.hidden = first && !back; nx.hidden = end; bk.textContent = back ? 'Start again' : 'Back'; nx.textContent = !first ? label() : back ? 'Carry on where you stopped' : 'Start the lesson';
    if (quiet) return;
    if (!first && !end) write(p => { p.at = { ...p.at, [id]: i }; });
    hideTerm(); window.scrollTo(0, 0);
    const h = first ? root.querySelector('h1') : end ? root.querySelector('.lx-fin') : ps[on[0]].querySelector('h2,h3') || body; h.tabIndex = -1; h.focus({ preventScroll: true });
  };
  bk.onclick = () => { const e = steps(); if (!e || !e.step(-1)) go(i < 0 ? 0 : i - 1); }; nx.onclick = () => { const e = steps(), q = asked(); if (q && q.on) q.on.fn(); else if (!e || !e.step(1)) go(i < 0 ? kept() : i + 1); };
  root.querySelectorAll('.lx-toc button').forEach(b => { b.onclick = () => go(tops[+b.dataset.i].at); });
  const key = e => { if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !['ArrowRight', 'ArrowLeft'].includes(e.key) || (e.target.closest && e.target.closest('.cb-svg,input'))) return; const b = e.key === 'ArrowRight' ? nx : i > -1 ? bk : nx; if (!b.hidden) { e.preventDefault(); b.click(); } };
  document.addEventListener('keydown', key); live.push({ host: root, stop: () => document.removeEventListener('keydown', key) }); go(-1, true);
}
const renderBlockAgain = (e, t) => series(e, t.rounds, { label: i => `Call ${i + 1} of ${t.rounds.length}`, onEach: () => {}, end: () => { e.innerHTML = '<div class="ask"><p class="why-v">You can read the map.</p></div>'; } });

function renderCheck(id, l) {
  const bad = new Set();
  sheet($('lesson'), l.title, l.dek, '<div class="cl-body show"><div class="blk" id="clQ"></div></div>', order().indexOf(id) + 1);
  series($('clQ'), l.qs, { label: i => `${i + 1} of ${l.qs.length}`, onEach: (q, ok) => { write(p => { p.seen[q.id] = 1; }); if (ok < 2) { bad.add(q.idea); missed(q.idea); } }, end: got => {
    write(p => { p.done[id] = Date.now(); }); const s = got.filter(v => v === 2).length;
    $('clQ').innerHTML = `<div class="ask"><h2 class="cl-endh" tabindex="-1">${s} of ${got.length}</h2><p>${bad.size ? 'These are worth another read. They will also come back in a few days.' : esc(l.done || 'You remembered all of it.')}</p>${bad.size ? `<ul>${[...bad].map(i => `<li><a href="${href('l-' + i)}">${esc(C.L[i].title)}</a></li>`).join('')}</ul>` : ''}<div class="ask-m"><a class="btn solid" href="${href('course')}">Back to the course</a><button type="button" class="btn">Take it again</button></div></div>`;
    $('clQ').querySelector('button').onclick = () => renderCheck(id, l); $('clQ').querySelector('h2').focus({ preventScroll: true }); $('clQ').scrollIntoView({ block: 'center', behavior: smooth });
  } });
}

/* missed ideas, a few days later: a question on the same idea, one not seen yet if there is one */
function renderRefresher() {
  const ids = due(), p = read(), pool = Object.values(C.L).flatMap(l => l.check || l.qs || []);
  sheet($('lesson'), 'Refresher', ids.length ? 'Ideas you missed a few days ago, in different pictures.' : 'Nothing is due. When you miss a question, its idea comes back here a few days later.', `<div class="cl-body show"><div class="blk" id="clQ">${ids.length ? '' : `<p><a class="btn solid" href="${href('course')}">Back to the course</a></p>`}</div></div>`, 2);
  if (!ids.length) return;
  const qs = ids.map(i => { const a = pool.filter(q => q.idea === i), last = (p.miss[i] || {}).last; return a.find(q => !p.seen[q.id]) || a.find(q => q.id !== last) || a[0]; });
  series($('clQ'), qs, { label: i => `${i + 1} of ${qs.length}`, onEach: (q, ok) => write(s => { const m = s.miss[q.idea]; s.seen[q.id] = 1; if (ok < 2) s.miss[q.idea] = { due: Date.now() + WAIT[0] * DAY, stage: 0, last: q.id }; else if (m.stage >= WAIT.length - 1) delete s.miss[q.idea]; else s.miss[q.idea] = { due: Date.now() + WAIT[m.stage + 1] * DAY, stage: m.stage + 1, last: q.id }; }), end: got => { const s = got.filter(v => v === 2).length; $('clQ').innerHTML = `<div class="ask"><h2 class="cl-endh" tabindex="-1">${s} of ${got.length}</h2><p>${s === got.length ? 'Good. You will see these once more in about ten days, unless this was that time.' : 'The ones you missed will come back in a few days.'}</p><div class="ask-m"><a class="btn solid" href="${href('course')}">Back to the course</a></div></div>`; } });
}

function renderGlossary() {
  const T = Object.entries(C.terms).sort((a, b) => a[1][0].localeCompare(b[1][0]));
  sheet($('lesson'), 'Glossary', C.L.glossary.dek, `<div class="gl"><label class="gl-f"><span>Search the terms</span><input type="search" id="glQ" autocomplete="off"></label><p class="gl-n" id="glN" aria-live="polite"></p><dl>${T.map(([id, [n, d, les, x = {}]]) => `<div data-s="${esc([n, d, x.also || ''].join(' ').toLowerCase())}" id="t-${id}"><dt>${esc(n)}</dt><dd><p>${esc(d)}</p>${x.also ? `<p class="gl-a">Also called: ${esc(x.also)}</p>` : ''}${x.note ? `<p class="gl-a">${esc(x.note)}</p>` : ''}<p><a href="${href('l-' + les)}">Lesson: ${esc(C.L[les].title)}</a></p></dd></div>`).join('')}</dl></div>`, 4);
  const q = $('glQ'), rows = [...$('lesson').querySelectorAll('.gl dl>div')];
  q.oninput = () => { const v = q.value.trim().toLowerCase(); let n = 0; rows.forEach(r => { const on = !v || r.dataset.s.includes(v); r.hidden = !on; n += on; }); $('glN').textContent = v ? (n ? `${n} ${n === 1 ? 'term' : 'terms'}` : 'No term matches. Try a shorter word.') : ''; };
}
