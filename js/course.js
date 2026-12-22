/* The course: the overview page, the lesson player, part tests and the match plan sheet.
   Loaded only when a course page is opened. The lessons come from data/course.json, built by tools/build_course.mjs. */
import { $, esc, reduce, clamp, eIO, href } from './util.js';
import { inline } from './read.js';
import { start, next, run, frozen, sideOf, posOf, spotFor, parseStep, gap } from './course-core.js';

/* ---------- progress, kept on this device ---------- */
const KEY = 'pt-course';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (_) { return {}; } };
const save = (id, v) => { const p = read(); p[id] = { ...p[id], ...v }; try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (_) { /* private mode: the course still works, it just forgets */ } };
const PASS = .7, PTS = [0, .5, 1];

/* ---------- the board ---------- */
const LINES = '<path class="t-line" d="M0 0H105V68H0ZM52.5 0V68M0 13.84H16.5V54.16H0M105 13.84H88.5V54.16H105M0 24.84H5.5V43.16H0M105 24.84H99.5V43.16H105M16.5 26.7A9.15 9.15 0 0 1 16.5 41.3M88.5 26.7A9.15 9.15 0 0 0 88.5 41.3"/><circle class="t-line" cx="52.5" cy="34" r="9.15"/><path class="t-line cb-goal" d="M0 30.34H-1.8V37.66H0M105 30.34H106.8V37.66H105"/>';
const STRIPES = Array.from({ length: 5 }, (_, i) => `<rect class="t-stripe" x="${i * 21}" y="-4" width="10.5" height="76"/>`).join('');
const f1 = v => v.toFixed(2);
const arrow = ([x1, y1, x2, y2, k]) => {
  const d = Math.hypot(x2 - x1, y2 - y1); if (d < 2.6) return '';
  const u = (x2 - x1) / d, v = (y2 - y1) / d, a = 1.7, b = k === 'shot' ? .3 : 1.9, sx = x1 + u * a, sy = y1 + v * a, ex = x2 - u * b, ey = y2 - v * b, c = k === 'shot' ? 'pass' : k;
  return `<path class="t-a t-${c}" d="M${f1(sx)} ${f1(sy)}L${f1(ex - u)} ${f1(ey - v)}"/><path class="t-h t-${c}" d="M${f1(ex)} ${f1(ey)}L${f1(ex - u * 1.7 - v * .9)} ${f1(ey - v * 1.7 + u * .9)}L${f1(ex - u * 1.7 + v * .9)} ${f1(ey - v * 1.7 - u * .9)}Z"/>`;
};
const ballAt = (b, h) => h == null ? b : [b[0] + (sideOf(h) === 'O' ? -1.5 : 1.5), b[1] + .9];

