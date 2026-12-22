import { reduce, $, dist, clamp, f2, P, toward, esc, SITE, HASHMODE, BASE, KEY_RE, pathOf, keyOf, href } from './util.js';
import { NAMES, PH_ORDER, teamOf, kitTeam } from './teams.js';
import { shiftAll, holdLine, pressBall, simulate, vsDefender, cutOut, aheadShare, Motion, boxShare, rect, settle, MID_STYLE, PITCH_LINES, wobble, dense, shapeOf, shapeOk } from './engine.js';
import { styleOf, fingerprints, fpSVG, fpWords, AXES } from './style.js';
import { FORMS, PHASES, INSTR, QUIZ, POS, ROLES, newTactics, setForm, encode, decode, fmt, slots, roleOpts, roleOf, isOff, myProfile, theirProfile, managerTactics, buildShape, attackShape, buildSeq, attackSeq, loseSeq, winSeq, stockBuild, stockAttack, myPress, myBlock, turn, play, myRaw, summary, setFams, setStock, critique, axWord, DRAW, FAMILIAR, CONFUSION } from './tactics.js';
import { buildReplay } from './replay.js';
import { Stage, bind, wireMode } from './stage.js';
import { mountWhiteboard } from './whiteboard.js';
import { inline, sectionsHTML, tocHTML, figSVG, figThumb, minutes } from './read.js';

