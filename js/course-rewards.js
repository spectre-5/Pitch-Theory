/* The five extras that the course's badges open: Mystery Manager, Ball Hidden, The Repair Shop, Tied Hands and Manager No. 37.
   js/course.js loads this on their pages and hands over the board and the helpers (kit). What each page needs comes with the page
   (tools/build_rewards.mjs and content/course/repair.py write it). What the reader has done is kept in pt-rewards, in this browser. */
import { setFams, setStock, theirProfile, myProfile, judge, encode, decode, summary, newTactics, setForm, myRaw, roleOpts, slots, FORMS, INSTR, buildShape, attackShape, pressShape, blockShape } from './tactics.js';
import { buildReplay } from './replay.js';
import { fingerprints, AXES } from './style.js';

const KEY = 'pt-rewards', LIVE = 'pitch-theory.spectre-dev-9.workers.dev';
const INFO = {
  ball: [1, 'Ball Hidden', 'Seven real goals with the ball taken out. The players still know where it is. Do you?'],
  repair: [2, 'The Repair Shop', 'Six teams, and each one has somebody standing in the wrong place. Find them, then move them.'],
  tied: [3, 'Tied Hands', 'Six matches against real managers. In every one there’s something you’re not allowed to do.'],
  mystery: [4, 'Mystery Manager', 'You get the shape and nothing else. Whose team is it?'],
  me: [5, 'Manager No.\u00a037', 'There are thirty-six managers on this site. This page is for the next one.']
};
let K, H, data, memory = {};
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || memory; } catch { return memory; } };
const save = f => { memory = load(); f(memory); try { localStorage.setItem(KEY, JSON.stringify(memory)); } catch { /* private window: it lasts until the page is closed */ } };
const badges = () => { try { return JSON.parse(localStorage.getItem('pt-learn'))?.badges || {}; } catch { return {}; } };
const $ = s => H.querySelector(s), $$ = s => [...H.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches, wait = ms => new Promise(r => setTimeout(r, reduce ? Math.min(ms, 60) : ms));
let shown = false, boards = [];
/* draw a page; the heading takes the focus, except on the first one */
function page(html) { boards.forEach(b => b.stop()); boards = []; H.innerHTML = html; const h = $('h1,h2'); if (shown && h) { h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo(0, 0); } shown = true; }
const board = (host, sc, max) => { const b = new K.Board(host, sc, { max }); boards.push(b); return b; };
const tall = () => innerWidth <= 760 ? innerHeight * .42 : 470;
const mixed = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const intro = (k, extra = '') => `<div class="t-in r-in"><div><h1>${INFO[k][1]}</h1><p>${INFO[k][2]}</p>${extra}</div><div class="bdg">${K.Badges.badge(INFO[k][0] - 1, 0, 'small')}</div></div>`;
const back = '<button type="button" class="r-back">← All of them</button>';

export async function open(k, kit) {
  K = kit; H = document.querySelector('.test'); data = kit.data; const [n, name, what] = INFO[k], shared = k === 'me' && location.hash.length > 3;
  /* on the previews, ?badges=all opens everything so that it can be tried without earning the badges first */
  let all = false; if (location.hostname !== LIVE) try { if (new URLSearchParams(location.search).get('badges') === 'all') sessionStorage.setItem('pt-try', '1'); all = !!sessionStorage.getItem('pt-try'); } catch { /* no storage, no shortcut */ }
  if (!badges()[n] && !all && !shared) {
    page(`<div class="sheet"><div class="t-in"><div><h1>${name}</h1><p>${what}</p><p>It opens with the ${K.Badges.NAME[n - 1]} badge, which you earn at the end of Level ${n}.</p><a class="big" href="/course/level-${n}-challenge/">Go to the Level ${n} challenge</a></div><div class="bdg off">${K.Badges.badge(n - 1, 0, 'small')}</div></div></div>`); return;
  }
  if (k === 'tied' || k === 'me') { const D = await fetch('/data/site.json').then(r => r.json()); setFams(D.FAM); setStock(D.OS); data.D = D; }
  ({ ball: ballHome, repair: repairHome, tied: tiedHome, mystery: mysteryHome, me: meHome })[k]();
}

/* ---------- Mystery Manager ---------- */
const LOOKS = [['Attack', 'With the ball, near your goal'], ['Build-up', 'With the ball, near their own goal'], ['Press', 'Without the ball, high up'], ['Block', 'Without the ball, sitting in']];
const pts = s => s.split(' ').map(p => p.split(',').map(Number));
const LEFT = ['', 'One guess', 'Two guesses', 'Three guesses'];
function mysteryHome() {
  const M = data.mystery, named = load().named || [], left = M.filter(m => !named.includes(m.id));
  page(`<div class="sheet">${intro('mystery', `<p>You see the same eleven players in four moments of a match. Name the manager in four guesses. After each wrong one, you find out what it has in common with the right one.</p><button type="button" class="big">${named.length ? 'Next one' : 'Show me the first one'}</button>${named.length ? `<p class="r-count">You’ve named ${named.length} of ${M.length}.</p>` : ''}`)}
  ${named.length ? `<ul class="r-names">${named.map(i => M.find(m => m.id === i)).filter(Boolean).map(m => `<li><a href="/managers/${m.id}/">${K.esc(m.name)}</a></li>`).join('')}</ul>` : ''}</div>`);
  $('.big').onclick = () => mystery(mixed((left.length ? left : M).filter(m => m.id !== mysteryHome.last))[0] || left[0]);
}
function mystery(m) {
  mysteryHome.last = m.id;
  const M = data.mystery, lab = data.labs[m.fam][1], tried = []; let look = 0, over = false, tok = 0;
  const T = Object.fromEntries(pts(m.p[0]).map((p, i) => ['t' + i, [p[0], p[1], lab[i]]]));
  page(`<div class="sheet"><div class="t-top"><button type="button" class="r-back">← Mystery Manager</button><span class="r-left">Four guesses left</span></div>
  <h2>Whose team is this?</h2><div class="r-tabs" role="group" aria-label="Moment of the match">${LOOKS.map(([t], i) => `<button type="button" data-l="${i}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
  <div class="r-bd"></div><p class="t-key"></p><p class="r-clue" hidden></p><div class="r-log" aria-live="polite"></div><div class="r-pick"></div></div>`);
  const b = board($('.r-bd'), { alt: '', view: [0, 0, 105, 68], T, O: {}, ball: null }, tall());
  const say = () => { const P = pts(m.p[look]); $('.t-key').textContent = `${LOOKS[look][1]}. They attack this way →`; b.svg.setAttribute('aria-label', `Tactics board, ${LOOKS[look][0].toLowerCase()}. ` + P.map((p, i) => `${lab[i]} ${Math.round(p[0])} metres from their own goal and ${Math.round(p[1])} metres from the left touchline`).join('; ') + '.'); };
  const show = i => { const from = pts(m.p[look]), to = pts(m.p[i]); look = i; say(); $$('[data-l]').forEach(e => e.setAttribute('aria-pressed', +e.dataset.l === i));
    const id = ++tok, t0 = performance.now(), go = now => { if (id !== tok || !b.host.isConnected) return; const u = reduce ? 1 : Math.min(1, (now - t0) / 900), e = u * u * (3 - 2 * u); to.forEach((p, j) => { const q = [from[j][0] + (p[0] - from[j][0]) * e, from[j][1] + (p[1] - from[j][1]) * e]; b.st.P['t' + j].p = q; b.at('t' + j, q); }); if (u < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); };
  say(); $('.r-tabs').onclick = e => { const x = e.target.closest('[data-l]'); if (x && +x.dataset.l !== look) show(+x.dataset.l); }; $('.r-back').onclick = mysteryHome;
  /* a name can still be right if it agrees with everything the wrong guesses told you */
  const can = x => tried.every(g => g.id !== x.id && ['school', 'fam', 'legend'].every(k => (g[k] === m[k]) === (g[k] === x[k])));
  const list = () => { $('.r-pick').innerHTML = Object.entries(data.schools).map(([k, t]) => `<fieldset><legend>${t}</legend><div>${M.filter(x => x.school === k).map(x => `<button type="button" data-m="${x.id}"${can(x) ? '' : ' disabled'}>${K.esc(x.name)}</button>`).join('')}</div></fieldset>`).join(''); };
  list();
  $('.r-pick').onclick = e => {
    const x = e.target.closest('[data-m]'); if (!x || over) return; const g = M.find(q => q.id === x.dataset.m);
    if (g.id === m.id) return end(true); tried.push(g); if (tried.length === 4) return end(false);
    const yes = (ok, a, c) => `<li class="${ok ? 'y' : 'n'}">${ok ? a : c}</li>`;
    $('.r-log').insertAdjacentHTML('afterbegin', `<div><b>Not ${K.esc(g.name)}</b><ul>${yes(g.school === m.school, 'Same way of playing', 'A different way of playing')}${yes(g.fam === m.fam, `Also ${data.labs[g.fam][0]}`, `Not ${data.labs[g.fam][0]}`)}${yes(g.legend === m.legend, g.legend ? 'Also from the past' : 'Also from today', g.legend ? 'Not from the past' : 'Not from today')}</ul></div>`);
    $('.r-left').textContent = LEFT[4 - tried.length] + ' left'; if (tried.length === 2) { $('.r-clue').hidden = false; $('.r-clue').innerHTML = `<b>A clue in words.</b> ${K.esc(m.clue)}`; }
    list(); const y = $('.r-log').getBoundingClientRect().top; if (y < 70 || y > innerHeight * .6) scrollBy({ top: y - innerHeight * .3, behavior: reduce ? 'auto' : 'smooth' }); $('.r-pick button:not(:disabled)')?.focus({ preventScroll: true });
  };
  function end(ok) {
    over = true; if (ok) save(p => { p.named = [...new Set([...(p.named || []), m.id])]; }); const n = (load().named || []).length;
    $('.r-left').textContent = ok ? `You’ve named ${n} of ${M.length}` : ''; $('h2').textContent = ok ? `Yes. It’s ${m.name}.` : `It was ${m.name}.`; $('.r-log').innerHTML = ''; $('.r-clue').hidden = true;
    const t = tried.length, words = () => { $('.t-key').textContent = m.t[look]; };
    $('.r-pick').innerHTML = `<div class="t-why${ok ? '' : ' n'}"><b>${K.esc(m.ver)}</b><p>${ok ? ['First guess. Did you see the shirt numbers?', 'Second guess. That’s very quick.', 'Three guesses. That’s good scouting.', 'The last guess is as good as the first.'][t] : 'Four guesses gone, and they’ll come round again. Go through the four moments once more, now that you know who it is.'}</p><p>${K.esc(m.clue)}</p></div><p class="r-two"><button type="button" class="big">Another one</button> <a href="/managers/${m.id}/">Read about ${K.esc(m.name)}</a></p>`;
    words(); $('.r-tabs').addEventListener('click', words); $('.big').onclick = () => { const left = M.filter(x => !(load().named || []).includes(x.id) && x.id !== m.id); mystery(mixed(left.length ? left : M)[0]); };
    const h = $('h2'); h.tabIndex = -1; h.focus({ preventScroll: true }); scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }
}

/* ---------- Ball Hidden ---------- */
const gapOf = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
function ballHome() {
  const f = load().ball || {};
  page(`<div class="sheet">${intro('ball', '<p>The move plays, and then it stops. Tap the player who has the ball. Look at which way everybody is running, and who has three people worried about them. If you’re wrong, you get a hint and another go.</p>')}
  <div class="r-cards">${data.ball.map((g, i) => `<button type="button" data-g="${i}"><b>${K.esc(g.title)}</b><span>${K.esc(g.sub)}</span><i>${g.id in f ? `Found ${f[g.id]} of ${g.stops.length}` : `${g.stops.length} stops`}</i></button>`).join('')}</div>
  <p class="t-key">These are real goals. The positions come from match data: everybody near the ball is where they really were. Players far from the ball are often out of the picture, so where they stand is an estimate.</p></div>`);
  $('.r-cards').onclick = e => { const x = e.target.closest('[data-g]'); if (x) ballGame(+x.dataset.g); };
}
function ballGame(n) {
  const g = data.ball[n], R = buildReplay(g), x0 = Math.max(0, Math.min(...g.B.map(b => b[0])) - 24), F0 = R.at(0), P = (F, s) => F[s].map(p => [Math.max(0, Math.min(105, p.x)), Math.max(0, Math.min(68, p.y))]);
  const T = Object.fromEntries(P(F0, 'T').map((p, i) => ['t' + i, [...p, g.labels[i]]])), O = Object.fromEntries(P(F0, 'O').map((p, i) => ['o' + i, [...p, '']]));
  page(`<div class="sheet"><div class="t-top">${back}<span class="t-pips" role="img" aria-label="${g.stops.length} stops">${g.stops.map(() => '<i></i>').join('')}</span></div><h2>${K.esc(g.title)}</h2><p class="r-sub">${K.esc(g.before)} They’re the green ones, and they attack this way →</p>
  <div class="r-bd"></div><p class="t-say" aria-live="polite"></p><div class="t-ids"></div><div class="t-out" aria-live="polite"></div></div>`);
  $('.r-back').onclick = ballHome;
  const b = board($('.r-bd'), { alt: 'A real move without the ball. The attacking team is green.', view: [x0, 0, 105, 68], T, O, ball: null }, tall()), say = t => { $('.t-say').textContent = t; }, here = () => b.host.isConnected;
  let now = [0, false]; const draw = (t, ball) => { now = [t, ball]; const F = R.at(t); for (const s of ['T', 'O']) P(F, s).forEach((p, i) => { const id = s.toLowerCase() + i; b.st.P[id].p = p; b.at(id, p); }); b.setBall(ball ? [F.B.x, F.B.y] : null); trail(t, 1.2); };
  /* a short tail behind every player, so a frozen picture still says who is running where */
  const trail = (t, back) => { const Q = [3, 2, 1, 0].map(k => R.at(Math.max(0, t - back * k / 3))); b.gg.innerHTML = ['T', 'O'].map(s => Q[0][s].map((_, i) => `<path class="r-tail r-${s}" d="M${Q.map(F => F[s][i].x.toFixed(1) + ' ' + F[s][i].y.toFixed(1)).join('L')}"/>`).join('')).join(''); };
  const play = (a, z, ball, rate = 1) => new Promise(done => { if (reduce) { draw(z, ball); return done(here()); } const t0 = performance.now(), go = now => { if (!here()) return done(false); const t = Math.min(z, a + (now - t0) / 1000 * rate); draw(t, ball); if (t < z) requestAnimationFrame(go); else done(true); }; requestAnimationFrame(go); });
  /* the attackers lie on top, so nobody you can tap is covered; and a change of size draws the same moment again */
  F0.T.forEach((_, i) => b.gm.insertBefore(b.el['t' + i], b.ball)); b.place = () => draw(...now);
  const found = []; draw(0); say('Watch…');
  (async () => { await wait(1300); for (let i = 0; i < g.stops.length; i++) { if (!await play(i ? g.stops[i - 1].t : 0, g.stops[i].t, false)) return; if (await ask(i) === null) return; } finish(); })();
  function ask(i) {
    const s = g.stops[i], F = R.at(s.t), was = R.at(Math.max(0, s.t - 1.5)), me = F.T[s.i], pip = $$('.t-pips i')[i]; let tries = 0; pip.className = 'now'; say('Who has the ball?');
    return new Promise(done => {
      const ids = F.T.map((_, k) => k).filter(k => k && F.T[k].x > x0), box = $('.t-ids'), out = $('.t-out'), from = i ? g.stops[i - 1].t : 0;
      ids.sort((a, c) => F.T[a].y - F.T[c].y);
      /* two players with the same label are told apart by side */
      const nameOf = k => { const same = ids.filter(q => g.labels[q] === g.labels[k]), w = same.indexOf(k); return (same.length < 2 ? '' : w === 0 ? 'Left ' : w === same.length - 1 ? 'Right ' : 'Middle ') + g.labels[k]; };
      box.innerHTML = `${ids.map(k => `<button type="button" data-t="${k}">${nameOf(k)}</button>`).join('')}<button type="button" class="r-again">Watch that again</button>`;
      const near = F.O.map(o => gapOf(o, me)).sort((a, c) => a - c), run = F.O.filter((o, k) => gapOf(was.O[k], me) - gapOf(o, me) > 2).length;
      const why = () => `The nearest defender is ${Math.round(near[0])} metres away${run > 1 ? `, and ${run} of their players have been running towards this spot` : near[2] < 9 ? ', and two more are close by' : '. Nobody is close, so there’s time to look up'}.`;
      const mark = (k, c) => b.gh.querySelector(`[data-k="t${k}"]`)?.classList.add(c);
      const pick = k => {
        const d = gapOf(F.T[k], me), ok = k === s.i; tries++;
        if (!ok && tries === 1) { mark(k, 'no'); box.querySelector(`[data-t="${k}"]`).disabled = true; const dx = me.x - F.T[k].x, dy = me.y - F.T[k].y;
          say(`${d < 12 ? 'Very close.' : d < 25 ? 'Not far.' : 'No, a long way off.'} It’s further ${Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'up the pitch' : 'back') : dy < 0 ? 'to the left, at the top of the picture' : 'to the right, at the bottom of the picture'}. One more go.`); return; }
        b.clear(); found.push(ok); pip.className = ok ? 'y' : 'n'; draw(s.t, true); box.innerHTML = ''; say('');
        out.innerHTML = `<div class="t-why${ok ? '' : ' n'}"><b>${ok ? 'Yes, there it is.' : `It was the ${g.labels[s.i]}.`}</b><p>${why()}</p></div><button type="button" class="big">${i === g.stops.length - 1 ? 'Now watch it with the ball' : 'Play on'}</button>`;
        const nx = out.querySelector('.big'); nx.onclick = () => { out.innerHTML = ''; say('Watch…'); done(true); }; nx.focus({ preventScroll: true }); K.reach(nx, out);
      };
      const arm = () => b.tapPlayers(ids.map(k => 't' + k), id => pick(+id.slice(1))); arm();
      box.onclick = async e => { const t = e.target.closest('[data-t]'); if (t && !t.disabled) return pick(+t.dataset.t); const a = e.target.closest('.r-again'); if (!a) return; box.querySelectorAll('button').forEach(x => { x.classList.toggle('was', x.disabled); x.disabled = true; }); b.clear(); if (!await play(Math.max(from, s.t - 5), s.t, false)) return done(null); box.querySelectorAll('button').forEach(x => { x.disabled = x.classList.contains('was'); }); arm(); };
    });
  }
  async function finish() {
    const got = found.filter(Boolean).length; save(p => { p.ball = { ...p.ball, [g.id]: Math.max(got, p.ball?.[g.id] || 0) }; });
    if (!await play(0, g.dur, true)) return; await wait(500); if (!here()) return;
    say(''); $('.t-out').innerHTML = `<div class="t-why"><b>Goal.</b><p>${K.esc(g.note)}</p><p>${got === g.stops.length ? 'You found the ball every time, without seeing it once.' : got ? `You found it ${got === 1 ? 'once' : 'twice'} out of ${g.stops.length}.` : 'You didn’t find it this time. Watch it again, and look at the defenders instead of the attackers.'}</p></div><p class="r-two"><button type="button" class="big">${n + 1 < data.ball.length ? 'Next goal' : 'Back to the goals'}</button> <button type="button" class="r-re">Watch it again</button></p>`;
    $('.big').onclick = () => n + 1 < data.ball.length ? ballGame(n + 1) : ballHome(); $('.r-re').onclick = async e => { const x = e.target; x.disabled = true; await play(0, g.dur, true); x.disabled = false; }; K.reach($('.big'), $('.t-out'));
  }
}

/* ---------- The Repair Shop ---------- */
function repairHome() {
  const done = load().repair || {}, J = data.repair.filter(q => q.name);
  page(`<div class="sheet">${intro('repair', '<p>Watch what goes wrong, tap the player who could have stopped it, and put them where they should have been. You can try as often as you like.</p>')}
  <div class="r-cards">${J.map((q, i) => `<button type="button" data-g="${i}"><b>${K.esc(q.name)}</b><span>${K.esc(q.wrong)}</span><i>${done[i + 1] ? 'Fixed' : 'Broken'}</i></button>`).join('')}</div></div>`);
  $('.r-cards').onclick = e => { const x = e.target.closest('[data-g]'); if (x) repair(+x.dataset.g); };
}
function repair(n) {
  const [a, d] = [data.repair[2 * n], data.repair[2 * n + 1]], total = data.repair.length / 2, sc = a.board;
  page(`<div class="sheet"><div class="t-top">${back}<span>Job ${n + 1} of ${total}</span></div><div class="t-q"><h2>${K.esc(a.name)}</h2><div class="t-bd"><div></div><p class="t-key">${K.esc(sc.key || 'You are green, and you attack this way →')}</p><p class="t-say" aria-live="polite"></p><button type="button" class="r-re">Watch again</button></div><div class="t-a"><p class="r-ask">${K.esc(a.wrong)}</p><div class="t-ch"></div><div class="t-out" aria-live="polite"></div></div></div></div>`);
  $('.r-back').onclick = repairHome;
  const b = board($('.t-bd').firstElementChild, sc, tall()), cap = t => { $('.t-say').textContent = t; }, box = $('.t-ch'), out = $('.t-out'), re = $('.r-re'); let step = 0;
  const show = async () => { re.disabled = true; b.clear(); b.show(K.start(sc)); cap('Watch…'); await wait(900); if (!b.host.isConnected) return false; const ok = await b.play(K.run(sc, a.watch).slice(1), cap); if (b.host.isConnected) re.disabled = false; return ok && b.host.isConnected; };
  re.onclick = async () => { const s = step; if (await show()) (s === 2 ? move : find)(); };
  show().then(ok => ok && find());
  const nope = t => { out.innerHTML = `<div class="t-why n"><b>Not quite.</b><p>${K.esc(t)}</p></div>`; };
  function find() {
    step = 1; $('.r-ask').textContent = a.q; box.innerHTML = `<p class="t-hint">Tap the player on the board, or choose here.</p><div class="t-ids">${a.opts.map(o => `<button type="button" data-t="${o.on}">${K.esc(sc.T[o.on][2])}</button>`).join('')}</div>`;
    const pick = id => { const o = a.opts.find(x => x.on === id); if (o.ok !== 2) { box.querySelector(`[data-t="${id}"]`).disabled = true; b.gh.querySelector(`[data-k="${id}"]`)?.classList.add('no'); return nope(o.why); } b.clear(); re.hidden = true; box.innerHTML = ''; out.innerHTML = `<div class="t-why"><b>That’s the one.</b><p>${K.esc(o.why)}</p></div><button type="button" class="big">Now fix it</button>`; const x = out.querySelector('.big'); x.onclick = move; x.focus({ preventScroll: true }); K.reach(x, out); };
    b.tapPlayers(a.opts.map(o => o.on), pick); box.onclick = e => { const x = e.target.closest('[data-t]'); if (x && !x.disabled) pick(x.dataset.t); };
  }
  function move() {
    step = 2; re.hidden = true; out.innerHTML = ''; b.show(K.start(sc)); cap(''); $('.r-ask').textContent = d.q; const who = sc.T[d.who][2];
    box.innerHTML = `<p class="t-hint">Drag the ${K.esc(who)}, tap where they should go, or use the arrow keys.</p><div class="t-ids"><button type="button" disabled>Put them here</button></div>`;
    const go = box.querySelector('button'), drag = b.drag(d.who, () => { go.disabled = false; });
    b.host.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
    go.onclick = async () => { const s = K.spotFor(d.spots, drag.at); if (!s || s.ok !== 2) return nope(s ? s.why : d.miss); drag.stop(); box.innerHTML = ''; const at = b.st;
      save(p => { p.repair = { ...p.repair, [n + 1]: 1 }; });
      out.innerHTML = `<div class="t-why"><b>Fixed.</b><p>${K.esc(s.why)}</p><p>${K.esc(a.done)}</p></div><button type="button" class="big">${n + 1 < total ? 'Next team' : 'Back to the shop'}</button>`; const x = out.querySelector('.big'); x.onclick = () => n + 1 < total ? repair(n + 1) : repairHome(); x.focus({ preventScroll: true }); K.reach(x, out);
      const list = K.run(null, s.play || d.spots.find(q => q.ok === 2).play, at).slice(1), run = async () => { await wait(700); if (b.host.isConnected) await b.play(list, cap); };
      re.hidden = false; re.textContent = 'Watch the repair'; re.onclick = async () => { re.disabled = true; b.show(at); await run(); re.disabled = false; }; re.disabled = true; await run(); re.disabled = false; };
  }
}

/* ---------- Tied Hands ---------- */
const PICKS = ['build.route', 'attack.final', 'attack.tempo', 'press.height', 'press.how', 'block.line', 'block.compact', 'trans.lose', 'trans.win'], instr = k => INSTR.find(i => i.ph + '.' + i.id === k);
/* two teams with these chances: how often each one wins, if every chance is its own throw of the dice */
function odds(a, b) { const P = x => { const o = [Math.exp(-x)]; for (let k = 1; k < 9; k++) o.push(o[k - 1] * x / k); return o; }, A = P(a), B = P(b); let w = 0, d = 0; A.forEach((p, i) => B.forEach((q, j) => { if (i > j) w += p * q; else if (i === j) d += p * q; })); w = Math.round(w * 100); d = Math.round(d * 100); return [w, d, 100 - w - d]; }
function tiedHome() {
  const won = load().tied || {};
  page(`<div class="sheet">${intro('tied', '<p>Choose a shape and a plan, and see what the ninety minutes look like. Beating them means making clearly better chances than they do. Change as much as you like and play it again.</p>')}
  <div class="r-cards">${data.tied.map((x, i) => `<button type="button" data-g="${i}"><b>${K.esc(x.name)}</b><span>${K.esc(x.rule)}</span><i>${won[x.id] ? 'Beaten' : K.esc(x.ver)}</i></button>`).join('')}</div>
  <p class="t-key">The result comes from the same rules as <a href="/build-your-tactics/">Build your tactics</a>. It judges the plan, not the players.</p></div>`);
  $('.r-cards').onclick = e => { const x = e.target.closest('[data-g]'); if (x) tied(+x.dataset.g); };
}
function tied(n) {
  const x = data.tied[n], m = data.D.M.find(q => q.id === x.id), them = theirProfile(m, data.D.SEQ), T = decode(x.start), ban = (k, v) => (x.no[k] || []).includes(v);
  page(`<div class="sheet"><div class="t-top">${back}<span>Match ${n + 1} of ${data.tied.length}</span></div><h2>${K.esc(x.name)}, ${K.esc(x.ver)}</h2>
  <div class="r-rule"><b>${K.esc(x.rule)}.</b> ${K.esc(x.why)}</div>
  <div class="r-tied"><div class="r-scout"><h3>What you know about them</h3><p>${K.esc(m.idea)}</p><p><b>Good at:</b> ${K.esc(m.str)}</p><p><b>Trouble with:</b> ${K.esc(m.weak)}</p><p><a href="/managers/${x.id}/" target="_blank" rel="noopener">The whole story, in a new tab</a></p></div><div><div class="r-bd"></div><p class="t-key">How they defend, with a ${K.esc(x.form)}. They attack this way →</p></div></div>
  <h3>Your plan</h3><div class="r-plan"></div><button type="button" class="big r-go">Play the match</button><div class="t-out" aria-live="polite"></div></div>`);
  $('.r-back').onclick = tiedHome; const lab = data.D.FAM[m.fam].lab;
  board($('.r-bd'), { alt: `The shape ${x.name}’s team defends in, a ${x.form}.`, view: [0, 0, 80, 68], T: Object.fromEntries(pts(m.ph.block.p).map((p, i) => ['t' + i, [...p, lab[i]]])), O: {}, ball: null }, innerWidth <= 760 ? innerHeight * .34 : 330);
  const group = (k, t, os, now) => `<fieldset><legend>${t}</legend><div>${os.map(([v, l, no]) => `<label${no ? ' class="no"' : ''}><input type="radio" name="${k}" value="${v}"${String(v) === String(now) ? ' checked' : ''}${no ? ' disabled' : ''}><span>${K.esc(l)}${no ? '<i class="r-sr"> (not allowed)</i>' : ''}</span></label>`).join('')}</div></fieldset>`;
  const form = () => { const st = slots(FORMS[T.f].k).filter(s => s.t === 'st');
    $('.r-plan').innerHTML = group('f', 'Formation', FORMS.map((f, i) => [i, f.name]), T.f) + st.map((s, i) => group('st' + s.i, st.length > 1 ? ['First striker', 'Second striker'][i] : 'Your striker', roleOpts(T, s.i).map(o => [o.v, o.t]), T.r[s.i])).join('') + PICKS.map(k => { const q = instr(k), [p, i] = k.split('.'); return group(k, q.t, q.o.map(o => [o.v, o.t, ban(k, o.v)]), T.c[p][i]); }).join(''); };
  form();
  $('.r-plan').onchange = e => { const { name: k, value: v } = e.target; if (k === 'f') { setForm(T, +v); form(); $(`[name=f][value="${v}"]`).focus({ preventScroll: true }); } else if (k.startsWith('st')) T.r[+k.slice(2)] = v; else { const [p, i] = k.split('.'); T.c[p][i] = v; } $('.t-out').classList.add('old'); };
  $('.r-go').onclick = () => {
    const g = judge(myProfile(T), them), o = odds(g.you, g.them), win = g.r === 'w', parts = Object.values(g.part), few = (k, c) => [...new Set(parts.flatMap(p => p[k].slice(0, 1)).concat(parts.flatMap(p => p[k].slice(1))))].slice(0, c), first = win && !(load().tied || {})[x.id];
    if (win) save(p => { p.tied = { ...p.tied, [x.id]: encode(T) }; });
    const li = a => a.length ? `<ul>${a.map(t => `<li>${K.esc(t)}</li>`).join('')}</ul>` : '<p>Not much, this time.</p>', out = $('.t-out'); out.classList.remove('old');
    out.innerHTML = `<div class="t-why${win ? '' : ' n'}"><b>${win ? 'You beat them.' : g.r === 'd' ? 'Too close to call.' : 'They had the better of it.'}</b><p>You make chances worth ${g.you.toFixed(2)} goals, and they make ${g.them.toFixed(2)}. Play it a hundred times and you’d win about ${o[0]}, draw ${o[1]} and lose ${o[2]}.</p></div>
    <div class="t-two r-why"><div><h3>What worked for you</h3>${li(few('mine', 3))}</div><div><h3>What worked for them</h3>${li([...g.flaws.map(f => f.x), ...few('theirs', 3)].slice(0, 3))}</div></div>
    ${win ? `<p class="r-two">${n + 1 < data.tied.length ? '<button type="button" class="big r-next">Next match</button>' : '<button type="button" class="big r-next">Back to the matches</button>'} <a href="/build-your-tactics/?t=${encode(T)}">Open this plan in Build your tactics</a></p>` : '<p class="r-hint">Change one thing at a time, and you’ll see what it was worth.</p>'}`;
    if (win) $('.r-next').onclick = () => n + 1 < data.tied.length ? tied(n + 1) : tiedHome(); out.scrollIntoView({ block: first || innerWidth <= 760 ? 'start' : 'nearest', behavior: reduce ? 'auto' : 'smooth' });
  };
}

/* ---------- Manager No. 37 ---------- */
const PH = [['build', 'Build-up', buildShape], ['attack', 'Attack', attackShape], ['press', 'Press', pressShape], ['block', 'Block', blockShape]];
const codeIn = s => { const m = String(s).match(/(?:[?&#]t=)?([0-9]{3,4}-\d+-\d{10}(?:-[\w.]+)?)/); return m && decode(m[1]) ? m[1] : null; };
/* the plan from the Level 5 match, if it was played to the end in this browser */
const lastPlan = () => { try { const r = JSON.parse(localStorage.getItem('pt-learn'))?.t5, k = [5, 6, 7, 8].map(n => r.picks[n]).join(''); return data.codes[r.ids[0].slice(-1)][k] || null; } catch { return null; } };
function meHome() {
  const h = new URLSearchParams(location.hash.slice(1)), theirs = codeIn(h.get('t') || ''); if (theirs) return mePage((h.get('n') || '').slice(0, 40), theirs, true);
  const me = load().me; if (me && codeIn(me.code)) return mePage(me.name, me.code); meForm();
}
function meForm() {
  const me = load().me || {}, last = lastPlan(), had = codeIn(me.code || '');
  page(`<div class="sheet">${intro('me')}<form class="r-form" novalidate><label>Your name, or whatever they’ll sing from the stands<input name="n" maxlength="40" autocomplete="off" value="${K.esc(me.name || '')}"></label>
  <fieldset><legend>Your plan</legend>${had ? `<label class="r-ra"><input type="radio" name="p" value="had" checked>The one on your page now</label>` : ''}${last ? `<label class="r-ra"><input type="radio" name="p" value="last"${had ? '' : ' checked'}>The one from your Level 5 match</label>` : ''}<label class="r-ra"><input type="radio" name="p" value="link"${had || last ? '' : ' checked'}>One from Build your tactics</label></fieldset>
  <label class="r-link">Paste its share link here<input name="l" autocomplete="off" inputmode="url"></label><p class="r-hint r-link">Make one in <a href="/build-your-tactics/" target="_blank" rel="noopener">Build your tactics</a>, copy the address, and come back.</p>
  <p class="r-err" role="alert"></p><button class="big">${me.name ? 'Save the page' : 'Take the job'}</button></form></div>`);
  const f = $('form'), sync = () => { $$('.r-link').forEach(e => { e.hidden = f.p.value !== 'link'; }); }; f.onchange = sync; sync();
  f.onsubmit = e => { e.preventDefault(); const name = f.n.value.trim(), code = f.p.value === 'had' ? had : f.p.value === 'last' ? last : codeIn(f.l.value); $('.r-err').textContent = !name ? 'A manager needs a name.' : !code ? 'That doesn’t look like a link from Build your tactics. It has ?t= in it.' : ''; if (!name) return f.n.focus(); if (!code) return f.l.focus(); save(p => { p.me = { name, code }; }); mePage(name, code); };
}
function mePage(name, code, guest) {
  const T = decode(code), D = data.D, Y = myProfile(T), who = name || 'Somebody', earned = badges(), FP = fingerprints(D.M), raw = myRaw(T), mine = {}; AXES.forEach(({ k }) => { mine[k] = .12 + .88 * (raw[k] - FP.lo[k]) / ((FP.hi[k] - FP.lo[k]) || 1); });
  const far = m => Math.sqrt(AXES.reduce((s, a) => s + (FP.F[m.id][a.k] - mine[a.k]) ** 2, 0)) + ((T.c.block.mark === 'man' || T.c.press.how === 'man') === !!m.ph.block.man ? 0 : .06), like = [...D.M].sort((a, b) => far(a) - far(b))[0];
  const all = D.M.map(m => ({ m, g: judge(Y, theirProfile(m, D.SEQ)) })).sort((a, b) => (b.g.you - b.g.them) - (a.g.you - a.g.them)), n = r => all.filter(x => x.g.r === r).length, lab = slots(FORMS[T.f].k).map(s => s.l || s.t.toUpperCase());
  const row = x => `<li><a href="/managers/${x.m.id}/">${K.esc(x.m.name)}</a><span>${x.g.you.toFixed(2)} to ${x.g.them.toFixed(2)}</span></li>`, [first, ...rest] = summary(T);
  page(`<div class="sheet r-me"><div class="t-top"><span>Manager No. 37</span><span>${FORMS[T.f].name}</span></div><h1>${K.esc(who)}</h1><p class="sub">${K.esc(first)}</p>
  <div class="r-tabs" role="group" aria-label="Moment of the match">${PH.map(([, t], i) => `<button type="button" data-l="${i}" aria-pressed="${i === 1}">${t}</button>`).join('')}</div><div class="r-bd"></div><p class="t-key">${guest ? 'They' : 'You'} attack this way →</p>
  <div class="r-words">${rest.map(t => `<p>${K.esc(t)}</p>`).join('')}</div>
  <h2>Closest to</h2><p><a href="/managers/${like.id}/">${K.esc(like.name)}</a>, ${K.esc(like.ver)}. ${K.esc(like.idea)}</p>
  <h2>Against the other thirty-six</h2><p>${n('w')} beaten, ${n('d')} too close to call, and ${n('l')} lost. The numbers are chances, yours first.</p><div class="t-two"><div><h3>Happy to see them</h3><ul class="r-vs">${all.slice(0, 3).map(row).join('')}</ul></div><div><h3>Hoping for rain</h3><ul class="r-vs">${all.slice(-3).reverse().map(row).join('')}</ul></div></div>
  ${guest ? '' : `<h2>Badges</h2><ul class="r-badges">${K.Badges.NAME.map((b, i) => `<li><div class="bdg${earned[i + 1] ? '' : ' off'}">${K.Badges.badge(i, 0, 'small')}</div>${b}<small>${earned[i + 1] ? 'Earned' : 'Level ' + (i + 1)}</small></li>`).join('')}</ul>`}
  <p class="r-two">${guest ? '<a class="big" href="/course/manager-37/">Make your own page</a>' : '<button type="button" class="big r-share">Copy a link to this page</button> <button type="button" class="r-edit">Change it</button>'} <a href="/build-your-tactics/?t=${code}">Open the plan in Build your tactics</a></p><p class="t-key" aria-live="polite">${guest ? 'Somebody made this page and sent you the link.' : 'The page is kept in this browser. The link has your name and your plan in it, and nothing else.'}</p></div>`);
  const P = i => { const s = PH[i][2](T); return (s.t || s).map(p => [Math.max(1, Math.min(104, p.x)), Math.max(1, Math.min(67, p.y))]); }, b = board($('.r-bd'), { alt: `${who}’s team, a ${FORMS[T.f].name}.`, view: [0, 0, 105, 68], T: Object.fromEntries(P(1).map((p, i) => ['t' + i, [...p, lab[i]]])), O: {}, ball: null }, tall()); let now = P(1), tok = 0;
  $('.r-tabs').onclick = e => { const x = e.target.closest('[data-l]'); if (!x) return; $$('[data-l]').forEach(q => q.setAttribute('aria-pressed', q === x)); const from = now, to = P(+x.dataset.l), id = ++tok, t0 = performance.now(); now = to; const go = t => { if (id !== tok) return; const u = reduce ? 1 : Math.min(1, (t - t0) / 900), v = u * u * (3 - 2 * u); to.forEach((p, i) => { const q = [from[i][0] + (p[0] - from[i][0]) * v, from[i][1] + (p[1] - from[i][1]) * v]; b.st.P['t' + i].p = q; b.at('t' + i, q); }); if (u < 1) requestAnimationFrame(go); }; requestAnimationFrame(go); };
  if (guest) { $('.r-two .big').onclick = e => { e.preventDefault(); history.replaceState(null, '', location.pathname); open('me', K); }; return; }
  $('.r-edit').onclick = meForm; $('.r-share').onclick = async e => { const u = `${location.origin}${location.pathname}#t=${code}&n=${encodeURIComponent(name)}`, x = e.target; try { await navigator.clipboard.writeText(u); x.textContent = 'Copied'; } catch { x.insertAdjacentHTML('afterend', `<input class="r-url" readonly aria-label="The link to this page" value="${K.esc(u)}">`); $('.r-url').select(); x.remove(); } };
}