class Board {
  constructor(el) {
    el.innerHTML = `<svg class="cb-svg" role="img" preserveAspectRatio="xMidYMid slice"><rect class="t-grass" x="-60" y="-60" width="230" height="190"/>${STRIPES}${LINES}<g class="cb-marks"></g><g class="cb-arrows"></g><g class="cb-men"></g><g class="cb-top"></g></svg>`;
    this.svg = el.firstElementChild; this.el = el;
    [this.marks, this.arr, this.men, this.top] = ['marks', 'arrows', 'men', 'top'].map(c => this.svg.querySelector('.cb-' + c));
    this.tok = 0; this.vb = null;
    this.ro = new ResizeObserver(() => { if (this.want) this.look(this.want, true); }); this.ro.observe(el);
  }
  set(sc) {
    this.lab = sc.lab;
    this.men.innerHTML = sc.O.map((_, i) => `<circle class="t-o" data-o="${i}" r="1.55"/>`).join('') + sc.T.map((_, i) => `<g data-t="${i}"><circle class="t-t" r="1.75"/><text class="cb-l" y=".7">${esc(sc.lab[i])}</text></g>`).join('') + '<circle class="t-ball" r=".85"/>';
    this.oEl = [...this.men.querySelectorAll('[data-o]')]; this.tEl = [...this.men.querySelectorAll('[data-t]')]; this.bEl = this.men.lastElementChild;
  }
  draw(T, O, B, lift = 0) {
    O.forEach((p, i) => { this.oEl[i].setAttribute('cx', f1(p[0])); this.oEl[i].setAttribute('cy', f1(p[1])); });
    T.forEach((p, i) => this.tEl[i].setAttribute('transform', `translate(${f1(p[0])} ${f1(p[1])})`));
    this.bEl.setAttribute('cx', f1(B[0])); this.bEl.setAttribute('cy', f1(B[1])); this.bEl.setAttribute('r', f1(.85 + lift * .5));
  }
  show(st) { this.tok++; this.st = st; this.draw(st.T, st.O, ballAt(st.B, st.hold)); this.arr.innerHTML = ''; }
  /* the camera: the full width of the pitch, so nobody is cut off, sliding up and down it to hold the points that matter */
  box(pts) {
    const r = this.el.getBoundingClientRect(), ar = (r.width / r.height) || 1.5, xs = pts.map(p => p[0]), cx = (Math.min(...xs) + Math.max(...xs)) / 2;
    if (this.close) { const [x, y, x1, y1] = this.close, w = Math.max(x1 - x, (y1 - y) * ar), h = w / ar; return [x < 40 ? -3 : 108 - w, (y + y1) / 2 - h / 2, w, h]; }
    const h = 72, w = h * ar;
    return [w >= 110 ? 52.5 - w / 2 : clamp(cx - w / 2, -3, 108 - w), -2, w, h];
  }
  look(pts, now) { this.want = pts; const v = this.box(pts); if (now || !this.vb) { this.vb = v; this.svg.setAttribute('viewBox', v.map(f1).join(' ')); } return v; }
  /* play from the current state through a list of states */
  async play(list, cap, pts) {
    const tok = ++this.tok;
    for (const b of list) {
      const a = this.st; cap(b.cap); this.arr.innerHTML = (b.arrows || []).map(arrow).join('');
      const v0 = this.vb, v1 = this.box(pts), A = ballAt(a.B, a.hold), Z = ballAt(b.B, b.hold), loft = b.ball && b.ball.kind === 'loft';
      if (!reduce) await new Promise(done => {
        const t0 = performance.now(), passMs = b.ball ? clamp(260 + gap(A, Z) * 24, 380, b.ms) : b.ms;
        const f = now => {
          if (this.tok !== tok) return done();
          const u = clamp((now - t0) / b.ms, 0, 1), e = eIO(u), k = clamp((now - t0) / passMs, 0, 1), be = b.ball ? 1 - (1 - k) * (1 - k * .6) : e, m = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
          this.draw(a.T.map((p, i) => m(p, b.T[i], e)), a.O.map((p, i) => m(p, b.O[i], e)), m(A, Z, Math.min(1, be)), loft ? Math.sin(Math.PI * k) * 1.6 : 0);
          this.vb = v0.map((q, i) => q + (v1[i] - q) * e); this.svg.setAttribute('viewBox', this.vb.map(f1).join(' '));
          if (u < 1) requestAnimationFrame(f); else done();
        };
        requestAnimationFrame(f);
      });
      if (this.tok !== tok) return false;
      this.want = pts; this.st = b; this.draw(b.T, b.O, Z);
      await new Promise(r => setTimeout(r, reduce ? 1300 : b.cap ? Math.max(500, b.cap.length * 16) : 200));
      if (this.tok !== tok) return false;
    }
    return true;
  }
  pt(e) { const m = this.svg.getScreenCTM().inverse(); return [e.clientX * m.a + m.e, e.clientY * m.d + m.f]; }
  stop() { this.tok++; this.ro.disconnect(); }
}