/* light / dark: follows the device until the visitor picks one, then remembers it */
{
  const btn = document.getElementById('themeBtn'), mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  const current = () => document.documentElement.dataset.theme || (mq && mq.matches ? 'dark' : 'light');
  const label = () => btn.setAttribute('aria-label', current() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  if (btn) {
    label();
    btn.addEventListener('click', () => { const t = current() === 'dark' ? 'light' : 'dark'; document.documentElement.dataset.theme = t; try { localStorage.setItem('pt-theme', t); } catch (_) {} label(); });
    if (mq && mq.addEventListener) mq.addEventListener('change', label);
  }
}

import { shelf, cardHTML, cleanName } from './shelf.js';

/* ======================= SITE ======================= */
/* long-form text is fetched when a page needs it: concepts (56 KB) for the tactics and manager pages, one manager's article (~6 KB) for that manager */
const A = { M: {}, C: null };
const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
let cLoad = null; const mLoad = {};
const loadC = () => cLoad || (cLoad = getJSON(BASE + 'data/concepts.json').then(c => { A.C = c; }, () => { A.C = {}; }));
const loadM = id => mLoad[id] || (mLoad[id] = getJSON(BASE + `data/m/${id}.json`).then(a => { A.M[id] = a; }, () => { A.M[id] = null; }));
const needs = k => k.startsWith('m-') ? [loadC(), loadM(k.slice(2))] : k === 'learn' || k.startsWith('c-') ? [loadC()] : [];
const hasData = k => k.startsWith('m-') ? A.C && k.slice(2) in A.M : k === 'learn' || k.startsWith('c-') ? !!A.C : true;
/* start the fetches for the page being opened now, alongside site.json instead of after it */
{ const k = !window.PT_HASH && keyOf(location.pathname); if (k) needs(k); }

function boot(D) {
  const MG = Object.fromEntries(D.M.map(m => [m.id, m]));
  const FP = fingerprints(D.M);
  /* the short name used in sentences: the surname, or the name a manager is known by */
  const SHORT = { 'luis-enrique': 'Luis Enrique', 'de-zerbi': 'De Zerbi', 'van-gaal': 'Van Gaal' };
  const sname = m => SHORT[m.id] || m.name.split(' ').pop();
  const famLab = m => m.lab || D.FAM[m.fam].lab;   /* a manager can rename a role, e.g. a free 10 in a 3-5-2 */
  const sheetState = m => ({ team: P(D.FAM[m.fam].p), opp: null, ball: { x: 52.5, y: 34 }, side: 'att', nolab: true, arrows: [], spot: [], zones: [], rest: [], float: [], vac: [], beat: `${m.form || D.FAM[m.fam].name} on paper`, cap: 'The formation on the teamsheet. Switch phases to see what the same eleven actually do.', movers: new Set(), omovers: new Set() });
  /* every manager gets moves: authored step-by-step sequences where they exist (SEQ), otherwise a one-step move per phase with opponents in place */
  function oneStep(m, ph) {
    const d = m.ph[ph], hl = d.hl || [];
    const beat = hl.length ? hl.map(h => h[1]).join(' · ') : NAMES[ph];
    if (ph === 'build') return { side: 'att', opp: D.OS.D_HIGH, base: d.p, steps: [{ b: d.b, beat, cap: '', spot: hl.map(h => h[0]), rest: d.rest }] };
    if (ph === 'attack') return { side: 'att', opp: D.OS.D_LOW, base: d.p, steps: [{ b: d.b, beat, cap: '', spot: hl.map(h => h[0]), rest: d.rest }] };
    if (ph === 'press') return { side: 'def', opp: D.OS.A_BUILD, base: d.p, steps: [{ b: 2, beat, cap: '', spot: hl.map(h => h[0]) }] };
    return { side: 'def', opp: D.OS.A_MID, base: d.p, steps: [{ b: 5, beat, cap: '', spot: hl.map(h => h[0]) }] };
  }
  D.M.forEach(m => {
    m.moves = {};
    const phs = D.SEQ[m.id] ? Object.keys(D.SEQ[m.id]) : ['build', 'attack', 'press', 'block'];
    phs.forEach(ph => { const s = D.SEQ[m.id] && D.SEQ[m.id][ph]; const vs = s ? (s.variants || [s]) : [oneStep(m, ph)]; vs.forEach(v => { if (v.side === 'def') v.comp = styleOf(m); v.states = simulate(v); }); m.moves[ph] = vs; });
    m.animated = !!D.SEQ[m.id];
    m.team = teamOf(m.id);
    /* a manager can have several Real moves; the first one is his main one */
    m.reals = [].concat(D.REAL[m.id] || []).map(meta => ({ ...meta }));
    m.real = m.reals[0] || null;
  });
  const keyState = (m, ph) => ph === 'sheet' ? sheetState(m) : (() => { const v = m.moves[ph][0]; return v.states[v.key || 0]; })();
  const sideTag = sc => `<span class="school" style="--sc:var(--sc-${sc})">${esc(D.SCHOOLS[sc].name)}</span>`;
  function measure(team, ball, ph) {
    const o = team.slice(1), xs = o.map(p => p.x), ys = o.map(p => p.y), minX = Math.min(...xs), maxX = Math.max(...xs);
    const r = { line: minX, length: maxX - minX, width: Math.max(...ys) - Math.min(...ys) };
    if (ph === 'attack' || ph === 'setp') { r.k = 'Behind the ball'; r.v = o.filter(p => p.x < ball.x - 6).length; r.u = 'players'; }
    else if (ph === 'press' || ph === 'block') { r.k = 'Near the ball'; r.v = o.filter(p => dist(p, ball) < 10).length; r.u = 'in 10 m'; }
    else { r.k = 'Past halfway'; r.v = o.filter(p => p.x > 52.5).length; r.u = 'players'; }
    if (r.u === 'players' && r.v === 1) r.u = 'player';
    return r;
  }
  const loops = [];
  requestAnimationFrame(function tick(now) { loops.forEach(f => f(now)); requestAnimationFrame(tick); });

  /* ---------- home: featured live pitch ---------- */
  const stH = Stage($('stHome')), mH = Motion(); stH.shadow = false;
  const FEAT = [['klopp', 'press', 1], ['guardiola', 'attack', 0], ['luis-enrique', 'attack', 0], ['arteta', 'setp', 0], ['simeone', 'attack', 0]];
  let featI = 0, onHome = false;
  const pH = bind(stH, mH, (i, n) => { const [id, ph] = FEAT[featI]; return { bug: `${sname(MG[id])} · ${NAMES[ph]} · ${i + 1}/${n}`, title: `${MG[id].name} — ${NAMES[ph]}` }; }, null, () => { setTimeout(() => { if (!onHome) return; featI = (featI + 1) % FEAT.length; loadFeat(); }, 3600); });
  function loadFeat() {
    const [id, ph, vi] = FEAT[featI], m = MG[id], v = m.moves[ph][vi];
    stH.setTeam(m.team, famLab(m));
    $('featCap').innerHTML = `Now showing: <a href="${href('m-' + id)}">${esc(m.name)}</a>, ${esc(NAMES[ph].toLowerCase())}${v.label ? ' (' + esc(v.label) + ')' : ''}. Open any manager to see every phase.`;
    pH.load(v.states); if (!reduce) pH.play();
  }
  stH.setMode('3d');
  loops.push(now => { if (onHome && mH.team) { mH.update(now); stH.draw(mH.frame(now), now); } });

  /* ---------- grid ---------- */
  let filter = 'all';
  function thumb(m) {
    const s = keyState(m, 'attack');
    let o = ''; for (let k = 0; k < 10; k++) o += `<rect x="${k * 10.5}" y="0" width="10.6" height="68" fill="${k % 2 ? '#1f6b39' : '#236f3d'}"/>`;
    o += `<g fill="none" stroke="rgba(255,255,255,.6)" stroke-width=".35"><rect x="0" y="0" width="105" height="68"/><line x1="52.5" y1="0" x2="52.5" y2="68"/><circle cx="52.5" cy="34" r="9.15"/><rect x="88.5" y="13.84" width="16.5" height="40.32"/><rect x="0" y="13.84" width="16.5" height="40.32"/></g>`;
    (s.opp || []).forEach(p => { o += `<circle cx="${f2(p.x)}" cy="${f2(p.y)}" r="1.25" fill="${m.team.opp3}" opacity=".55"/>`; });
    s.team.forEach((p, i) => { o += `<circle cx="${f2(p.x)}" cy="${f2(p.y)}" r="1.9" fill="${i ? m.team.kit : m.team.gk}" stroke="rgba(0,0,0,.35)" stroke-width=".3"/>`; });
    o += `<circle cx="${f2(s.ball.x)}" cy="${f2(s.ball.y)}" r="1" fill="#fff"/>`;
    return `<svg viewBox="-2 -2 109 72" role="img" aria-label="${esc(m.name)} attacking shape">${o}</svg>`;
  }
  const byReal = (a, b) => (!!b.real - !!a.real);
  const card = m => `<a class="card" href="${href('m-' + m.id)}">${thumb(m)}<span class="r">${sideTag(m.school)}${m.real ? `<span class="badge">${m.reals.length > 1 ? m.reals.length + ' Real moves' : 'Real move'}</span>` : ''}</span><span class="ct"><span class="tx"><h3>${esc(m.name)}</h3><span class="v">${esc(m.ver)} · ${esc(m.form || D.FAM[m.fam].name)}</span></span>${FP ? `<span class="fpc" title="Style fingerprint">${fpSVG(FP.F[m.id], FP.avg)}</span>` : ''}</span><span class="now">${m.legend ? esc(m.now) : `Now: <b>${esc(m.now)}</b>`}</span></a>`;
  function renderGrid() {
    $('chips').innerHTML = [['all', 'All'], ['real', 'With a Real move'], ...Object.keys(D.SCHOOLS).map(k => [k, D.SCHOOLS[k].name])].map(([k, n]) => `<button class="chip" data-f="${k}" aria-pressed="${k === filter}">${esc(n)}</button>`).join('');
    const q = $('search').value.trim().toLowerCase();
    const keep = m => (filter === 'all' || (filter === 'real' ? !!m.real : m.school === filter)) && (!q || (m.name + ' ' + m.ver + ' ' + m.now).toLowerCase().includes(q));
    const list = D.M.filter(m => !m.legend && keep(m)).sort(byReal), legends = D.M.filter(m => m.legend && keep(m)).sort(byReal);
    $('schoolNote').textContent = filter === 'all' || filter === 'real' ? `${list.length} managers · full moves for every phase · ${D.M.filter(m => !m.legend && m.real).length} with real goals rebuilt from match data` : D.SCHOOLS[filter].note;
    $('grid').innerHTML = list.length ? list.map(card).join('') : '<p class="muted">Nobody by that name. Try a club, or just a surname.</p>';
    $('legends').hidden = !legends.length; $('lgrid').innerHTML = legends.map(card).join('');
  }
  $('chips').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; renderGrid(); });
  $('search').addEventListener('input', renderGrid);
  renderGrid();
  /* the homepage shows a few managers and sends the rest to /managers/ */
  $('hgrid').innerHTML = ['guardiola', 'klopp', 'luis-enrique', 'simeone'].filter(id => MG[id]).map(id => card(MG[id])).join('');

  /* ---------- profile ---------- */
  const stP = Stage($('stP'), { shotcam: true, speed: true }), mP = Motion();
  let cur = null, ph = 'build', vi = 0, onP = false, rep = { on: false, t: 0, playing: false, last: 0 };
  const pP = bind(stP, mP, (i, n) => ({ bug: `${sname(cur)} · ${NAMES[ph]}${n > 1 ? ` · ${i + 1}/${n}` : ''}`, title: `${cur.name} — ${NAMES[ph]}${n > 1 ? `  ${i + 1}/${n}` : ''}` }), p => {
    $('pPlay').textContent = p.playing ? 'Pause' : (p.i >= p.list.length - 1 && p.list.length > 1 ? 'Replay' : 'Play');
    $('pPrev').disabled = p.i === 0; $('pNext').disabled = p.i >= p.list.length - 1; $('pPlay').disabled = p.list.length < 2;
    $('pStepNo').textContent = p.list.length > 1 ? `Step ${p.i + 1} of ${p.list.length}` : 'One shape for this phase';
    const s = p.list[p.i]; setStats(measure(s.team, s.ball, ph));
  });
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,select,textarea') || e.metaKey || e.ctrlKey || e.altKey) return;
    const PL = onP && !rep.on ? pP : onV ? pV : null; if (!PL) return;
    if (e.key === 'ArrowRight' && PL.i < PL.list.length - 1) { PL.stop(); PL.show(PL.i + 1); e.preventDefault(); }
    if (e.key === 'ArrowLeft' && PL.i > 0) { PL.stop(); PL.show(PL.i - 1); e.preventDefault(); }
  });
  $('pPlay').onclick = () => pP.play(); $('pPrev').onclick = () => { pP.stop(); pP.show(pP.i - 1); }; $('pNext').onclick = () => { pP.stop(); pP.show(pP.i + 1); };
  $('pShadow').onchange = e => { stP.shadow = e.target.checked; }; $('pSpace').onchange = e => { stP.space = e.target.checked; };
  wireMode($('v-profile'), stP, () => { if (!rep.on) { pP.stop(); pP.show(pP.i, true); } });
  function setStats(r) {
    $('sLine').innerHTML = r ? `${Math.round(r.line)}<small>m</small>` : '–'; $('sLen').innerHTML = r ? `${Math.round(r.length)}<small>m</small>` : '–'; $('sWid').innerHTML = r ? `${Math.round(r.width)}<small>m</small>` : '–';
    $('s4l').textContent = r ? r.k : 'From the data'; $('s4').innerHTML = r ? `${r.v} <small>${r.u}</small>` : '–';
  }
  function phases(m) { return ['sheet', ...PH_ORDER.filter(k => m.moves[k]), ...(m.real ? ['real'] : [])]; }
  function setPhase(k, auto) {
    ph = k; vi = 0; pP.stop(); repStop(); rep.on = k === 'real';
    $('pPh').innerHTML = phases(cur).map(p => `<button class="btn" data-k="${p}" aria-pressed="${p === k}">${NAMES[p]}</button>`).join('');
    $('pSeqCtl').hidden = rep.on; $('pRepCtl').hidden = !rep.on; $('rNar').hidden = !rep.on; $('sbRep').hidden = !rep.on; $('lrRep').hidden = true;
    $('phName').textContent = NAMES[k];
    if (k === 'real') { cur.real = cur.reals[0]; realButtons(); startReplay(); return; }
    loadVariant(auto);
  }
  function loadVariant(auto) {
    const vs = ph === 'sheet' ? null : cur.moves[ph];
    $('pVar').hidden = !(vs && vs.length > 1);
    $('pVar').innerHTML = vs && vs.length > 1 ? vs.map((v, i) => `<button class="btn" data-i="${i}" aria-pressed="${i === vi}">${esc(v.label)}</button>`).join('') : '';
    const v = vs ? vs[vi] : null;
    $('phText').textContent = ph === 'sheet' ? `${cur.form || D.FAM[cur.fam].name} on the teamsheet. Switch phases to see what the same eleven actually do.` : (v && v.desc) || (cur.ph[ph] ? cur.ph[ph].t : '');
    $('phNote').textContent = cur.animated || ph === 'sheet' ? '' : 'One shape for this phase, with opponents in place. Step-by-step moves for this manager are coming in a later batch.';
    stP.setTeam(cur.team, famLab(cur));
    pP.load(ph === 'sheet' ? [sheetState(cur)] : v.states);
    if (auto && !reduce && pP.list.length > 1) pP.play();
  }
  $('pPh').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (b) setPhase(b.dataset.k, true); });
  function realButtons() {
    const rs = cur.reals; $('pVar').hidden = rs.length < 2;
    $('pVar').innerHTML = rs.length > 1 ? rs.map((r, i) => `<button class="btn" data-i="${i}" aria-pressed="${i === vi}">${esc(r.label || r.title)}</button>`).join('') : '';
  }
  $('pVar').addEventListener('click', e => {
    const b = e.target.closest('[data-i]'); if (!b) return; vi = +b.dataset.i; [...$('pVar').children].forEach(x => x.setAttribute('aria-pressed', String(+x.dataset.i === vi)));
    if (ph === 'real') { repStop(); cur.real = cur.reals[vi]; startReplay(); } else loadVariant(true);
  });
  /* real move replay in the same stage */
  const rDur = () => cur.real.dur;
  const repFrame = t => { if (!cur.real.sim) cur.real.sim = buildReplay(cur.real); return cur.real.sim.at(t); };
  const narSay = (r, n) => n[1] === 'Opp' ? `${r.opp}: ${n[3] ? n[3] + ' ' : ''}${n[2]}` : `${n[1] === 'Shot' ? 'Shot' : n[1] === 'Ball Recovery' ? 'Wins ball' : 'Pass'} · ${r.labels[n[2]]}${n[3] ? ` (${n[3]})` : ''}`;
  /* the frames of every Real move live in data/real.json, fetched the first time someone opens one */
  let realFrames = null;
  const loadFrames = () => realFrames || (realFrames = getJSON(BASE + 'data/real.json'));
  function startReplay() {
    const r = cur.real, m = cur;
    if (!r.P) {
      $('phText').textContent = 'Loading the match data…';
      loadFrames().then(F => { m.reals.forEach((x, i) => Object.assign(x, F[m.id][i])); if (cur === m && ph === 'real' && cur.real === r) startReplay(); })
        .catch(() => { $('phText').textContent = 'The match data could not load. Reload the page to try again.'; });
      return;
    }
    rep.t = 0;
    stP.setTeam(r.kit ? kitTeam(r.kit) : teamOf(cur.id, true), r.labels);
    stP.show({ arrows: [], spot: [], zones: [], rest: [], float: [], vac: [], side: 'rep', beat: r.title, cap: r.sub }, { bug: r.track ? 'Real move · tracking data' : r.s360 ? 'Real move · StatsBomb 360 data' : 'Real move · StatsBomb data', title: `${r.title} — real move`, T: 1 });
    $('sbRep').hidden = !!r.track; $('lrRep').hidden = !r.track;
    $('phText').innerHTML = (r.team ? `<b>${esc(r.team)}</b>${r.why ? `, not the ${esc(cur.ver)} team profiled on this page. ${esc(r.why)}` : '.'} ` : '') + esc(r.note); $('phNote').textContent = r.track ? 'Rebuilt from tracking data: every player in the broadcast picture is placed 20 times a second, so the off-ball runs are real too. The few players out of the picture hold their team’s shape around the ball.' : r.s360 ? 'Rebuilt from StatsBomb open data. Every touch comes from the match events, and every player the camera could see is placed from StatsBomb 360 freeze-frames at each event. Players out of shot hold their team’s shape around the ball.' : 'Rebuilt from StatsBomb open event data. Every touch (who, where and when) is real. Event data does not record players away from the ball, so they hold their team’s shape around the ball and run to where the data next places them.';
    const yr = (r.sub.match(/\d{4}/) || [''])[0], scorer = (r.nar.find(n => n[1] === 'Shot') || [])[3] || '';
    $('rYT').href = 'https://www.youtube.com/results?search_query=' + encodeURIComponent(`${r.title.replace('–', '-')} ${yr} ${scorer} goal`);
    $('rNar').innerHTML = r.nar.map(n => `<li${n[1] === 'Opp' ? ' class="opp"' : ''}>${n[0].toFixed(1)}s · ${esc(narSay(r, n))}</li>`).join('');
    setStats(null); repShow(); if (!reduce) repPlay(true);
  }
  function repShow() {
    const F = repFrame(rep.t); mP.set(F.T, F.O, F.B); mP.loft = F.lift || 0;
    const tr = []; for (let u = Math.max(0, rep.t - 4); u <= rep.t; u += 0.2) tr.push({ ...repFrame(u).B }); tr.push({ ...F.B }); stP.trail = tr;
    let ev = null; cur.real.nar.forEach(n => { if (n[0] <= rep.t + 0.05) ev = n; });
    const beat = ev ? (ev[1] === 'Opp' ? `${cur.real.opp} ${ev[2]}` : `${ev[1] === 'Shot' ? 'Shot' : ev[1] === 'Ball Recovery' ? 'Ball won' : 'Pass'} · ${cur.real.labels[ev[2]]}`) : cur.real.title;
    if (stP.decor.beat !== beat) stP.show({ ...stP.decor, beat, cap: cur.real.sub }, stP.info);
    $('rScrub').value = Math.round(rep.t / rDur() * 1000); $('rTime').textContent = `${rep.t.toFixed(1)} s`;
    let on = -1; cur.real.nar.forEach((n, j) => { if (n[0] <= rep.t + 0.05) on = j; }); [...$('rNar').children].forEach((li, j) => li.classList.toggle('on', j === on));
  }
  function repPlay(v) { rep.playing = v; $('rPlay').textContent = v ? 'Pause' : 'Play'; rep.last = performance.now(); }
  function repStop() { rep.playing = false; $('rPlay').textContent = 'Play'; }
  $('rPlay').onclick = () => { if (rep.t >= rDur()) rep.t = 0; repPlay(!rep.playing); };
  $('rScrub').addEventListener('input', e => { repStop(); rep.t = +e.target.value / 1000 * rDur(); repShow(); });
  loops.push(now => {
    if (!onP) return;
    if (rep.on) { if (rep.playing) { rep.t += Math.min(0.1, (now - rep.last) / 1000) * +$('rSpeed').value; rep.last = now; if (rep.t >= rDur()) { rep.t = rDur(); repStop(); } repShow(); } mP.still = true; if (mP.team) stP.draw(mP.frame(now), now); return; }
    mP.still = false; if (mP.team) { mP.update(now); stP.draw(mP.frame(now), now); }
  });
  /* ---------- long-form reading ---------- */
  let deepObs = null;
  const CATS = ['With the ball', 'Without the ball', 'Transitions', 'Roles', 'Set pieces'];
  function renderDeep(m) {
    const art = A.M[m.id], el = $('deep');
    if (!art) { el.hidden = true; el.innerHTML = ''; return; }
    const ideas = Object.entries(A.C).filter(([, c]) => c.who.includes(m.id));
    el.hidden = false;
    el.innerHTML = `<nav class="toc" aria-label="On this page"><p class="eyebrow">In depth · ${minutes(art.words)} min read</p><details class="tocd"${matchMedia('(max-width:600px)').matches ? '' : ' open'}><summary>Contents · ${art.secs.length} sections</summary>${tocHTML(art.secs, 'd')}</details>${ideas.length ? `<p class="eyebrow" style="margin-top:22px">Ideas on this page</p><ul class="chips">${ideas.map(([id, c]) => `<li><a href="${href('c-' + id)}">${c.name}</a></li>`).join('')}</ul>` : ''}</nav>
      <div class="article"><h2 class="deep-h">How ${sname(m)}’s teams play</h2><p class="dek">${inline(art.dek, A, MG)}</p>${sectionsHTML(art.secs, A, MG, 'd')}</div>`;
    /* highlight the section being read */
    if (window.IntersectionObserver) {
      if (deepObs) deepObs.disconnect();
      const links = [...el.querySelectorAll('.toc a[data-jump]')];
      deepObs = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + x.target.id)); }), { rootMargin: '-20% 0px -70% 0px' });
      el.querySelectorAll('.article section').forEach(s => deepObs.observe(s));
    }
  }
  const CAT_DEK = { 'With the ball': 'How teams build, make space and get into the box.', 'Without the ball': 'Where to defend, and when to press.', 'Transitions': 'The seconds after the ball changes hands.', 'Roles': 'Positions that changed shape.', 'Set pieces': 'Dead balls, rehearsed like plays.' };
  const catId = cat => 't-' + cat.toLowerCase().replace(/[^a-z]+/g, '-');
  const lcard = (id, c) => `<a class="lcard" href="${href('c-' + id)}"><span class="lthumb">${figThumb(c.fig)}</span><span class="ltxt"><h3>${esc(c.name)}</h3><p>${esc(c.tag || c.sum)}</p><span class="rt">${minutes(c.words)} min read</span></span></a>`;
  function renderLearn() {
    const all = Object.entries(A.C), cats = CATS.map(cat => [cat, all.filter(([, c]) => c.cat === cat)]).filter(([, l]) => l.length);
    $('learnIdx').innerHTML = `<nav class="ljump" aria-label="Jump to a group">${cats.map(([cat, l]) => `<a href="#${catId(cat)}" data-jump>${cat}<span>${l.length}</span></a>`).join('')}</nav>`
      + cats.map(([cat, list]) => `<section class="lcat" id="${catId(cat)}"><header class="lcat-h"><h2>${cat}</h2><p>${CAT_DEK[cat] || ''}</p></header><div class="lgrid">${list.map(([id, c]) => lcard(id, c)).join('')}</div></section>`).join('');
  }
  let concObs = null;
  function renderConcept(id) {
    const c = A.C[id], who = c.who.filter(w => MG[w]), order = CATS.flatMap(cat => Object.keys(A.C).filter(k => A.C[k].cat === cat));
    const more = [...c.see.filter(s => A.C[s] && s !== id)];
    for (let k = 1; more.length < 3 && k < order.length; k++) { const n = order[(order.indexOf(id) + k) % order.length]; if (n !== id && !more.includes(n)) more.push(n); }
    const used = who.length ? `Used by ${who.slice(0, 2).map(w => sname(MG[w])).join(', ')}${who.length > 2 ? ` and ${who.length - 2} more` : ''}` : '';
    $('conc').innerHTML = `<header class="chead"><div class="chead-t"><p class="eyebrow">${c.cat}</p><h1>${esc(c.name)}</h1><p class="dek">${esc(c.sum)}</p><p class="cmeta"><span>${minutes(c.words)} min read</span>${used ? `<span>${used}</span>` : ''}</p></div>${figSVG(c.fig)}</header>
      <div class="cbody"><div class="article">${sectionsHTML(c.secs, A, MG, 's')}</div>
      <aside class="cside"><nav class="toc" aria-label="On this page"><p class="eyebrow">On this page</p>${tocHTML(c.secs, 's')}</nav>
      ${who.length ? `<p class="eyebrow">Who uses it</p><ul class="chips">${who.map(w => `<li><a href="${href('m-' + w)}">${esc(MG[w].name)}</a></li>`).join('')}</ul>` : ''}</aside></div>
      <section class="cmore"><h2>Keep reading</h2><div class="lgrid">${more.slice(0, 3).map(s => lcard(s, A.C[s])).join('')}</div></section>`;
    if (window.IntersectionObserver) {
      if (concObs) concObs.disconnect();
      const links = [...$('conc').querySelectorAll('.toc a[data-jump]')];
      concObs = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) links.forEach(l => l.classList.toggle('on', l.getAttribute('href') === '#' + x.target.id)); }), { rootMargin: '-20% 0px -70% 0px' });
      $('conc').querySelectorAll('.article section').forEach(s => concObs.observe(s));
    }
  }
  /* "The players": ring that player's slot on the pitch, and bring the pitch into view */
  $('dossier').addEventListener('click', e => {
    const b = e.target.closest('[data-xi]'); if (!b || rep.on) return;
    const i = +b.dataset.xi; pP.stop(); pP.show(pP.i, true);
    [...$('dossier').querySelectorAll('[data-xi]')].forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    stP.show({ ...stP.decor, spot: [i] }, stP.info);
    const r = $('stP').getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 80) $('stP').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });
  document.addEventListener('click', e => { const a = e.target.closest('a[data-jump]'); if (!a) return; e.preventDefault(); const t = document.getElementById(a.getAttribute('href').slice(1)); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });

  function renderProfile(m) {
    cur = m; renderDeep(m);
    $('pSchool').outerHTML = `<span class="school" id="pSchool" style="--sc:var(--sc-${m.school})">${esc(D.SCHOOLS[m.school].name)}${m.legend ? ' <span class="badge">Legend</span>' : ''}${m.real ? ' <span class="badge">Real move</span>' : ''}</span>`;
    $('pName').textContent = m.name; $('pVer').textContent = `Version shown: ${m.ver}`; $('pThesis').textContent = m.thesis || m.idea;
    $('pMeta').innerHTML = `<dt>${m.legend ? 'Today' : 'Now'}</dt><dd>${esc(m.now)}</dd><dt>Teamsheet</dt><dd>${esc(m.form || D.FAM[m.fam].name)}</dd><dt>Record</dt><dd>${esc(m.honours)}</dd>`;
    $('toVersus').onclick = () => { $('vsA').value = m.id; fillMoves(); vsRun(false); };
    const rel = (m.rel || []).filter(id => MG[id]).map(id => `<a class="btn" href="${href('m-' + id)}">${esc(MG[id].name)}</a>`).join('');
    const views = (m.views || []).map(([who, txt, url]) => `<li><b>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(who)}</a>` : esc(who)}</b>${esc(txt)}</li>`).join('');
    const st = m.stats;
    $('dossier').innerHTML = `
      ${st ? `<section class="wide numbers"><h2>By the numbers</h2><p class="eyebrow">${esc(st.title)}</p><dl class="nums">${st.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${st.note ? `<p class="small">${esc(st.note)}</p>` : ''}</section>` : ''}
      ${FP ? `<section class="wide fpsec"><h2>Style fingerprint</h2><div class="fpw">${fpSVG(FP.F[m.id], FP.avg, true)}<div><p>${fpWords(FP.F[m.id], FP.avg).length ? `Compared with the other ${D.M.length - 1} managers on the site, ${esc(sname(m))}’s teams stand out for ${fpWords(FP.F[m.id], FP.avg).join(' and ')}.` : `${esc(sname(m))}’s teams sit close to the middle of the pack on all five measures.`}</p><p class="small">Measured from the four shapes drawn on this page (build-up, attack, press and block), then scaled against every manager here. The filled shape is ${esc(sname(m))}; the dashed outline is the average of all managers.</p></div></div></section>` : ''}
      ${m.xi ? `<section class="wide xisec"><h2>The players</h2><p class="eyebrow">${esc(m.xi.cap)}</p><ol class="xi">${m.xi.p.map(([n, t], i) => `<li><button type="button" data-xi="${i}"><span class="xr">${esc(famLab(m)[i] || '')}</span><b>${esc(n)}</b><span class="xt">${esc(t)}</span></button></li>`).join('')}</ol><p class="small">Tap a player to ring him on the pitch above. Names stay off the pitch itself: the drawings show roles, not people.</p></section>` : ''}
      <section><h2>The idea</h2><p>${esc(m.idea)}</p><p><b>In transition.</b> ${esc(m.trans)}</p>${m.setp ? `<p><b>Set pieces.</b> ${esc(m.setp)}</p>` : ''}</section>
      <section><h2>Signature roles</h2><ul class="list">${m.roles.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ul></section>
      ${views ? `<section class="wide"><h2>What analysts say</h2><ul class="list views">${views}</ul></section>` : ''}
      <section><h2>Matches to watch</h2><ul class="list">${m.matches.map(([a, b, c]) => `<li><b>${esc(a)}</b><small>${esc(b)}</small>${esc(c)}</li>`).join('')}</ul></section>
      <section><h2>How it evolved</h2><p>${esc(m.evo)}</p></section>
      <section><h2>Strengths and weak spots</h2><div class="sw2"><div><span>Strength</span>${esc(m.str)}</div><div><span>How opponents beat it</span>${esc(m.weak)}</div></div></section>
      <section><h2>Family tree</h2><p>Influenced by ${esc(m.infl)}.</p>${rel ? `<p>Similar styles on this site:</p><div class="related">${rel}</div>` : ''}</section>
      <section class="wide"><h2>Further reading</h2><ul class="reading">${m.read.map(r => `<li>${esc(r)}</li>`).join('')}</ul></section>
      ${m.src ? `<section class="wide"><h2>Sources</h2><ol class="sources">${m.src.map(([t, u]) => `<li><a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ol></section>` : ''}`;
    const i = D.M.indexOf(m), pv = D.M[(i - 1 + D.M.length) % D.M.length], nx = D.M[(i + 1) % D.M.length];
    $('pnav').innerHTML = `<a href="${href('m-' + pv.id)}">← ${esc(pv.name)}</a><a href="${href('m-' + nx.id)}">${esc(nx.name)} →</a>`;
    setPhase(m.moves.build ? 'build' : 'sheet', true);
  }

  /* ---------- versus ---------- */
  const ORDER = D.M.filter(m => m.animated).map(m => m.id);
  const stV = Stage($('stV')), mV = Motion(); stV.space = true;
  let onV = false, bootedV = false;
  $('vsA').innerHTML = ORDER.map(id => `<option value="${id}">${esc(MG[id].name)} · ${esc(MG[id].ver)}</option>`).join('');
  $('vsD').innerHTML = D.M.map(m => `<option value="${m.id}">${esc(m.name)} · ${esc(m.ver)}</option>`).join('');
  const vsMoves = a => { const out = []; for (const p of ['attack', 'build', 'setp']) if (MG[a].moves[p]) MG[a].moves[p].forEach((v, i) => { if (v.side === 'att') out.push({ p, i, label: NAMES[p] + (v.label ? ' · ' + v.label : '') }); }); return out; };
  const fillMoves = () => { $('vsP').innerHTML = vsMoves($('vsA').value).map((m, k) => `<option value="${k}">${esc(m.label)}</option>`).join(''); };
  /* the defence plays the way its manager's teams defend (engine.js vsDefender); a pass that runs into it ends the move */
  const vsDef = (dm, setp) => vsDefender(dm.ph.block.p, !!dm.ph.block.man, setp, dm.ph.press);
  const passes = (L, upto) => { let n = 0; for (let k = 1; k <= upto && k < L.length; k++) if (dist(L[k - 1].ball, L[k].ball) >= 6) n++; return n; };
  function vsStates(aid, mv, did) {
    const dm = MG[did], L = simulate(MG[aid].moves[mv.p][mv.i], vsDef(dm, mv.p === 'setp')), c = cutOut(L);
    if (!c) return { list: L, cut: null };
    const prev = L[c.k - 1], from = { ...prev.opp[c.i] }, opp = prev.opp.map(p => ({ ...p })), lab = famLab(dm)[c.i] || 'defender';
    opp[c.i] = { ...c.at };
    const cut = { ...c, lab, n: passes(L, c.k), of: passes(L, L.length - 1) };
    const end = { ...prev, team: prev.team.map(p => ({ ...p })), opp, ball: { x: c.at.x + 0.9, y: c.at.y }, vac: [], zones: [], spot: [], float: [],
      arrows: [{ kind: 'pass', a: { ...prev.ball }, z: { ...c.at }, c: null }, ...(dist(from, c.at) > 2 ? [{ kind: 'press', a: from, z: toward(c.at, from, 1.6), c: null }] : [])],
      beat: 'Cut out', cap: `${sname(dm)}’s ${lab} is standing in the passing lane and wins the ball. This move needs that lane open, and his defence closes it.`,
      movers: new Set(), omovers: new Set([c.i]) };
    return { list: [...L.slice(0, c.k), end], cut };
  }
  const finalIdx = list => { let k = 0; list.forEach((s, i) => { if (s.ball.x < 100) k = i; }); return k; };
  const pV = bind(stV, mV, (i, n) => ({ bug: `v ${sname(MG[$('vsD').value])} · ${i + 1}/${n}`, title: `${MG[$('vsA').value].name} attacks, ${MG[$('vsD').value].name} defends  ${i + 1}/${n}` }), p => { $('vPlay').textContent = p.playing ? 'Pause' : (p.i >= p.list.length - 1 ? 'Replay' : 'Play'); $('vPrev').disabled = p.i === 0; $('vNext').disabled = p.i >= p.list.length - 1; });
  $('vPlay').onclick = () => pV.play(); $('vPrev').onclick = () => { pV.stop(); pV.show(pV.i - 1); }; $('vNext').onclick = () => { pV.stop(); pV.show(pV.i + 1); };
  $('vShadow').onchange = e => { stV.shadow = e.target.checked; }; $('vSpace').onchange = e => { stV.space = e.target.checked; };
  wireMode($('v-versus'), stV, () => { pV.stop(); pV.show(pV.i, true); });
  const pctOf = x => x.cut ? 'Cut out' : Math.round(x.v * 100) + '%';
  function vsRun(play) {
    const aid = $('vsA').value, mv = vsMoves(aid)[+$('vsP').value || 0], did = $('vsD').value;
    stV.setTeam(MG[aid].team, famLab(MG[aid]));
    const runs = Object.fromEntries(D.M.map(m => [m.id, vsStates(aid, mv, m.id)]));
    /* who stops it best: cut out early beats cut out late, which beats letting it reach the box */
    const own = MG[aid].moves[mv.p][mv.i].states, box = own[finalIdx(own)].ball.x > 80;   /* does the move, as drawn, end in the box? */
    const metric = s => box ? boxShare(s.team, s.opp) : aheadShare(s.team, s.opp, s.ball.x);
    const scores = D.M.map(m => { const r = runs[m.id], l = r.list; return { m, cut: r.cut, v: r.cut ? 0 : metric(l[finalIdx(l)]), st: l[finalIdx(l)] }; })
      .sort((a, b) => (!!a.cut - !!b.cut) || (a.cut ? b.cut.k - a.cut.k : b.v - a.v));
    const mine = scores.find(x => x.m.id === did), N = scores.length, cuts = scores.filter(x => x.cut).length;
    const open = scores.filter(x => !x.cut), rank = open.indexOf(mine) + 1, sfx = n => ['th', 'st', 'nd', 'rd'][n % 10 > 3 || [11, 12, 13].includes(n % 100) ? 0 : n % 10];
    const cutLine = cuts ? `${cuts === N ? 'Every one' : cuts} of the ${N} defences cut${cuts === 1 || cuts === N ? 's' : ''} it out before the final ball.` : `No defence cuts it out: it reaches the final ball against all ${N}.`;
    $('vsHead').textContent = `${MG[aid].name}’s ${mv.label.toLowerCase()} against ${MG[did].name}’s defence`;
    $('vsBig').textContent = pctOf(mine);
    $('vsVerdict').textContent = mine.cut
      ? `on pass ${mine.cut.n} of ${mine.cut.of}. ${sname(MG[did])}’s ${mine.cut.lab} is in the lane. ${cutLine}`
      : `${box ? 'of the penalty area is theirs at the final ball' : 'of the next 30 metres ahead of the ball is theirs at the end of the move'}. ${rank === 1 ? 'No defence gives this move more room.' : rank === open.length && !cuts ? 'No defence shuts this move down harder.' : `The ${rank}${sfx(rank)} most open of the ${open.length} defences it gets past.`} ${cutLine}`;
    const keep = new Set([...open.slice(0, 4), mine, ...scores.slice(-4)]);
    $('vsRank').classList.remove('all');
    $('vsRank').innerHTML = scores.map(x => `<li class="${x.m.id === did ? 'on' : ''}${keep.has(x) ? '' : ' x'}${x.cut ? ' cut' : ''}"><span>${esc(x.m.name)}</span><i style="width:${x.cut ? 0 : Math.max(2, Math.round(x.v * 100))}%"></i><b>${x.cut ? `Cut out · pass ${x.cut.n}` : pctOf(x)}</b></li>`).join('');
    $('vsRankH').textContent = box ? 'Box space this move finds against every defence' : 'Room ahead of the ball this move finds against every defence';
    $('vsAll').hidden = keep.size >= N; $('vsAll').textContent = `Show all ${N} defences`;
    $('vsAll').onclick = () => { const all = $('vsRank').classList.toggle('all'); $('vsAll').textContent = all ? 'Show fewer' : `Show all ${N} defences`; };
    const pick = [scores[N - 1], mine, scores[0]].filter((x, i, a) => a.indexOf(x) === i);
    $('vsShapes').innerHTML = pick.map(x => `<figure class="mini"><svg viewBox="-2 -2 109 72" role="img" aria-label="${esc(x.m.name)}’s defence at the final ball">${miniPitch(x.st, MG[aid].team)}</svg><figcaption><b>${x === scores[N - 1] ? 'Toughest' : x === scores[0] ? 'Most open' : 'Selected'}</b> ${esc(x.m.name)} · ${x.cut ? `cut out on pass ${x.cut.n}` : pctOf(x)}</figcaption></figure>`).join('');
    pV.load(runs[did].list); if (play && !reduce) pV.play();
  }
  /* a still of one moment: the pitch, the attackers filled in their colours, the defenders hollow, the ball */
  function miniPitch(st, team) {
    const ln = PITCH_LINES.map(pts => `<polyline points="${pts.map(p => p.x.toFixed(1) + ',' + p.y.toFixed(1)).join(' ')}" class="mn-l"/>`).join('');
    const dot = (p, c, cls) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="1.9" class="${cls}"${c ? ` fill="${c}"` : ''}/>`;
    return `<rect x="-2" y="-2" width="109" height="72" class="mn-p"/>${ln}${st.opp.map((p, i) => dot(p, '', i ? 'mn-o' : 'mn-o mn-k')).join('')}${st.team.map((p, i) => dot(p, i ? team.kit : team.gk, 'mn-t')).join('')}<circle cx="${st.ball.x.toFixed(1)}" cy="${st.ball.y.toFixed(1)}" r="1" class="mn-b"/>`;
  }
  $('vsA').onchange = () => { fillMoves(); vsRun(false); }; $('vsP').onchange = () => vsRun(false); $('vsD').onchange = () => vsRun(false);
  $('vsGo').onclick = () => vsRun(true);
  $('vsA').value = 'guardiola'; fillMoves(); $('vsD').value = 'simeone';
  loops.push(now => { if (onV && mV.team) { mV.update(now); stV.draw(mV.frame(now), now); } });

  /* ---------- build your tactics ---------- */
  setFams(D.FAM); setStock(D.OS);
  const YKIT = kitTeam(['YOU', '#1f9d5a']), SVGNS = 'http://www.w3.org/2000/svg';
  const PHN = Object.fromEntries(PHASES.map(p => [p.k, p.t]));
  const tstore = { get() { try { return JSON.parse(localStorage.getItem('pitchtheory.tactics')) || {}; } catch (_) { return {}; } }, set(v) { try { localStorage.setItem('pitchtheory.tactics', JSON.stringify({ ...this.get(), ...v })); } catch (_) {} } };
  let T = newTactics(), tPh = 'build', tTr = 'lose', tOn = false, tBuilt = false, tEdit = null, tFinished = null, tRes = null, tOpp = null, tMv = 0, tQ = null, tAuto = 0, CTX = null;
  let tCur = null, tDirty = false, tNaming = false, tRen = null, tGone = null; /* My tactics: the shelf entry on the board, and the shelf's own state */
  const stT = Stage($('stT'), { noCaption: true, shotcam: true, speed: true }), mT = Motion(); stT.setMode('2d');
  const stM2 = Stage($('stM'), { noCaption: true }), mM2 = Motion(); stM2.setMode('2d');
  loops.push(now => { if (!tOn) return; [[mT, stT], [mM2, stM2]].forEach(([m, s]) => { if (m.team) { m.update(now); s.draw(m.frame(now), now); } }); });
  const labs = () => D.FAM[FORMS[T.f].k].lab;
  const pct = v => Math.round(v * 100) + '%';

  /* the board: your shape to edit, or a move playing */
  const tpl = bind(stT, mT, (i, n) => ({ title: `Your ${FORMS[T.f].name} — ${PHN[tPh]}  ${i + 1}/${n}` }), st => {
    const s = st.list[st.i]; $('tBeat').textContent = s.beat || ''; $('tCapT').textContent = s.cap || '';
    $('tStep').textContent = `Step ${st.i + 1} of ${st.list.length}`; $('tPlay').textContent = st.playing ? 'Pause' : 'Replay';
    $('tSPrev').disabled = st.i === 0; $('tSNext').disabled = st.i >= st.list.length - 1;
    wb && wb.sync(st.i >= st.list.length - 1);
  }, () => { clearTimeout(tAuto); if (wb && wb.keep()) { wb.refresh(true); return; } tAuto = setTimeout(() => { if (tOn && !tpl.playing) showEdit(); }, 2200); });
  /* your press and block are played as the other side of a stock move and turned round, so the shape named in the
     corner has to be read again from your team: the one the move carried was the attacking side's */
  const turned = list => { let good = ''; return list.map(turn).map(s => { const sh = shapeOf(s.team); if (shapeOk(sh, false)) good = sh; return { ...s, shape: s.won ? '' : good }; }); };
  function moveList() {
    if (tPh === 'build') return simulate(buildSeq(T));
    if (tPh === 'attack') return simulate(attackSeq(T));
    if (tPh === 'press') return turned(simulate(stockBuild(), myPress(T)));
    if (tPh === 'block') return turned(simulate(stockAttack(), myBlock(T)));
    return simulate(tTr === 'lose' ? loseSeq(T) : winSeq(T));
  }
  function editState() {
    if (tPh === 'build') return simulate({ ...buildSeq(T), base: fmt(buildShape(T).t), steps: [{ b: 0 }] })[0];
    if (tPh === 'attack') return simulate({ ...attackSeq(T), steps: [{ b: attackShape(T).holder }] })[0];
    if (tPh === 'press') return turned(simulate(stockBuild(), myPress(T)).slice(0, 1))[0];
    if (tPh === 'block') return turned(simulate(stockAttack(), myBlock(T)).slice(0, 1))[0];
    return null;
  }
  const ov = document.createElementNS(SVGNS, 'svg'); ov.setAttribute('viewBox', '-16.5 -6.8 138 77.6'); ov.setAttribute('class', 'drag');
  $('stT').querySelector('.screen').appendChild(ov);
  /* the drag handles grow with the markers on a phone */
  stT.onScale = ms => ov.querySelectorAll('circle').forEach(c => c.setAttribute('r', f2(2.6 * ms)));
  function showEdit(snap) {
    clearTimeout(tAuto); tpl.stop(); tEdit = editState();
    const s = tEdit || moveList()[0];
    stT.setTeam(YKIT, labs()); mT.go(s, snap ? { snap: true } : { dur: 700 }); stT.show({ ...s, arrows: [] }, { title: `Your ${FORMS[T.f].name} — ${PHN[tPh]}`, T: 700 });
    $('tBeat').textContent = tEdit ? 'Your shape' : (s.beat || ''); $('tCapT').textContent = tEdit ? 'Tap a player to choose his role, or drag him to fine-tune where he stands. Press Play to watch the move.' : (s.cap || '');
    $('tStep').textContent = ''; $('tPlay').textContent = 'Play the move'; $('tSPrev').disabled = $('tSNext').disabled = true;
    handles(); wb && wb.refresh();
    if (wb && wb.on) { $('tBeat').textContent = 'Your drawing board'; $('tCapT').textContent = 'Draw runs and passes with the pens below, then press Next move.'; }
  }
  function playMove() { clearTimeout(tAuto); tEdit = null; handles(); stT.setTeam(YKIT, labs()); tpl.load(moveList()); if (!reduce) tpl.play(); else tpl.show(0, true); }
  function handles() {
    ov.innerHTML = ''; ov.toggleAttribute('hidden', !tEdit); if (!tEdit) return;
    const L = labs();
    tEdit.team.forEach((p, i) => { if (!i) return; const c = document.createElementNS(SVGNS, 'circle'); c.setAttribute('cx', p.x.toFixed(2)); c.setAttribute('cy', p.y.toFixed(2)); c.setAttribute('r', f2(2.6 * stT.ms)); c.setAttribute('tabindex', '0'); c.setAttribute('role', 'button'); c.setAttribute('aria-label', `${L[i]}, ${roleOf(T, i).t}: press Enter to change his role, drag or use the arrow keys to move him`); c.dataset.i = i; if (i === tSel) c.classList.add('sel'); const tt = document.createElementNS(SVGNS, 'title'); tt.textContent = `${L[i]} · ${roleOf(T, i).t}`; c.appendChild(tt); ov.appendChild(c); });
  }
  const ptOf = e => { const pt = ov.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; return pt.matrixTransform(ov.getScreenCTM().inverse()); };
  let dragI = null, dragFrom = null;
  ov.addEventListener('pointerdown', e => { const c = e.target.closest('circle'); if (!c) return; e.preventDefault(); dragI = +c.dataset.i; dragFrom = { ...tEdit.team[dragI] }; c.setPointerCapture(e.pointerId); c.classList.add('on'); });
  ov.addEventListener('pointermove', e => {
    if (dragI == null) return; const p = ptOf(e), q = { x: clamp(p.x, 1, 104), y: clamp(p.y, 1, 67) };
    tEdit.team[dragI] = q; const c = ov.querySelector(`[data-i="${dragI}"]`); c.setAttribute('cx', q.x); c.setAttribute('cy', q.y);
    mT.go(tEdit, { snap: true }); stT.show({ ...tEdit, arrows: [] }, { title: `Your ${FORMS[T.f].name} — ${PHN[tPh]}`, T: 1 });
  });
  const nudge = (i, dx, dy, key) => { const v = T.d[tPh][i] || [0, 0]; T.d[tPh][i] = [clamp(Math.round(v[0] + dx), -30, 30), clamp(Math.round(v[1] + dy), -30, 30)]; tChanged(false); showEdit(true); const c = key && ov.querySelector(`[data-i="${i}"]`); if (c) c.focus(); };
  const endDrag = () => { if (dragI == null) return; const i = dragI, to = tEdit.team[i]; dragI = null; if (dist(to, dragFrom) < 1.2) { tEdit.team[i] = dragFrom; openRole(i); return; } nudge(i, to.x - dragFrom.x, to.y - dragFrom.y); };
  ov.addEventListener('touchstart', e => { if (e.target.closest('circle')) e.preventDefault(); }, { passive: false });
  ov.addEventListener('pointerup', endDrag); ov.addEventListener('pointercancel', endDrag);
  ov.addEventListener('keydown', e => { const c = e.target.closest('circle'); if (!c) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openRole(+c.dataset.i, true); return; } const k = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!k) return; e.preventDefault(); nudge(+c.dataset.i, ...k, true); });

  /* the role picker: tap a player on the board */
  let tSel = null;
  function openRole(i, key) { tSel = i; paintRole(); handles(); if (key) $('tRole').querySelector('[aria-checked="true"]')?.focus({ preventScroll: true }); $('tRole').scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }
  function closeRole() { const i = tSel; tSel = null; paintRole(); handles(); const c = i && ov.querySelector(`[data-i="${i}"]`); if (c) c.focus(); }
  function paintRole() {
    const box = $('tRole'); box.hidden = tSel == null; $('tCap').hidden = tSel != null; if (tSel == null) return;
    const s = slots(FORMS[T.f].k)[tSel], opts = roleOpts(T, tSel), cur = T.r[tSel];
    box.innerHTML = `<div class="rh"><b>${esc(labs()[tSel])} · ${esc(POS[s.t])}</b><button class="linkbtn" data-close>Done</button></div><div class="iopts" role="radiogroup" aria-label="Role for the ${esc(labs()[tSel])}">${opts.map(o => `<button role="radio" aria-checked="${o.v === cur}" data-role="${o.v}"><span class="ot">${esc(o.t)}</span></button>`).join('')}</div><div class="slot">${opts.map(o => `<p${o.v === cur ? ' class="on"' : ''}>${esc(o.x)}</p>`).join('')}</div>`;
  }
  function paintIns() {
    $('tForm').innerHTML = FORMS.map((f, i) => `<button class="btn" data-f="${i}" aria-pressed="${i === T.f}">${f.name}</button>`).join('');
    $('tPh').innerHTML = PHASES.map((p, n) => `<li><button data-ph="${p.k}"${p.k === tPh ? ' aria-current="step"' : ''}${PHASES.findIndex(q => q.k === tPh) > n ? ' class="past"' : ''}><span>${String(n + 1).padStart(2, '0')}</span><em>${p.t}</em></button></li>`).join('');
    const Y = myProfile(T), half = v => v % 1 ? `${Math.floor(v)}½` : v;
    const rd = { build: Y.back % 1 ? `From your roles: ${half(Y.back)} in your first line. The keeper counts as half a player: with the team pushed up he stands further from the centre-backs, so he is a passing option less often.` : `From your roles: ${Y.back} in your first line, counting the keeper.`, attack: `From your roles: about ${Math.round(Y.arrive)} ${Math.round(Y.arrive) === 1 ? 'arrives' : 'arrive'} in the box and ${Math.round(Y.rest)} ${Math.round(Y.rest) === 1 ? 'stays' : 'stay'} behind the ball.`, press: '', block: '', trans: `From your roles: ${Math.round(Y.rest)} ${Math.round(Y.rest) === 1 ? 'stays' : 'stay'} behind the ball when you attack, and ${half(Y.outlets)} ${Y.outlets === 1 ? 'is' : 'are'} left up for counters${Y.outlets % 1 ? ': the forwards left up, plus half for each fast runner' : ''}.` }[tPh];
    $('tPhD').innerHTML = esc(PHASES.find(p => p.k === tPh).d) + (rd ? `<span class="rd">${esc(rd)}</span>` : '');
    const list = INSTR.filter(i => i.ph === tPh);
    $('tIns').innerHTML = list.map((i, n) => {
      const cur = T.c[i.ph][i.id], t = i.t, off = isOff(T, i.ph, i.id);
      return `<section class="ins${off ? ' off' : ''}"><div class="ins-h"><span class="ins-n">${n + 1}</span><h3 id="ih-${i.id}">${t}</h3></div><div class="iopts" role="radiogroup" aria-labelledby="ih-${i.id}">${i.o.map(x => `<button role="radio" aria-checked="${x.v === cur}" data-id="${i.id}" data-v="${x.v}"${off ? ' disabled' : ''}><span class="ot">${esc(x.t)}</span></button>`).join('')}</div><div class="slot">${off ? '<p class="on">Only used when you press.</p>' : i.o.map(x => `<p${x.v === cur ? ' class="on"' : ''}>${esc(x.x)}</p>`).join('')}</div></section>`;
    }).join('');
    const n = PHASES.findIndex(p => p.k === tPh); $('tPrev').disabled = n === 0; $('tNext').textContent = n === PHASES.length - 1 ? 'Finish' : `Next: ${PHASES[n + 1].t}`;
    $('tTr').hidden = tPh !== 'trans'; [...$('tTr').children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tr === tTr)));
    const dragged = Object.keys(T.d[tPh] || {}).length;
    paintStaff();
    $('tHint').innerHTML = tPh === 'trans' ? 'Transitions use your attacking and defending shapes, so there is nothing to drag here.' : `Drag players on the board to fine-tune this phase.${dragged ? ` <button class="linkbtn" id="tReset">Reset ${dragged} moved player${dragged > 1 ? 's' : ''}</button>` : ''}`;
  }
  /* the staff room: every choice that contradicts another, the moment it is made, with the page that explains why */
  function paintStaff() {
    const fl = critique(T).sort((a, b) => (b.ph === tPh) - (a.ph === tPh) || (a.level === 'note') - (b.level === 'note')), n = fl.filter(f => f.level === 'conflict').length;
    $('tStaff').innerHTML = `<h3>Staff room</h3>` + (fl.length ? `<p class="small">${n ? `${n === 1 ? 'One choice contradicts' : `${n} choices contradict`} the rest of your tactics. In a match, each conflict costs you chances in that part of the game.` : 'Nothing contradicts, but one thing to watch.'}</p><ul>${fl.map(f => `<li class="${f.level}"><b>${esc(f.t)}</b> ${esc(f.x)} <span class="sr-go">${f.ph !== tPh ? `<button class="linkbtn" data-ph="${f.ph}">Change it in ${esc(PHN[f.ph])}</button> · ` : ''}<a href="${href('c-' + f.c)}">Tactics explained: ${esc(f.cn)}</a></span></li>`).join('')}</ul>` : '<p class="small">Nothing in your tactics contradicts anything else.</p>');
  }
  function tChanged(replay) {
    tstore.set({ code: encode(T) }); shelfChanged();
    $('tStale').hidden = !tFinished || encode(T) === tFinished; $('tOut').classList.toggle('stale', !!tFinished && encode(T) !== tFinished);
    paintIns(); if (replay) { showEdit(); if (!reduce && !(wb && wb.on)) { clearTimeout(tAuto); tAuto = setTimeout(playMove, 500); } }
  }
  function tSetPhase(k) { tPh = k; tSel = null; paintRole(); paintIns(); showEdit(); if (tCur) shelf.update(tCur, { ph: k }); }

  /* ---------- my tactics: save, reopen, rename and delete, all in this browser ---------- */
  const thumbs = {};
  function thumbOf(code) {
    if (thumbs[code]) return thumbs[code];
    const t = decode(code); if (!t) return '';
    let pts = []; try { pts = buildShape(t).t; } catch (_) {}
    const ln = PITCH_LINES.map(p => `<polyline points="${p.map(q => q.x.toFixed(1) + ',' + q.y.toFixed(1)).join(' ')}"/>`).join('');
    return (thumbs[code] = `<rect x="-3" y="-3" width="111" height="74" class="tc-bg"/><g class="tc-l">${ln}</g>${pts.map((p, i) => `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="${i ? 2.6 : 2.2}" class="${i ? 'tc-d' : 'tc-k'}"/>`).join('')}`);
  }
  const formOf = code => { const t = decode(code); return t ? FORMS[t.f].name : ''; };
  const recNow = () => T.rec && tFinished === encode(T) ? { rec: { w: T.rec.w.length, d: T.rec.d.length, l: T.rec.l.length }, fin: tFinished } : {};
  function paintShelf() {
    const e = tCur && shelf.get(tCur); if (tCur && !e) tCur = null;
    const all = shelf.all(), st = $('tShelfSt');
    if (tGone) st.innerHTML = `Deleted “${esc(tGone.e.name)}”. <button class="linkbtn" data-undo>Undo</button>`;
    else if (shelf.full) st.textContent = 'Your browser’s storage is full, so your last change was not saved here.';
    else if (e) st.innerHTML = `On the board: <b>${esc(e.name)}</b>. Every change is saved as you make it.`;
    else st.textContent = tDirty ? 'The tactics on the board are not saved yet.' : all.length ? 'Open one to carry on where you left off.' : 'Save your tactics to come back to them later, or keep a few ideas side by side.';
    $('tShelfActs').innerHTML = tNaming
      ? `<form class="shelf-name" id="tNameF"><input id="tNameIn" maxlength="40" value="${esc(shelf.fresh('My ' + FORMS[T.f].name))}" aria-label="Name your tactics" enterkeyhint="done" autocomplete="off"><button class="btn solid" type="submit">Save</button><button class="btn" type="button" data-cancel>Cancel</button></form>`
      : (e ? '<button class="btn" data-copy>Save a copy</button>' : '<button class="btn solid" data-save>Save to my tactics</button>') + '<button class="btn" data-new>New tactics</button>';
    $('tShelfList').innerHTML = all.map(x => cardHTML(x, { cur: x.id === tCur, form: formOf(x.code), thumb: thumbOf(x.code), editing: x.id === tRen })).join('');
    $('tShelfList').hidden = !all.length;
  }
  function shelfChanged() {
    if (tCur) shelf.update(tCur, { code: encode(T), at: Date.now() }); else tDirty = true;
    if (!tNaming && !tRen) paintShelf();
  }
  /* put the board's tactics on the shelf; the unsaved drawings go with them */
  function shelve(name) {
    const e = shelf.add({ name, code: encode(T), ph: tPh, ...recNow() });
    if (wb) wb.drawings.give(e.id, wb.drawings.take('')); tCur = e.id; tDirty = false; tstore.set({ cur: e.id }); return e;
  }
  /* before the board changes to other tactics, unsaved work goes on the shelf, so nothing is ever lost by a tap */
  const keepUnsaved = () => { if (!tCur && (tDirty || (wb && wb.drawings.has('')))) shelve(shelf.fresh('Untitled ' + FORMS[T.f].name)); };
  function load(t, e) {
    T = t; tCur = e ? e.id : null; tDirty = false; tPh = (e && e.ph) || 'build'; tSel = null; tFinished = null; tQ = null;
    tstore.set({ code: encode(T), cur: tCur, finished: e && e.fin === e.code ? e.fin : null });
    $('tQuiz').hidden = true; $('tBuild').hidden = false; $('tOut').hidden = true; $('tStale').hidden = true; $('tOut').classList.remove('stale');
    document.querySelectorAll('#v-builder .shared').forEach(n => n.remove());
    paintRole(); paintIns(); showEdit(); if (e && e.fin === e.code) finish(false);
  }
  function wireShelf() {
    const box = $('tShelf');
    const endRen = ok => { const id = tRen, inp = id && box.querySelector(`[data-ren-in="${id}"]`); if (!id) return; tRen = null; if (ok && inp && cleanName(inp.value)) shelf.update(id, { name: inp.value }); paintShelf(); box.querySelector(`[data-ren="${id}"]`)?.focus(); };
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
      if (d.save != null) { tNaming = true; paintShelf(); const i = $('tNameIn'); i.focus(); i.select(); }
      else if (d.cancel != null) { tNaming = false; paintShelf(); box.querySelector('[data-save]')?.focus(); }
      else if (d.copy != null) { const c = shelf.get(tCur), was = tCur; if (!c) return; const n = shelf.add({ ...c, id: undefined, name: shelf.fresh(c.name + ' copy'), at: Date.now() }); if (wb) wb.drawings.give(n.id, wb.drawings.peek(was)); tCur = n.id; tstore.set({ cur: n.id }); paintShelf(); showEdit(true); }
      else if (d.new != null) { keepUnsaved(); load(newTactics()); paintShelf(); }
      else if (d.open) { if (d.open !== tCur) { const x = shelf.get(d.open), t = x && decode(x.code); if (!t) return; keepUnsaved(); load(t, x); paintShelf(); } $('stT').scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); }
      else if (d.ren) { tRen = d.ren; paintShelf(); const i = box.querySelector(`[data-ren-in="${d.ren}"]`); i.focus(); i.select(); }
      else if (d.renOk) endRen(true);
      else if (d.del) {
        const was = d.del === tCur, x = shelf.remove(d.del); if (!x) return;
        const dr = wb ? wb.drawings.take(x.id) : {};
        if (was) { tCur = null; tDirty = true; tstore.set({ cur: null }); if (wb) wb.drawings.give('', dr); }
        clearTimeout(tGone && tGone.t); tGone = { e: x, dr, was, t: setTimeout(() => { tGone = null; paintShelf(); }, 10000) }; paintShelf(); box.querySelector('[data-undo]')?.focus();
      }
      else if (d.undo != null && tGone) {
        const g = tGone; clearTimeout(g.t); tGone = null; shelf.restore(g.e);
        if (g.was && !tCur) { if (wb) wb.drawings.give(g.e.id, wb.drawings.take('')); tCur = g.e.id; tDirty = false; tstore.set({ cur: g.e.id }); shelf.update(g.e.id, { code: encode(T) }); }
        else if (wb) wb.drawings.give(g.e.id, g.dr);
        paintShelf(); showEdit(true);
      }
    });
    box.addEventListener('submit', e => { e.preventDefault(); const v = cleanName($('tNameIn').value); if (!v) { $('tNameIn').focus(); return; } tNaming = false; shelve(v); paintShelf(); showEdit(true); box.querySelector('[data-copy]')?.focus(); });
    box.addEventListener('keydown', e => {
      if (e.target.id === 'tNameIn' && e.key === 'Escape') { tNaming = false; paintShelf(); box.querySelector('[data-save]')?.focus(); }
      if (e.target.dataset.renIn) { if (e.key === 'Enter') { e.preventDefault(); endRen(true); } else if (e.key === 'Escape') endRen(false); }
    });
    box.addEventListener('focusout', e => { if (e.target.dataset.renIn && !box.contains(e.relatedTarget && e.relatedTarget.closest('[data-ren-ok]'))) setTimeout(() => tRen === e.target.dataset.renIn && endRen(true), 0); });
    shelf.onOutside = () => { if (!tNaming && !tRen) paintShelf(); };
    paintShelf();
  }
  function buildBuilder() {
    tBuilt = true;
    const q = !HASHMODE && new URLSearchParams(location.search).get('t'), sv = tstore.get();
    const got = (q && decode(q)) || (sv.code && decode(sv.code)); if (got) T = got;
    const mine = !(q && decode(q)) && sv.cur && shelf.get(sv.cur); if (mine) { tCur = mine.id; tPh = mine.ph || tPh; } else if (sv.cur) tstore.set({ cur: null });
    if (q && got) $('tStale').insertAdjacentHTML('beforebegin', '<p class="small shared">You opened someone’s shared tactics. Change anything to make them your own, or press Finish to see how they do.</p>');
    $('tForm').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b || +b.dataset.f === T.f) return; setForm(T, +b.dataset.f); tSel = null; paintRole(); tChanged(true); });
    $('tPh').addEventListener('click', e => { const b = e.target.closest('[data-ph]'); if (b) tSetPhase(b.dataset.ph); });
    $('tStaff').addEventListener('click', e => { const b = e.target.closest('[data-ph]'); if (b) { tSetPhase(b.dataset.ph); $('tPh').scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' }); } });
    $('tRule').textContent = `How a match is judged: each part of the match pits one of your choices against one of theirs, and every choice has a counter. A press that forces play inside is beaten by extra men in midfield, a high line by runners in behind, a narrow block by crosses and switches, a thin rest defence by fast counters. Choices that contradict each other inside your own tactics (the staff room above the board lists them) cost you in that part of the game, and each one also takes ${Math.round(CONFUSION * 100)}% off all your chances, because players given two jobs do neither well. The result is the difference in expected goals: under ${DRAW.toFixed(2)} either way is a draw. Their side also gets +${FAMILIAR.toFixed(2)} for familiarity, because they have played their system for years. It is a test of ideas on the board, not a prediction.`;
    $('tIns').addEventListener('click', e => { const b = e.target.closest('[data-v]'); if (!b) return; T.c[tPh][b.dataset.id] = b.dataset.v; tChanged(true); });
    $('tIns').addEventListener('keydown', e => { const b = e.target.closest('[role="radio"]'); if (!b || !/Arrow(Left|Right|Up|Down)/.test(e.key)) return; e.preventDefault(); const all = [...b.parentNode.children], k = all.indexOf(b) + (/Right|Down/.test(e.key) ? 1 : -1), n = all[(k + all.length) % all.length]; n.click(); $('tIns').querySelector(`[data-id="${n.dataset.id}"][data-v="${n.dataset.v}"]`).focus(); });
    $('tRole').addEventListener('click', e => { if (e.target.closest('[data-close]')) { closeRole(); return; } const b = e.target.closest('[data-role]'); if (!b || tSel == null) return; T.r[tSel] = b.dataset.role; tChanged(true); paintRole(); $('tRole').querySelector(`[data-role="${b.dataset.role}"]`).focus(); });
    $('tRole').addEventListener('keydown', e => { if (e.key === 'Escape') { closeRole(); return; } const b = e.target.closest('[role="radio"]'); if (!b || !/Arrow(Left|Right|Up|Down)/.test(e.key)) return; e.preventDefault(); const all = [...b.parentNode.children], n = all[(all.indexOf(b) + (/Right|Down/.test(e.key) ? 1 : -1) + all.length) % all.length]; n.click(); });
    $('tHint').addEventListener('click', e => { if (e.target.id === 'tReset') { T.d[tPh] = {}; tChanged(false); showEdit(); } });
    $('tPrev').onclick = () => { const n = PHASES.findIndex(p => p.k === tPh); if (n > 0) tSetPhase(PHASES[n - 1].k); };
    $('tNext').onclick = () => { const n = PHASES.findIndex(p => p.k === tPh); if (n < PHASES.length - 1) tSetPhase(PHASES[n + 1].k); else finish(true); };
    $('tTr').addEventListener('click', e => { const b = e.target.closest('[data-tr]'); if (!b) return; tTr = b.dataset.tr; paintIns(); playMove(); });
    $('tPlay').onclick = () => { if (tEdit) playMove(); else if (tpl.playing) tpl.play(); else if (tpl.i >= tpl.list.length - 1) playMove(); else tpl.play(); };
    $('tSPrev').onclick = () => { tpl.stop(); tpl.show(tpl.i - 1); }; $('tSNext').onclick = () => { tpl.stop(); tpl.show(tpl.i + 1); };
    $('tQuizBtn').onclick = () => { tQ = { i: 0 }; $('tBuild').hidden = true; $('tQuiz').hidden = false; paintQuiz(); };
    $('tQuiz').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.o != null) { const q = QUIZ[tQ.i], [ph, id] = q.set; T.c[ph][id] = q.o[+b.dataset.o][1]; tPh = ph; tQ.i++; tChanged(true); paintQuiz(); }
      else if (b.dataset.go === 'back' && tQ.i > 0) { tQ.i--; paintQuiz(); }
      else if (b.dataset.go === 'done') { tQ = null; $('tQuiz').hidden = true; $('tBuild').hidden = false; tSetPhase('build'); }
    });
    $('tFinish').onclick = () => finish(true);
    $('tGroups').addEventListener('click', e => { const b = e.target.closest('[data-id]'); if (!b) return; tOpp = b.dataset.id; paintGroups(); showMatch(); $('tMatch').scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' }); });
    $('tMoves').addEventListener('click', e => { const b = e.target.closest('[data-m]'); if (!b) return; tMv = +b.dataset.m; showMove(true); });
    $('tMPlay').onclick = () => mpl.play(); $('tMPrev').onclick = () => { mpl.stop(); mpl.show(mpl.i - 1); }; $('tMNext').onclick = () => { mpl.stop(); mpl.show(mpl.i + 1); };
    $('tCopy').onclick = () => { const t = $('tShare'); const ok = () => { $('tCopied').textContent = 'Copied'; setTimeout(() => { $('tCopied').textContent = ''; }, 2000); }; if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(ok, () => t.select()); else t.select(); };
    if (!q && sv.finished && sv.finished === encode(T)) finish(false);
  }
  /* the whiteboard prototype: draw runs and passes on the board for the on-the-ball phases (js/whiteboard.js) */
  let wb = null;
  function mountWb() {
    wb = mountWhiteboard({
      screen: $('stT').querySelector('.screen'), after: $('stT').closest('.tb-view').querySelector('.tctl'),
      drawable: () => tPh === 'build' || tPh === 'attack', key: () => `${tCur ? tCur + '/' : ''}${T.f}:${tPh}`, edit: () => showEdit(true),
      start: () => { const s = editState(); return { seq: tPh === 'build' ? buildSeq(T) : attackSeq(T), team: s.team, opp: s.opp, holder: tPh === 'build' ? 0 : attackShape(T).holder, labels: labs() }; },
      simulate, freeze: s => { mT.go(s, { snap: true }); stT.show({ ...s, arrows: [] }, { title: `Your ${FORMS[T.f].name} — ${PHN[tPh]}`, T: 1 }); },
      play: (L, from = 0) => { clearTimeout(tAuto); tEdit = null; handles(); stT.setTeam(YKIT, labs()); tpl.load(L); if (!reduce) { if (from) tpl.show(from, true); tpl.play(); } else { tpl.show(L.length - 1, true); wb.refresh(true); } }
    });
  }
  function renderBuilder() { if (!tBuilt) { buildBuilder(); mountWb(); wireShelf(); } paintIns(); showEdit(true); }
  function paintQuiz() {
    const n = QUIZ.length, dots = QUIZ.map((_, i) => `<span class="${i < tQ.i ? 'done' : i === tQ.i ? 'now' : ''}"></span>`).join('');
    if (tQ.i >= n) { $('tQuiz').innerHTML = `<div class="qdots">${dots}</div><p class="qq">Your starting tactics are set.</p><p class="muted">Your answers have filled in eight of the instructions. Go through the phases to check the rest, drag players where you want them, then press Finish.</p><button class="btn solid" data-go="done">Review my tactics</button>`; return; }
    const q = QUIZ[tQ.i], cur = T.c[q.set[0]][q.set[1]];
    $('tQuiz').innerHTML = `<div class="qdots" aria-label="Situation ${tQ.i + 1} of ${n}">${dots}</div><p class="small">Situation ${tQ.i + 1} of ${n} · ${PHN[q.set[0]]}</p><p class="qq">${esc(q.q)}</p><div class="qopts">${q.o.map((o, i) => `<button class="qopt" data-o="${i}">${esc(o[0])}</button>`).join('')}</div><div class="row">${tQ.i ? '<button class="btn" data-go="back">Back</button>' : ''}<button class="btn" data-go="done">Stop and edit by hand</button></div>`;
  }

  /* ---------- finish: coaching DNA and a match against every manager ---------- */
  function finish(scroll) {
    if (!CTX) CTX = Object.fromEntries(D.M.map(m => { const v = k => { const s = D.SEQ[m.id][k]; return (s.variants || [s])[0]; }; return [m.id, { press01: FP.F[m.id].press, sty: styleOf(m), build: v('build'), attack: v('attack'), prof: theirProfile(m, D.SEQ), SEQ: D.SEQ }]; }));
    tFinished = encode(T); tstore.set({ code: tFinished, finished: tFinished });
    tRes = Object.fromEntries(D.M.map(m => [m.id, play(T, m, CTX[m.id])]));
    $('tOut').hidden = false; $('tStale').hidden = true; $('tOut').classList.remove('stale');
    paintDna(); paintRecord();
    if (tCur) { shelf.update(tCur, recNow()); paintShelf(); }
    if (scroll) $('tDna').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
  }
  function paintDna() {
    const raw = myRaw(T), mine = {}; AXES.forEach(({ k }) => { mine[k] = clamp(0.12 + 0.88 * (raw[k] - FP.lo[k]) / ((FP.hi[k] - FP.lo[k]) || 1), 0.02, 1.1); });
    const manMe = T.c.block.mark === 'man' || T.c.press.how === 'man';
    const rank = D.M.map(m => ({ m, d: Math.sqrt(AXES.reduce((s, a) => s + (FP.F[m.id][a.k] - mine[a.k]) ** 2, 0)) + (manMe === !!m.ph.block.man ? 0 : 0.06) })).sort((a, b) => a.d - b.d);
    const top = rank.slice(0, 3), w = top.map(x => 1 / (x.d + 0.05) ** 2), sw = w.reduce((a, b) => a + b, 0);
    const pc = w.map(v => Math.round(v / sw * 20) * 5); pc[0] += 100 - pc.reduce((a, b) => a + b, 0);
    const mix = top.map((x, i) => ({ m: x.m, pc: pc[i] })).filter(x => x.pc > 0).sort((a, b) => b.pc - a.pc); T.mix = mix;
    const why = m => {
      const f = FP.F[m.id], ax = AXES.map(a => ({ a, d: Math.abs(f[a.k] - mine[a.k]) })).sort((x, y) => x.d - y.d);
      const say = a => axWord(T, a.k, mine[a.k] >= FP.avg[a.k] ? 0 : 1), far = ax[ax.length - 1].a;
      return `Like ${esc(sname(m))}, you ${say(ax[0].a)} and ${say(ax[1].a)}.${manMe && m.ph.block.man ? ' You both mark man to man.' : ''} The biggest difference: you ${axWord(T, far.k, mine[far.k] > f[far.k] ? 2 : 3)}.`;
    };
    $('tSum').innerHTML = summary(T).map(p => `<p>${esc(p)}</p>`).join('');
    $('tDnaLine').innerHTML = mix.map(x => `<b>${x.pc}%</b> ${esc(x.m.name)}`).join('<span class="dot"> · </span>');
    $('tDnaBar').innerHTML = mix.map((x, i) => `<span class="s${i}" style="flex:${x.pc}">${x.pc >= 15 ? esc(sname(x.m)) : ''}</span>`).join('');
    $('tDnaCards').innerHTML = mix.map(x => `<a class="dnac" href="${href('m-' + x.m.id)}"><span class="fpc">${fpSVG(FP.F[x.m.id], FP.avg)}</span><span class="tx"><b>${x.pc}% ${esc(x.m.name)}</b><span class="v">${esc(x.m.ver)}${x.m.legend ? ' · Legend' : ''}</span><span class="w">${why(x.m)}</span></span></a>`).join('');
    $('tRadar').innerHTML = fpSVG(mine, FP.F[mix[0].m.id], true);
  }
  function paintRecord() {
    const R = { w: [], d: [], l: [] }; D.M.forEach(m => R[tRes[m.id].r].push(m));
    const pts = R.w.length * 3 + R.d.length, sv = tstore.get(), best = sv.best;
    if (!best || pts > best.pts) tstore.set({ best: { pts, w: R.w.length, d: R.d.length, l: R.l.length } });
    T.rec = R;
    $('tRec').innerHTML = `<span class="w"><b>${R.w.length}</b> won</span><span class="d"><b>${R.d.length}</b> drawn</span><span class="l"><b>${R.l.length}</b> lost</span><span class="p"><b>${pts}</b> points of ${D.M.length * 3}</span>`;
    $('tRecNote').innerHTML = (R.l.length ? `Going unbeaten against all ${D.M.length} is the target. Open any match below to see why it went the way it did.` : `Unbeaten against all ${D.M.length} managers.`) + (best && best.pts > pts ? ` Your best in this browser: ${best.w} won, ${best.d} drawn, ${best.l} lost.` : '');
    tOpp = (R.l[0] || R.d[0] || R.w[0]).id;
    paintGroups(); showMatch();
    $('tShare').value = `My Pitch Theory tactics: ${T.mix.map(x => `${x.pc}% ${sname(x.m)}`).join(' · ')}\n${FORMS[T.f].name} · beat ${R.w.length} of ${D.M.length} managers (W${R.w.length} D${R.d.length} L${R.l.length})\n${SITE}/build-your-tactics/?t=${encode(T)}`;
  }
  function paintGroups() {
    const g = (k, t) => T.rec[k].length ? `<div class="yg yg-${k}"><h3>${t} <span>${T.rec[k].length}</span></h3><div class="chips">${T.rec[k].map(m => `<button class="chip" data-id="${m.id}" aria-pressed="${m.id === tOpp}">${esc(m.name)}</button>`).join('')}</div></div>` : '';
    $('tGroups').innerHTML = g('w', 'Beat') + g('d', 'Drew with') + g('l', 'Lost to');
  }
  const MOVES = ['Your build-up v their press', 'Their build-up v your press', 'Your attack v their block', 'Their attack v your block'];
  const mpl = bind(stM2, mM2, (i, n) => ({ title: `${MOVES[tMv]}  ${i + 1}/${n}` }), st => {
    const s = st.list[st.i];
    $('tMBeat').textContent = s.beat || ''; $('tMCap').textContent = s.cap || '';
    $('tMStep').textContent = `Step ${st.i + 1} of ${st.list.length}`; $('tMPlay').textContent = st.playing ? 'Pause' : (st.i >= st.list.length - 1 ? 'Replay' : 'Play');
    $('tMPrev').disabled = st.i === 0; $('tMNext').disabled = st.i >= st.list.length - 1;
  });
  const xg = v => v.toFixed(2);
  /* their tactics in a line, like a scouting report */
  function scout(m) {
    const t = managerTactics(m, D.SEQ), c = t.c, sl = slots(m.fam), lab = D.FAM[m.fam].lab;
    const grp = {}; sl.filter(s => s.i && ['inv', 'half', 'f9', 'tm', 'bpd', 'ocb', 'if', 'mez', 'ss', 'dlp', 'over', 'att'].includes(t.r[s.i])).forEach(s => { const k = lab[s.i] + '|' + t.r[s.i]; (grp[k] ||= { lab: lab[s.i], name: ROLE_NAME(s.t, t.r[s.i]).toLowerCase(), n: 0 }).n++; });
    const key = Object.values(grp).slice(0, 4).map(g => g.n > 1 ? `both ${g.lab}s as ${g.name.replace(/man$/, 'men').replace(/([^n])$/, '$1s')}` : `the ${g.lab} as ${/^[aeiou]/.test(g.name) ? 'an' : 'a'} ${g.name}`);
    const press = c.press.height === 'low' ? 'no press' : `${c.press.height === 'high' ? 'a press in your box' : 'a press outside your box'}${c.press.how === 'man' ? ', man for man' : c.press.how === 'outside' ? ', showing you the touchline' : ', forcing you inside'}`;
    return `${D.FAM[m.fam].name}${key.length ? ` with ${key.join(', ')}` : ''}. Builds ${c.build.route === 'long' ? 'long' : c.build.route === 'wide' ? 'down the touchline' : 'through midfield'}; attacks ${c.attack.focus === 'centre' ? 'through the middle' : 'down the ' + c.attack.focus} with ${c.attack.final === 'cutback' ? 'cut-backs' : c.attack.final === 'cross' ? 'crosses' : 'through balls'}; ${press}; a ${c.block.line === 'mid' ? 'mid' : c.block.line} block that ${c.block.behave === 'stepup' ? 'steps up' : 'drops off'}${c.block.mark === 'man' ? ', marking man to man' : ''}; ${c.trans.lose === 'counterpress' ? 'counter-presses' : 'regroups'} and ${c.trans.win === 'counter' ? 'counters' : 'keeps the ball'}.`;
  }
  const ROLE_NAME = (t, v) => (ROLES[t] || []).find(o => o.v === v)?.t || v;
  function showMatch() {
    const m = MG[tOpp], g = tRes[m.id], P = g.part;
    $('tMatchT').textContent = `You v ${m.name}`;
    $('tMatchV').innerHTML = `${g.r === 'w' ? 'You win' : g.r === 'l' ? `${esc(m.name)} wins` : 'A draw'}<span class="xg">${xg(g.you)} – ${xg(g.them)} in expected goals</span>`;
    const cls = k => { const d = P[k].you - P[k].them; return d > 0.04 ? 'w' : d < -0.04 ? 'l' : 'd'; };
    const line = (k, t) => `<li class="b-${cls(k)}"><b>${t}: ${xg(P[k].you)} – ${xg(P[k].them)}.</b> ${esc(P[k].mine[0] || '')} ${esc(P[k].theirs[0] || '')}</li>`;
    $('tReport').innerHTML = `<li class="b-n scout"><b>Their tactics:</b> ${esc(scout(m))}</li>` + line('build', 'Build-up and press') + line('attack', 'Attack and block') + line('trans', 'Transitions') + (g.flaws.length ? `<li class="b-l"><b>Staff room: −${xg(g.flaws.reduce((a, f) => a + f.cost, 0) + g.org)} to you.</b> Your tactics contradict themselves: ${g.flaws.map(f => esc(f.t.replace(/\.$/, '').toLowerCase())).join('; ')}. ${g.flaws.length === 1 ? 'It' : 'Each'} also costs a little of everything you do.</li>` : '') + `<li class="b-n"><b>Familiarity: +${xg(g.familiar)} to them.</b> ${esc(sname(m))}’s team has played this way for years; your tactics are new.</li>`;
    $('tMoves').innerHTML = MOVES.map((t, i) => `<button class="btn" data-m="${i}" aria-pressed="${i === tMv}">${t}</button>`).join('');
    showMove(false);
  }
  function showMove(play) {
    const g = tRes[tOpp], L = [g.mine.build, g.theirs.build.map(turn), g.mine.attack, g.theirs.attack.map(turn)][tMv];
    const why = [g.part.build.mine[0], g.part.build.theirs[0], g.part.attack.mine[0], g.part.attack.theirs[0]][tMv];
    $('tMPass').textContent = why || '';
    [...$('tMoves').children].forEach((b, i) => b.setAttribute('aria-pressed', String(i === tMv)));
    stM2.setTeam(YKIT, labs()); mpl.load(L); if (play && !reduce) mpl.play();
  }


  /* ---------- router ---------- */
  const VIEWS = ['home', 'managers', 'profile', 'versus', 'builder', 'learn', 'concept', 'method', 'lost'];
  const HOME_TITLE = 'Pitch Theory: how the best coaches really play';
  const FIXED_META = {
    home: [HOME_TITLE, 'Watch how 26 of today’s best football managers and 10 legends really play, phase by phase, put them against each other, build your own tactics and learn the ideas behind them.'],
    managers: ['Football managers’ playing styles · Pitch Theory', 'Watch the teams of 26 of today’s best football managers and 10 legends move, phase by phase, on a 3D match camera or a coach’s whiteboard, with real goals from match data and in-depth guides.'],
    versus: ['Manager vs Manager · Pitch Theory', 'Pick any manager’s attacking move and any manager’s defence, and watch them play out on the pitch with the space each side wins.'],
    builder: ['Build your tactics · Pitch Theory', 'Build your own football tactics phase by phase, watch your team play the moves, find your coaching DNA and play your team against 36 of the best managers.'],
    learn: ['Tactics explained · Pitch Theory', 'Football tactics explained one idea at a time: half-spaces, rest defence, the third man, pressing traps and more, with diagrams and the managers who use them.'],
    method: ['How it works · Pitch Theory', 'How Pitch Theory animates managers’ playing styles, where the data comes from, and what the site can and cannot use.'],
    lost: ['Page not found · Pitch Theory', 'There is no page at this address on Pitch Theory.']
  };
  const clip = (t, n = 158) => { t = String(t).replace(/\s+/g, ' ').trim(); return t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n - 1)) + '…'; };
  function metaFor(k) {
    if (k.startsWith('m-')) { const m = MG[k.slice(2)]; return [`${m.name}’s tactics and playing style · Pitch Theory`, clip(`How ${m.name}’s teams play, phase by phase: ${m.thesis || m.idea}`)]; }
    if (k.startsWith('c-')) { const c = A.C[k.slice(2)]; return [`${c.name}: football tactics explained · Pitch Theory`, clip(c.sum)]; }
    return FIXED_META[k];
  }
  const ogImg = k => `${SITE}/img/og/${k.startsWith('m-') || k.startsWith('c-') ? k : 'home'}.jpg`;
  function setMeta(k) {
    const [t, d] = metaFor(k), url = SITE + (k === 'lost' ? location.pathname : pathOf(k));
    document.title = t;
    const tag = (sel, attr, val, make) => { let e = document.head.querySelector(sel); if (!e) { e = document.createElement(make[0]); Object.entries(make[1]).forEach(([a, v]) => e.setAttribute(a, v)); document.head.appendChild(e); } e.setAttribute(attr, val); };
    tag('meta[name="description"]', 'content', d, ['meta', { name: 'description' }]);
    tag('link[rel="canonical"]', 'href', url, ['link', { rel: 'canonical' }]);
    tag('meta[property="og:title"]', 'content', t.replace(' · Pitch Theory', ''), ['meta', { property: 'og:title' }]);
    tag('meta[property="og:description"]', 'content', d, ['meta', { property: 'og:description' }]);
    tag('meta[property="og:url"]', 'content', url, ['meta', { property: 'og:url' }]);
    tag('meta[property="og:image"]', 'content', ogImg(k), ['meta', { property: 'og:image' }]);
  }
  let lastKey = null;
  function currentKey() {
    const h = location.hash.slice(1);
    if (HASHMODE) return KEY_RE.test(h) ? h : (lastKey || 'home');
    return keyOf(location.pathname) || 'lost';
  }
  /* an address that names no page (/managers/nope/, /anything) gets the "Off the pitch" page; the server answers it
     with 404.html, which is that same page baked */
  const LOST = HASHMODE ? 'home' : 'lost';
  const valid = k => KEY_RE.test(k) && (!k.startsWith('m-') || MG[k.slice(2)]) && (!k.startsWith('c-') || !A.C || A.C[k.slice(2)]);
  function go(k) {
    if (!valid(k)) k = 'home';
    if (HASHMODE) { if (location.hash.slice(1) === k) route(); else location.hash = k; return; }
    if (location.pathname !== pathOf(k) || location.hash) history.pushState(null, '', pathOf(k));
    route();
  }
  /* internal links move between views without reloading; new tabs, modified clicks and outside links behave normally */
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]'); if (!a || a.target || a.hasAttribute('download') || a.hasAttribute('data-jump')) return;
    const h = a.getAttribute('href'); let k = null;
    if (h.startsWith('#')) k = KEY_RE.test(h.slice(1)) ? h.slice(1) : null;
    else if (h.startsWith('/') && !h.startsWith('//')) k = keyOf(h.split('#')[0]);
    if (!k) return;
    e.preventDefault(); go(k);
  });
  function route() {
    /* old #links (#m-guardiola) keep working: swap them for the real address */
    if (!HASHMODE && KEY_RE.test(location.hash.slice(1))) history.replaceState(null, '', pathOf(location.hash.slice(1)));
    let h = currentKey(); if (h !== 'lost' && !valid(h)) h = LOST;
    if (h === lastKey) return;
    if (!hasData(h)) { Promise.all(needs(h)).then(route); return; }
    if (h !== 'lost' && !valid(h)) h = LOST;
    if (h === lastKey) return;
    const first = lastKey === null;
    lastKey = h;
    /* a page change fades across (the header stays put); the first page of a visit just appears */
    if (!first && document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(() => show(h));
    else show(h);
  }
  function show(h) {
    let v = h.startsWith('m-') ? 'profile' : h.startsWith('c-') ? 'concept' : h;
    setMeta(h);
    if (v === 'learn') renderLearn();
    if (v === 'concept') renderConcept(h.slice(2));
    VIEWS.forEach(k => { $('v-' + k).hidden = k !== v; });
    document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === (v === 'profile' ? 'managers' : v === 'concept' ? 'learn' : v)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    onHome = v === 'home'; onP = v === 'profile'; onV = v === 'versus';
    if (!onHome) pH.stop(); if (!onP) { pP.stop(); repStop(); } if (!onV) pV.stop();
    if (onHome && !pH.playing) loadFeat();
    if (onP) renderProfile(MG[h.slice(2)]);
    if (onV && !bootedV) { bootedV = true; vsRun(true); }
    tOn = v === 'builder'; if (tOn) renderBuilder(); else { tpl.stop(); mpl.stop(); clearTimeout(tAuto); }
    const anchor = !HASHMODE && /^#[ds]-/.test(location.hash) && document.getElementById(location.hash.slice(1));
    if (anchor) anchor.scrollIntoView(); else window.scrollTo(0, 0);
    document.documentElement.dataset.view = h;
  }
  /* a hello that knows what time it is where you are */
  { const h = new Date().getHours(); $('hello').textContent = h < 5 ? 'Late one, coach' : h < 12 ? 'Morning, coach' : h < 17 ? 'Afternoon, coach' : 'Evening, coach'; }
  /* homepage sections settle into place as they scroll in */
  if (window.IntersectionObserver) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('#v-home .doors, #v-home .hstrip, #learnIdx').forEach(el => { el.classList.add('rv'); io.observe(el); });
  }
  window.addEventListener(HASHMODE ? 'hashchange' : 'popstate', route);
  if (!HASHMODE) window.addEventListener('hashchange', route);
  route();
}

getJSON(BASE + 'data/site.json').then(boot).catch(err => { const l = document.querySelector('.loading'); if (l) l.textContent = 'The manager data could not load. Reload the page to try again.'; console.error(err); });