/* where an option is aimed, for the A B C marks on the pitch */
function aim(o, st) {
  if (!o.play) return null;
  const s = parseStep(o.play[0]), n = next(st, o.play[0]);
  if (s.ball) return s.ball.to != null && sideOf(s.ball.to) === 'O' ? null : n.B;
  return null;
}
const spanOf = (st, runs) => { const pts = [st.B]; runs.forEach(l => l.forEach(s => { pts.push(s.B); (s.arrows || []).forEach(a => pts.push([a[0], a[1]], [a[2], a[3]])); })); return pts; };

let live = null; /* the board on screen, so leaving the page stops it */
export const leave = () => { if (live) { live.stop(); live = null; } };

const VERDICT = ['This one costs you', 'It works, but there is better', 'Best answer'], VC = ['bad', 'mid', 'good'];
const L3 = 'ABC';

/* ---------- one situation: freeze, decide, see it play, read why ---------- */
function mountScene(host, sc, { first, onAnswer, nextLabel, onNext, A, MG }) {
  leave();
  host.innerHTML = `<div class="cb"><div class="cb-board"></div><p class="cb-cap" aria-live="polite"></p><div class="cb-key" aria-hidden="true"><span class="k-t">You, attacking right</span><span class="k-o">Them</span></div></div>
    <div class="cq"><h2 class="cq-q" tabindex="-1">${esc(sc.q)}</h2><div class="cq-in"></div><div class="cq-fb" aria-live="polite"></div></div>`;
  const b = live = new Board(host.querySelector('.cb-board')), cap = t => { capEl.textContent = t || ''; }, capEl = host.querySelector('.cb-cap'), inp = host.querySelector('.cq-in'), fb = host.querySelector('.cq-fb');
  const st0 = start(sc), fz = frozen(sc);
  b.svg.setAttribute('aria-label', 'Tactics board. ' + sc.q);
  b.set(sc);
  const runsOf = () => sc.place ? sc.place.spots.map(s => run(null, s.play, placed(s.at))) : sc.opts.map(o => run(null, o.play, fz));
  const placed = at => { const w = sc.place.who, st = { ...fz, T: fz.T.map((p, i) => i === w ? at : p) }; if (st.hold === String(w)) st.B = at; return st; };
  b.close = sc.view === 'box' ? [64, -2, 108, 54] : sc.view === 'ownbox' ? [-3, 18, 41, 70] : null;
  const span = spanOf(fz, runsOf().concat(sc.lead ? [run(sc, sc.lead)] : []));
  if (sc.place) span.push(fz.T[sc.place.who], ...sc.place.spots.map(s => s.at));
  let answered = false, tries = 0;
  /* on a phone the board sits above the answers: bring it back into view before anything moves */
  const seeBoard = () => { const t = b.el.getBoundingClientRect().top; if (t < 50) window.scrollBy({ top: t - 66, behavior: reduce ? 'auto' : 'smooth' }); };

  const verdict = (ok, why, again, best) => {
    if (!answered) { answered = true; onAnswer(ok); }
    fb.innerHTML = `<div class="fb ${VC[ok]}"><p class="fb-v">${VERDICT[ok]}</p><p>${inline(why, A, MG)}</p></div><div class="fb-go"><button class="btn solid" data-a="next">${esc(nextLabel)}</button>${again ? '<button class="btn" data-a="replay">Play it again</button>' : ''}${best ? '<button class="btn" data-a="best">Show the best answer</button>' : ''}</div>`;
    fb.querySelector('[data-a=next]').onclick = onNext;
    const r = fb.querySelector('[data-a=replay]'); if (r) r.onclick = again;
    const s = fb.querySelector('[data-a=best]'); if (s) s.onclick = best;
    if (matchMedia('(max-width:900px)').matches) { const q = fb.getBoundingClientRect(); if (q.bottom > innerHeight - 70) window.scrollBy({ top: Math.min(q.bottom - innerHeight + 84, q.top - 80), behavior: reduce ? 'auto' : 'smooth' }); }
  };

  /* ---- choose one of three ---- */
  function choose() {
    const aims = sc.opts.map(o => aim(o, fz));
    inp.innerHTML = `<ul class="copts">${sc.opts.map((o, i) => `<li><button class="copt" data-i="${i}"><span class="cl">${L3[i]}</span><span>${esc(o.t)}</span></button></li>`).join('')}</ul>`;
    const marks = () => { b.marks.innerHTML = aims.map((p, i) => p && !aims.slice(0, i).some(q => q && gap(p, q) < 4) ? `<g class="cm" data-i="${i}" transform="translate(${f1(p[0])} ${f1(p[1])})"><circle r="5.5" class="cm-hit"/><circle r="3.1" class="cm-r"/><g transform="translate(0 ${p[1] < 8 ? 4.6 : -4.6})"><text class="cm-t" y=".95">${L3[i]}</text></g></g>` : '').join(''); };
    const pick = async i => {
      const o = sc.opts[i]; seeBoard();
      inp.querySelectorAll('.copt').forEach((el, k) => { el.classList.toggle('on', k === i); el.setAttribute('aria-pressed', k === i); });
      b.marks.innerHTML = ''; fb.innerHTML = '';
      const go = async () => { b.show(fz); cap(''); return o.play ? b.play(run(null, o.play, fz).slice(1), cap, span) : true; };
      if (!(await go())) return;
      inp.querySelectorAll('.copt')[i].classList.add(VC[o.ok]);
      const bi = sc.opts.findIndex(x => x.ok === 2);
      verdict(o.ok, o.why, o.play ? go : null, o.ok === 2 ? null : () => pick(bi));
    };
    inp.onclick = e => { const x = e.target.closest('.copt'); if (x) pick(+x.dataset.i); };
    b.marks.onclick = e => { const x = e.target.closest('.cm'); if (x) pick(+x.dataset.i); };
    marks();
  }

  /* ---- drag a player into place ---- */
  function place() {
    const pl = sc.place, name = sc.lab[pl.who]; let at = fz.T[pl.who].slice(), moved = false;
    inp.innerHTML = `<p class="chint">Drag the glowing player, or tap the pitch. On a keyboard, use the arrow keys.</p><button class="btn solid" data-a="set" disabled>Put them there</button>`;
    const btn = inp.querySelector('button');
    const ring = () => { b.top.innerHTML = `<g class="cp" tabindex="0" role="button" aria-label="Move the ${esc(name)}. Arrow keys to move, Enter to place." transform="translate(${f1(at[0])} ${f1(at[1])})"><circle r="6.5" class="cm-hit"/><circle r="2.9" class="cp-r"/></g>`; };
    const mv = p => { at = [clamp(p[0], 1, 104), clamp(p[1], 1, 67)]; b.draw(placed(at).T, fz.O, ballAt(placed(at).B, fz.hold)); b.top.firstElementChild.setAttribute('transform', `translate(${f1(at[0])} ${f1(at[1])})`); if (!moved) { moved = true; btn.disabled = false; } };
    let drag = false, on = true;
    ring();
    b.svg.onpointerdown = e => { if (!on) return; const p = b.pt(e); if (!e.target.closest('.cp') && gap(p, at) > 5) return; drag = true; b.svg.setPointerCapture(e.pointerId); e.preventDefault(); };
    b.svg.onpointermove = e => { if (drag) mv(b.pt(e)); };
    b.svg.onpointerup = b.svg.onpointercancel = () => { if (drag) { drag = false; b.skip = true; setTimeout(() => { b.skip = false; }, 60); } };
    b.svg.onclick = e => { if (on && !b.skip) mv(b.pt(e)); };
    b.top.onkeydown = e => { const d = { ArrowUp: [0, -1.5], ArrowDown: [0, 1.5], ArrowLeft: [-1.5, 0], ArrowRight: [1.5, 0] }[e.key]; if (!on) return; if (d) { e.preventDefault(); mv([at[0] + d[0], at[1] + d[1]]); } else if (e.key === 'Enter' && moved) { e.preventDefault(); done(); } };
    const best = pl.spots.find(s => s.ok === 2);
    const reveal = async s => { const f = placed(s.at); b.show(f); cap(''); return b.play(run(null, s.play, f).slice(1), cap, span); };
    async function done() {
      on = false; const s = spotFor(pl, at); tries++;
      if (!s && tries < 2) {
        fb.innerHTML = `<div class="fb mid"><p class="fb-v">Not quite</p><p>${inline(pl.miss.why, A, MG)}</p></div>`; on = true; return;
      }
      b.top.innerHTML = ''; inp.hidden = true;
      if (!s) { b.marks.innerHTML = `<circle class="t-zone" cx="${best.at[0]}" cy="${best.at[1]}" r="${best.r}"/>`; if (!(await reveal(best))) return; verdict(0, `Here is the place that works. ${best.why}`, () => reveal(best)); return; }
      fb.innerHTML = ''; if (!(await reveal(s))) return;
      verdict(s.ok, s.why, () => reveal(s), s.ok === 2 ? null : async () => { b.marks.innerHTML = `<circle class="t-zone" cx="${best.at[0]}" cy="${best.at[1]}" r="${best.r}"/>`; fb.innerHTML = ''; if (await reveal(best)) verdict(2, best.why, () => reveal(best)); });
    }
    btn.onclick = done;
  }

  const ask = () => { b.show(fz); cap(''); if (sc.place) { b.svg.classList.add('cb-drag'); place(); } else choose(); };
  b.show(st0); b.look(span, true);
  if (!first) host.querySelector('.cq-q').focus({ preventScroll: true });
  if (sc.lead) { inp.innerHTML = '<p class="chint">Watch…</p>'; b.play(run(sc, sc.lead).slice(1), cap, span).then(ok => { if (ok) { ask(); inp.insertAdjacentHTML('beforeend', '<button class="clink" data-a="lead">Watch the lead-up again</button>'); inp.querySelector('[data-a=lead]').onclick = async () => { b.marks.innerHTML = b.top.innerHTML = ''; b.show(st0); if (await b.play(run(sc, sc.lead).slice(1), cap, span)) ask(); }; } }); }
  else ask();
}

/* ---------- pages ---------- */
const order = C => C.parts.flatMap(p => [...p.lessons, p.test]);
const isDone = (p, id) => !!(p[id] && p[id].done);
const tick = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10.8l4 4.2L16.2 5"/></svg>';

/* a small still of a lesson's first question */
export function still(sc) {
  const f = frozen(sc), x = clamp(f.B[0] - 36, -2, 35);
  return `<svg viewBox="${f1(x)} 5 74 58" aria-hidden="true"><rect class="t-grass" x="-10" y="-10" width="130" height="90"/>${STRIPES}${LINES}${f.O.map(p => `<circle class="t-o" cx="${f1(p[0])}" cy="${f1(p[1])}" r="1.9"/>`).join('')}${f.T.map(p => `<circle class="t-t" cx="${f1(p[0])}" cy="${f1(p[1])}" r="2.2"/>`).join('')}<circle class="t-ball" cx="${f1(ballAt(f.B, f.hold)[0])}" cy="${f1(ballAt(f.B, f.hold)[1])}" r=".95"/></svg>`;
}

export function renderCourse(C) {
  leave();
  const p = read(), all = order(C), n = all.filter(id => C.L[id].scenes && isDone(p, id)).length, nextId = all.find(id => !isDone(p, id)), nx = nextId && C.L[nextId];
  $('courseBody').innerHTML = `<div class="page-head co-head"><div><h1>The course</h1><p>Thirty short lessons in how football works, in the order a coach would teach them. You get a situation, you make the call, and you see what happens.</p>
      <div class="co-go">${nx ? `<a class="btn solid" href="${href('l-' + nextId)}">${n || Object.keys(p).length ? 'Continue' : 'Start'}: ${esc(nx.name)}</a>` : `<a class="btn solid" href="${href('l-plan-sheet')}">Plan a match</a>`}<span class="co-n">${n ? `${n} of 30 lessons done` : '30 lessons and 6 tests'}</span></div></div></div>
    ${C.parts.map(P => { const d = P.lessons.filter(id => isDone(p, id)).length, t = p[P.test];
      return `<section class="co-part" aria-labelledby="part${P.n}"><header><p class="co-num">Part ${P.n}</p><h2 id="part${P.n}">${esc(P.name)}</h2><p>${esc(P.dek)}</p><p class="co-c">${d} of ${P.lessons.length} done</p></header>
      <ol>${P.lessons.map(id => { const l = C.L[id]; return `<li><a href="${href('l-' + id)}" class="${isDone(p, id) ? 'done' : ''}"><span class="co-th">${still(l.scenes[0])}</span><span class="co-t"><b>${esc(l.name)}</b><span>${esc(l.dek)}</span></span><span class="co-k">${isDone(p, id) ? tick + '<span class="sr">Done</span>' : ''}</span></a></li>`; }).join('')}
      <li class="co-test"><a href="${href('l-' + P.test)}" class="${t && t.done ? 'done' : ''}"><span class="co-t"><b>Test yourself</b><span>${t && t.best != null ? `Best so far: ${t.best} out of ${C.L[P.test].qs.length}` : esc(C.L[P.test].dek)}</span></span><span class="co-k">${t && t.done ? tick + '<span class="sr">Passed</span>' : ''}</span></a></li>${P.n === 6 ? `<li class="co-test"><a href="${href('l-plan-sheet')}"><span class="co-t"><b>Your match plan</b><span>A one-page sheet to fill in for a real opponent.</span></span><span class="co-k"></span></a></li>` : ''}</ol></section>`; }).join('')}
    <p class="co-note">This is a game for learning, not a coaching qualification. It covers tactics only; real courses also teach training, safety and working with people. Every lesson lists the sources it was checked against. The players and moves on the board are examples drawn for the lesson, not real matches.${Object.keys(p).length ? ' Your progress is saved on this device. <button class="clink" id="coReset">Start over</button>' : ''}</p>`;
  const r = $('coReset'); if (r) r.onclick = () => { if (r.dataset.sure) { try { localStorage.removeItem(KEY); } catch (_) { /* nothing saved */ } renderCourse(C); } else { r.dataset.sure = 1; r.textContent = 'Clear all progress? Tap again to confirm'; } };
}

const LABEL = { Principle: 'widely taught', Choice: 'some good coaches do this, others do not', Debated: 'good coaches disagree' };
function crumbs(C, l) { return `<div class="crumbs"><a href="${href('course')}">← The course</a><span class="cl-part">Part ${l.part}: ${esc(C.parts[l.part - 1].name)}</span></div>`; }
const step = (C, id, d) => { const o = order(C); return o[o.indexOf(id) + d]; };

export function renderLesson(C, id, D, A, MG) {
  leave();
  if (id === 'plan-sheet') return renderPlan(C, D);
  const l = C.L[id]; if (l.test) return renderTest(C, id, A, MG);
  const nx = step(C, id, 1), was = isDone(read(), id);
  $('lesson').innerHTML = `${crumbs(C, l)}<header class="cl-head"><p class="cl-n">Lesson ${l.n}</p><h1>${esc(l.name)}</h1><p>${esc(l.dek)}</p></header>
    <ol class="cl-steps" aria-label="Steps in this lesson"><li><button data-s="0">Situation</button></li><li><button data-s="1">What changes</button></li><li><button data-s="2">The idea</button></li></ol>
    <div class="cl-stage" id="clStage"></div>
    <article class="cl-idea" id="clIdea"${was ? '' : ' hidden'}>
      <div class="cl-main"><h2>The idea</h2>${l.idea.map(t => `<p>${inline(t, A, MG)}</p>`).join('')}
        <p class="cl-lab"><b>${l.label}</b> ${LABEL[l.label]}</p>
        <h3>What it costs</h3><p>${inline(l.cost, A, MG)}</p>
        <h3>In real football</h3>${l.real.map(t => `<p>${inline(t, A, MG)}</p>`).join('')}</div>
      <aside><section><h3>Try it</h3><p>${inline(l.task, A, MG)}</p><p><a class="btn" href="${href('builder')}">Open the builder</a></p></section>
        ${l.read ? `<section><h3>Go deeper</h3><p><a href="${href('c-' + l.read)}">Read the full article</a></p></section>` : ''}
        <section class="cl-src"><h3>Sources</h3><ul>${l.src.map(s => `<li><a href="${esc(C.src[s][1])}" target="_blank" rel="noopener">${esc(C.src[s][0])}</a></li>`).join('')}</ul></section></aside>
      <nav class="cl-next"><a class="btn solid" href="${href('l-' + nx)}">Next: ${esc(C.L[nx].name)}</a><a href="${href('course')}">All lessons</a></nav>
    </article>`;
  const tabs = [...$('lesson').querySelectorAll('.cl-steps button')], got = [null, null];
  const mark = k => tabs.forEach((t, i) => { if (i === k) t.setAttribute('aria-current', 'step'); else t.removeAttribute('aria-current'); });
  const idea = () => { mark(2); $('clIdea').hidden = false; $('clIdea').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); if (got[0] != null && got[1] != null) save(id, { done: 1, s: got }); };
  const scene = (k, first) => {
    mark(k);
    mountScene($('clStage'), l.scenes[k], { first, A, MG, onAnswer: ok => { got[k] = ok; tabs[k].classList.add('did'); }, nextLabel: k ? 'Read the idea' : 'Now change one thing', onNext: () => k ? idea() : scene(1) });
    if (!first) { const y = $('clStage').getBoundingClientRect().top; if (y < 60) window.scrollBy({ top: y - 76, behavior: reduce ? 'auto' : 'smooth' }); }
  };
  tabs.forEach((t, i) => { t.onclick = () => i < 2 ? scene(i) : idea(); });
  scene(0, true);
}

function renderTest(C, id, A, MG) {
  const l = C.L[id], N = l.qs.length, got = []; let k = 0;
  $('lesson').innerHTML = `${crumbs(C, l)}<header class="cl-head"><p class="cl-n">Part ${l.part}</p><h1>Test yourself</h1><p>${esc(l.dek)}</p></header><ol class="cl-dots" aria-hidden="true">${l.qs.map(() => '<li></li>').join('')}</ol><div class="cl-stage" id="clStage"></div>`;
  const dots = [...$('lesson').querySelectorAll('.cl-dots li')];
  const ask = first => { dots.forEach((d, i) => d.classList.toggle('on', i === k)); mountScene($('clStage'), l.qs[k], { first, A, MG, onAnswer: ok => { got[k] = ok; dots[k].classList.add(VC[ok]); }, nextLabel: k < N - 1 ? 'Next situation' : 'See how you did', onNext: () => { k++; if (k < N) ask(); else end(); } });
    if (l.qs[k].from) $('clStage').querySelector('.cq').insertAdjacentHTML('afterbegin', `<p class="cq-from">From part ${l.qs[k].from}</p>`); };
  const end = () => {
    leave(); const s = got.reduce((a, g) => a + PTS[g], 0), pass = s / N >= PASS, prev = read()[id] || {};
    save(id, { best: Math.max(prev.best || 0, s), done: pass || prev.done ? 1 : 0 });
    const P = C.parts[l.part - 1], nx = step(C, id, 1);
    $('clStage').innerHTML = `<div class="cl-end"><p class="cl-score"><b>${s}</b> out of ${N}</p><h2 tabindex="-1">${pass ? s === N ? 'Every one of them.' : 'You can read this part of the game.' : 'Not there yet.'}</h2><p>${pass ? 'A best answer counts one, a workable one counts half.' : 'A best answer counts one, a workable one counts half. You need about seven in ten. Go back over a lesson or two and try again.'}</p>
      <div class="fb-go">${pass ? (nx ? `<a class="btn solid" href="${href('l-' + nx)}">Part ${l.part + 1}: ${esc(C.L[nx].name)}</a>` : `<a class="btn solid" href="${href('l-plan-sheet')}">Write your match plan</a>`) : `<a class="btn solid" href="${href('l-' + P.lessons[0])}">Back to the lessons</a>`}<button class="btn" id="clAgain">Take it again</button><a class="btn" href="${href('course')}">All lessons</a></div></div>`;
    $('clAgain').onclick = () => renderTest(C, id, A, MG); $('clStage').querySelector('h2').focus({ preventScroll: true });
  };
  ask(true);
}

/* ---------- the match plan sheet ---------- */
const PLAN = 'pt-match-plan';
const FIELDS = [
  ['The report', [['s1', 'Strength 1, and where you saw it'], ['s2', 'Strength 2'], ['s3', 'Strength 3'], ['w1', 'Weakness 1, and where you saw it'], ['w2', 'Weakness 2'], ['w3', 'Weakness 3']]],
  ['The plan', [['c1', 'Change 1: they do this, so we…'], ['c2', 'Change 2'], ['c3', 'Change 3'], ['behind', 'If we are behind after an hour, we…'], ['ahead', 'If we are ahead after an hour, we…']]],
  ['After the match', [['half', 'What I changed at half-time, and the cause it fixed'], ['keep', 'One thing to keep'], ['change', 'One thing to change'], ['unsure', 'One thing I still do not know']]]
];
function renderPlan(C, D) {
  let v = {}; try { v = JSON.parse(localStorage.getItem(PLAN)) || {}; } catch (_) { /* nothing saved */ }
  const l = { part: 6 };
  $('lesson').innerHTML = `${crumbs(C, l)}<header class="cl-head"><h1>Your match plan</h1><p>Choose an opponent, study their page, and fill in one page. Then play it in the builder and come back for the last part.</p></header>
    <form class="mp" id="mp"><label class="mp-who"><span>Opponent</span><select name="who"><option value="">Choose a manager</option>${D.M.map(m => `<option value="${m.id}"${v.who === m.id ? ' selected' : ''}>${esc(m.name)}</option>`).join('')}</select></label><p class="mp-l" id="mpL"></p>
    ${FIELDS.map(([h, f]) => `<fieldset><legend>${h}</legend>${f.map(([k, t]) => `<label><span>${esc(t)}</span><textarea name="${k}" rows="2">${esc(v[k] || '')}</textarea></label>`).join('')}</fieldset>`).join('')}
    <p class="mp-s">Saved on this device as you type. <button type="button" class="clink" id="mpP">Print it</button></p></form>`;
  const f = $('mp'), links = () => { const m = D.M.find(x => x.id === f.who.value); $('mpL').innerHTML = m ? `<a href="${href('m-' + m.id)}">Study ${esc(m.name)}</a> <a href="${href('builder')}">Open the builder</a>` : ''; };
  f.onsubmit = e => e.preventDefault();
  f.oninput = () => { try { localStorage.setItem(PLAN, JSON.stringify(Object.fromEntries(new FormData(f)))); } catch (_) { /* private mode */ } links(); };
  $('mpP').onclick = () => window.print(); links();
}
