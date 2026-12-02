import { reduce, $, dist, f2, P, toward, esc, THEIR_GOAL, SITE, HASHMODE, BASE, KEY_RE, pathOf, keyOf, href } from './util.js';
import { NAMES, PH_ORDER, teamOf, kitTeam } from './teams.js';
import { shiftAll, holdLine, pressBall, simulate, Motion, boxShare, rect, settle, MID_STYLE, PITCH_LINES } from './engine.js';
import { styleOf, fingerprints, fpSVG, fpWords } from './style.js';
import { buildReplay } from './replay.js';
import { Stage, bind, wireMode } from './stage.js';
import { inline, sectionsHTML, tocHTML, figSVG, minutes } from './read.js';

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

/* ======================= SITE ======================= */
function boot(D, A) {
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
    return r;
  }
  const loops = [];
  requestAnimationFrame(function tick(now) { loops.forEach(f => f(now)); requestAnimationFrame(tick); });

  /* ---------- home: featured live pitch ---------- */
  const stH = Stage($('stHome')), mH = Motion();
  const FEAT = [['klopp', 'press', 1], ['guardiola', 'attack', 0], ['luis-enrique', 'attack', 0], ['arteta', 'setp', 0], ['simeone', 'attack', 0]];
  let featI = 0, onHome = true;
  const pH = bind(stH, mH, (i, n) => { const [id, ph] = FEAT[featI]; return { bug: `${sname(MG[id])} · ${NAMES[ph]} · ${i + 1}/${n}`, title: `${MG[id].name} — ${NAMES[ph]}` }; }, null, () => { setTimeout(() => { if (!onHome) return; featI = (featI + 1) % FEAT.length; loadFeat(); }, 1800); });
  function loadFeat() {
    const [id, ph, vi] = FEAT[featI], m = MG[id], v = m.moves[ph][vi];
    stH.setTeam(m.team, famLab(m));
    $('featCap').innerHTML = `Now showing: <a href="${href('m-' + id)}">${esc(m.name)}</a>, ${esc(NAMES[ph].toLowerCase())}${v.label ? ' (' + esc(v.label) + ')' : ''}. Click a manager below to explore every phase.`;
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
  function renderGrid() {
    $('chips').innerHTML = [['all', 'All'], ['real', 'With a Real move'], ...Object.keys(D.SCHOOLS).map(k => [k, D.SCHOOLS[k].name])].map(([k, n]) => `<button class="chip" data-f="${k}" aria-pressed="${k === filter}">${esc(n)}</button>`).join('');
    const q = $('search').value.trim().toLowerCase();
    const keep = m => (filter === 'all' || (filter === 'real' ? !!m.real : m.school === filter)) && (!q || (m.name + ' ' + m.ver + ' ' + m.now).toLowerCase().includes(q));
    const byReal = (a, b) => (!!b.real - !!a.real);
    const list = D.M.filter(m => !m.legend && keep(m)).sort(byReal), legends = D.M.filter(m => m.legend && keep(m)).sort(byReal);
    $('schoolNote').textContent = filter === 'all' || filter === 'real' ? `${list.length} managers · full moves for every phase · ${D.M.filter(m => !m.legend && m.real).length} with real goals rebuilt from match data` : D.SCHOOLS[filter].note;
    const card = m => `<a class="card" href="${href('m-' + m.id)}">${thumb(m)}<span class="r">${sideTag(m.school)}${m.real ? `<span class="badge">${m.reals.length > 1 ? m.reals.length + ' Real moves' : 'Real move'}</span>` : ''}</span><span class="ct"><span class="tx"><h3>${esc(m.name)}</h3><span class="v">${esc(m.ver)} · ${esc(m.form || D.FAM[m.fam].name)}</span></span>${FP ? `<span class="fpc" title="Style fingerprint">${fpSVG(FP.F[m.id], FP.avg)}</span>` : ''}</span><span class="now">${m.legend ? esc(m.now) : `Now: <b>${esc(m.now)}</b>`}</span></a>`;
    $('grid').innerHTML = list.length ? list.map(card).join('') : '<p class="muted">No managers match that search.</p>';
    $('legends').hidden = !legends.length; $('lgrid').innerHTML = legends.map(card).join('');
  }
  $('chips').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; filter = b.dataset.f; renderGrid(); });
  $('search').addEventListener('input', renderGrid);
  renderGrid();

  /* ---------- profile ---------- */
  const stP = Stage($('stP')), mP = Motion();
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
    $('s4l').textContent = r ? r.k : 'From the data'; $('s4').innerHTML = r ? `${r.v}<small>${r.u}</small>` : '–';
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
    $('phText').textContent = r.note; $('phNote').textContent = r.track ? 'Rebuilt from tracking data: every player in the broadcast picture is placed 20 times a second, so the off-ball runs are real too. The few players out of the picture hold their team’s shape around the ball.' : r.s360 ? 'Rebuilt from StatsBomb open data. Every touch comes from the match events, and every player the camera could see is placed from StatsBomb 360 freeze-frames at each event. Players out of shot hold their team’s shape around the ball.' : 'Rebuilt from StatsBomb open event data. Every touch (who, where and when) is real. Event data does not record players away from the ball, so they hold their team’s shape around the ball and run to where the data next places them.';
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
  function renderLearn() {
    const all = Object.entries(A.C);
    $('learnIdx').innerHTML = CATS.map(cat => { const list = all.filter(([, c]) => c.cat === cat); return list.length ? `<section class="lcat"><h2>${cat}</h2><div class="lgrid">${list.map(([id, c]) => `<a class="lcard" href="${href('c-' + id)}"><h3>${c.name}</h3><p>${c.sum}</p><span class="who">${c.who.slice(0, 4).map(w => MG[w] ? sname(MG[w]) : '').join(' · ')}${c.who.length > 4 ? ` +${c.who.length - 4}` : ''}</span><span class="rt">${minutes(c.words)} min</span></a>`).join('')}</div></section>` : ''; }).join('');
  }
  function renderConcept(id) {
    const c = A.C[id];
    $('conc').innerHTML = `<header><p class="eyebrow">${c.cat} · ${minutes(c.words)} min read</p><h1>${c.name}</h1><p class="dek">${c.sum}</p></header>
      ${figSVG(c.fig)}
      <div class="cbody"><div class="article">${sectionsHTML(c.secs, A, MG, 's')}</div>
      <div class="cside"><p class="eyebrow">Who uses it</p><ul class="chips">${c.who.filter(w => MG[w]).map(w => `<li><a href="${href('m-' + w)}">${MG[w].name}</a></li>`).join('')}</ul>
      ${c.see.filter(s => A.C[s]).length ? `<p class="eyebrow" style="margin-top:22px">See also</p><ul class="chips">${c.see.filter(s => A.C[s]).map(s => `<li><a href="${href('c-' + s)}">${A.C[s].name}</a></li>`).join('')}</ul>` : ''}</div></div>`;
  }
  document.addEventListener('click', e => { const a = e.target.closest('a[data-jump]'); if (!a) return; e.preventDefault(); const t = document.getElementById(a.getAttribute('href').slice(1)); if (t) t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); });

  function renderProfile(m) {
    cur = m; renderDeep(m);
    $('pSchool').outerHTML = `<span class="school" id="pSchool" style="--sc:var(--sc-${m.school})">${esc(D.SCHOOLS[m.school].name)}${m.legend ? ' <span class="badge">Legend</span>' : ''}${m.real ? ' <span class="badge">Real move</span>' : ''}</span>`;
    $('pName').textContent = m.name; $('pVer').textContent = `Version shown: ${m.ver}`; $('pThesis').textContent = m.thesis || m.idea;
    $('pMeta').innerHTML = `<dt>${m.legend ? 'Today' : 'Now'}</dt><dd>${esc(m.now)}</dd><dt>Teamsheet</dt><dd>${esc(m.form || D.FAM[m.fam].name)}</dd><dt>Record</dt><dd>${esc(m.honours)}</dd>`;
    $('toCompare').onclick = () => { cmp.a = m.id; };
    const rel = (m.rel || []).filter(id => MG[id]).map(id => `<a class="btn" href="${href('m-' + id)}">${esc(MG[id].name)}</a>`).join('');
    const views = (m.views || []).map(([who, txt, url]) => `<li><b>${url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(who)}</a>` : esc(who)}</b>${esc(txt)}</li>`).join('');
    const st = m.stats;
    $('dossier').innerHTML = `
      ${st ? `<section class="wide numbers"><h2>By the numbers</h2><p class="eyebrow">${esc(st.title)}</p><dl class="nums">${st.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${st.note ? `<p class="small">${esc(st.note)}</p>` : ''}</section>` : ''}
      ${FP ? `<section class="wide fpsec"><h2>Style fingerprint</h2><div class="fpw">${fpSVG(FP.F[m.id], FP.avg, true)}<div><p>${fpWords(FP.F[m.id], FP.avg).length ? `Compared with the other ${D.M.length - 1} managers on the site, ${esc(sname(m))}’s teams stand out for ${fpWords(FP.F[m.id], FP.avg).join(' and ')}.` : `${esc(sname(m))}’s teams sit close to the middle of the pack on all five measures.`}</p><p class="small">Measured from the four shapes drawn on this page (build-up, attack, press and block), then scaled against every manager here. The filled shape is ${esc(sname(m))}; the dashed outline is the average of all managers.</p></div></div></section>` : ''}
      <section><h2>The idea</h2><p>${esc(m.idea)}</p><p><b>In transition.</b> ${esc(m.trans)}</p>${m.setp ? `<p><b>Set pieces.</b> ${esc(m.setp)}</p>` : ''}</section>
      <section><h2>Signature roles</h2><ul class="list">${m.roles.map(([a, b]) => `<li><b>${esc(a)}</b>${esc(b)}</li>`).join('')}</ul></section>
      ${views ? `<section class="wide"><h2>What analysts say</h2><ul class="list views">${views}</ul></section>` : ''}
      <section><h2>Matches to watch</h2><ul class="list">${m.matches.map(([a, b, c]) => `<li><b>${esc(a)}</b><small>${esc(b)}</small>${esc(c)}</li>`).join('')}</ul></section>
      <section><h2>How it evolved</h2><p>${esc(m.evo)}</p></section>
      <section><h2>Strengths and weak spots</h2><div class="sw2"><div><span>Strength</span>${esc(m.str)}</div><div><span>How opponents beat it</span>${esc(m.weak)}</div></div></section>
      <section><h2>Family tree</h2><p>Influenced by ${esc(m.infl)}.</p>${rel ? `<div class="related">${rel}</div>` : ''}</section>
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
  const vsMoves = a => { const out = []; for (const p of ['attack', 'build', 'setp']) if (MG[a].moves[p]) MG[a].moves[p].forEach((v, i) => { if (v.side === 'att' && (p !== 'build' || v.states[v.states.length - 1].ball.x > 75)) out.push({ p, i, label: NAMES[p] + (v.label ? ' · ' + v.label : '') }); }); return out; };
  const fillMoves = () => { $('vsP').innerHTML = vsMoves($('vsA').value).map((m, k) => `<option value="${k}">${esc(m.label)}</option>`).join(''); };
  function defender(dm) {
    const base = P(dm.ph.block.p).map(p => ({ x: 105 - p.x, y: 68 - p.y })), ref = { x: 47, y: 34 }, man = dm.ph.block.man; let marks = null;
    return (att, b) => {
      let d = shiftAll(base, ref, b, man ? { x: 0.5, y: 0.35 } : { x: 0.4, y: 0.5 }, true);
      if (man) { if (!marks) { const used = new Set(); marks = d.map((p, i) => { if (!i) return -1; let bi = -1, bd = 1e9; att.forEach((q, j) => { if (!j || used.has(j)) return; const dd = dist(p, q); if (dd < bd) { bd = dd; bi = j; } }); used.add(bi); return bi; }); } d = d.map((p, i) => i && marks[i] > 0 ? toward(att[marks[i]], THEIR_GOAL, 1.8) : p); }
      const st = dm.sty || (dm.sty = styleOf(dm)); d = holdLine(settle(d, b, 105, st), b, 105); pressBall(d, b, 105, 14, null, st.up > 0.4); return d;
    };
  }
  const vsStates = (aid, mv, did) => simulate(MG[aid].moves[mv.p][mv.i], defender(MG[did]));
  const finalIdx = list => { let k = 0; list.forEach((s, i) => { if (s.ball.x < 100) k = i; }); return k; };
  const pV = bind(stV, mV, (i, n) => ({ bug: `v ${sname(MG[$('vsD').value])} · ${i + 1}/${n}`, title: `${MG[$('vsA').value].name} attacks, ${MG[$('vsD').value].name} defends  ${i + 1}/${n}` }), p => { $('vPlay').textContent = p.playing ? 'Pause' : (p.i >= p.list.length - 1 ? 'Replay' : 'Play'); $('vPrev').disabled = p.i === 0; $('vNext').disabled = p.i >= p.list.length - 1; });
  $('vPlay').onclick = () => pV.play(); $('vPrev').onclick = () => { pV.stop(); pV.show(pV.i - 1); }; $('vNext').onclick = () => { pV.stop(); pV.show(pV.i + 1); };
  $('vShadow').onchange = e => { stV.shadow = e.target.checked; }; $('vSpace').onchange = e => { stV.space = e.target.checked; };
  wireMode($('v-versus'), stV, () => { pV.stop(); pV.show(pV.i, true); });
  function vsRun(play) {
    const aid = $('vsA').value, mv = vsMoves(aid)[+$('vsP').value || 0], did = $('vsD').value;
    stV.setTeam(MG[aid].team, famLab(MG[aid]));
    const list = vsStates(aid, mv, did);
    const scores = D.M.map(m => { const l = vsStates(aid, mv, m.id), s = l[finalIdx(l)]; return { m, v: boxShare(s.team, s.opp) }; }).sort((a, b) => b.v - a.v);
    const mine = scores.find(x => x.m.id === did), rank = scores.indexOf(mine) + 1, sfx = n => ['th', 'st', 'nd', 'rd'][n % 10 > 3 || [11, 12, 13].includes(n % 100) ? 0 : n % 10];
    $('vsHead').textContent = `${MG[aid].name}’s ${mv.label.toLowerCase()} against ${MG[did].name}’s defence`;
    $('vsBig').textContent = Math.round(mine.v * 100) + '%';
    $('vsVerdict').textContent = `of the penalty area is theirs at the final ball. ${rank === 1 ? 'No defence gives this move more room.' : rank === scores.length ? 'No defence shuts this move down harder.' : `The ${rank}${sfx(rank)} most open of 24.`} Toughest: ${scores[scores.length - 1].m.name}. Most open: ${scores[0].m.name}.`;
    $('vsRank').innerHTML = scores.map(x => `<li class="${x.m.id === did ? 'on' : ''}"><span>${esc(x.m.name)}</span><i style="width:${Math.max(2, Math.round(x.v * 100))}%"></i><b>${Math.round(x.v * 100)}%</b></li>`).join('');
    const pick = [scores[scores.length - 1], mine, scores[0]].filter((x, i, a) => a.indexOf(x) === i);
    $('vsShapes').innerHTML = pick.map(x => { const l = vsStates(aid, mv, x.m.id), st = l[finalIdx(l)]; return `<figure class="mini"><svg viewBox="-2 -2 109 72" role="img" aria-label="${esc(x.m.name)}’s defence at the final ball">${miniPitch(st, MG[aid].team)}</svg><figcaption><b>${x === scores[scores.length - 1] ? 'Toughest' : x === scores[0] ? 'Most open' : 'Selected'}</b> ${esc(x.m.name)} · ${Math.round(x.v * 100)}%</figcaption></figure>`; }).join('');
    pV.load(list); if (play && !reduce) pV.play();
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

  /* ---------- compare (whiteboard) ---------- */
  const cmp = { a: 'guardiola', b: 'simeone', ph: 'block', on: false };
  const sA = Stage($('stCA'), { noCaption: true }), sB = Stage($('stCB'), { noCaption: true }), mA = Motion(), mB = Motion();
  [sA, sB].forEach(s => { s.setMode('2d'); s.space = false; });
  const opts = D.M.map(m => `<option value="${m.id}">${esc(m.name)} · ${esc(m.ver)}</option>`).join('');
  $('cA').innerHTML = opts; $('cB').innerHTML = opts;
  $('cPh').innerHTML = PH_ORDER.slice(0, 5).map(k => `<button class="btn" data-k="${k}">${NAMES[k]}</button>`).join('');
  $('cPh').addEventListener('click', e => { const b = e.target.closest('[data-k]'); if (!b) return; cmp.ph = b.dataset.k; renderCompare(); });
  $('cA').onchange = e => { cmp.a = e.target.value; renderCompare(); }; $('cB').onchange = e => { cmp.b = e.target.value; renderCompare(); };
  function cmpSide(stage, motion, m, k) {
    const s = keyState(m, cmp.ph);
    stage.setTeam(m.team, famLab(m)); motion.go(s, { dur: 1200 }); stage.show({ ...s, arrows: [], vac: [] }, { title: `${m.name} — ${NAMES[cmp.ph]}`, T: 1200 });
    const r = measure(s.team, s.ball, cmp.ph);
    $(`c${k}Name`).textContent = m.name; $(`c${k}Ver`).innerHTML = `${esc(m.ver)} · ${sideTag(m.school)}`;
    $(`c${k}Stats`).innerHTML = `<tr><td>Back line</td><td>${Math.round(r.line)} m</td></tr><tr><td>Team length</td><td>${Math.round(r.length)} m</td></tr><tr><td>Team width</td><td>${Math.round(r.width)} m</td></tr>`;
    $(`c${k}Text`).textContent = cmp.ph === 'sheet' ? `${m.form || D.FAM[m.fam].name} on the teamsheet.` : m.ph[cmp.ph].t;
  }
  function renderCompare() {
    if (cmp.a === cmp.b) cmp.b = cmp.a === 'simeone' ? 'guardiola' : 'simeone';
    $('cA').value = cmp.a; $('cB').value = cmp.b;
    [...$('cPh').children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.k === cmp.ph)));
    cmpSide(sA, mA, MG[cmp.a], 'A'); cmpSide(sB, mB, MG[cmp.b], 'B');
  }
  loops.push(now => { if (!cmp.on) return; [[mA, sA], [mB, sB]].forEach(([m, s]) => { if (m.team) { m.update(now); s.draw(m.frame(now), now); } }); });

  /* ---------- puzzle (whiteboard, labels hidden) ---------- */
  const sZ = Stage($('stZ'), { noCaption: true }), mZ = Motion(); sZ.setMode('2d');
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, todayKey = iso(today), yest = new Date(today); yest.setDate(yest.getDate() - 1);
  const puzzleNo = Math.max(1, Math.round((today - new Date(2026, 10, 15)) / 864e5) + 1);
  let seed = +todayKey.replace(/-/g, '') * 7 + 3; const rng = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  rng(); rng();
  const pzM = D.M[Math.floor(rng() * D.M.length)], pzPh = ['build', 'attack', 'block'][Math.floor(rng() * 3)];
  const others = D.M.filter(m => m !== pzM), same = others.filter(m => m.school === pzM.school), pick = [];
  if (same.length) pick.push(same[Math.floor(rng() * same.length)]);
  while (pick.length < 3) { const c = others[Math.floor(rng() * others.length)]; if (!pick.includes(c)) pick.push(c); }
  const pzOpts = [pzM, ...pick].map(m => ({ m, r: rng() })).sort((a, b) => a.r - b.r).map(o => o.m);
  let pzOn = false;
  const store = { get() { try { return JSON.parse(localStorage.getItem('pitchtheory.v1')) || {}; } catch (_) { return {}; } }, set(v) { try { localStorage.setItem('pitchtheory.v1', JSON.stringify(v)); } catch (_) {} } };
  const saved = store.get(); saved.days = saved.days || {};
  let streak = saved.streak || 0, tries = (saved.days[todayKey] && saved.days[todayKey].tries) || [];
  function pzShow(reveal) {
    const s = keyState(pzM, pzPh);
    sZ.setTeam(reveal ? pzM.team : { ...teamOf('x'), kit: '#c62a1f', txt: '#fff' }, famLab(pzM)); sZ.setLabels(!!reveal);
    mZ.go({ ...s, opp: null }, { snap: true }); sZ.show({ ...s, arrows: [], vac: [], zones: [], spot: [], float: [], rest: reveal ? s.rest : [] }, { title: reveal ? `${pzM.name} — ${NAMES[pzPh]}` : `Puzzle #${puzzleNo}` });
  }
  $('pzPhase').textContent = `Phase: ${NAMES[pzPh].toLowerCase()}`; $('pzClue').textContent = 'Which manager’s team is this?';
  $('pzOpts').innerHTML = pzOpts.map(m => `<button class="opt" data-id="${m.id}">${esc(m.name)}</button>`).join('');
  function pzPaint() {
    const solved = tries.includes(pzM.id), out = solved || tries.length >= 2;
    [...$('pzOpts').children].forEach(b => { const id = b.dataset.id; b.classList.toggle('wrong', tries.includes(id) && id !== pzM.id); b.classList.toggle('correct', out && id === pzM.id); b.disabled = out || tries.includes(id); });
    if (!out && tries.length === 1) $('pzClue').textContent = `Not that one. Hint: this coach belongs to the ${D.SCHOOLS[pzM.school].name.toLowerCase()} school. One guess left.`;
    if (out) {
      pzShow(true); $('pzResult').hidden = false;
      $('pzVerdict').textContent = solved ? (tries.length === 1 ? 'First time' : 'Got it on the second try') : `It was ${pzM.name}`;
      $('pzWhy').textContent = `${pzM.ver}. ${pzM.ph[pzPh].t}`; $('pzLink').href = href('m-' + pzM.id); $('pzLink').textContent = `Open ${pzM.name}’s profile`;
      $('pzShare').textContent = `Pitch Theory #${puzzleNo} ${tries.map(id => id === pzM.id ? '🟩' : '🟥').join('')}${solved ? '' : ' ⬛'}\nStreak ${streak}`;
      const nx = new Date(today); nx.setDate(nx.getDate() + 1); const ms = nx - Date.now(); $('pzNext').textContent = `next puzzle in ${Math.floor(ms / 36e5)}h ${String(Math.floor(ms % 36e5 / 6e4)).padStart(2, '0')}m`;
    }
    $('pzStreak').textContent = streak;
  }
  $('pzOpts').addEventListener('click', e => {
    const b = e.target.closest('.opt'); if (!b || b.disabled) return;
    tries.push(b.dataset.id); const solved = b.dataset.id === pzM.id;
    if (solved || tries.length >= 2) { const cont = saved.last === iso(yest) || saved.last === todayKey; streak = solved ? (saved.last === todayKey ? streak : (cont ? streak + 1 : 1)) : 0; saved.streak = streak; saved.last = todayKey; }
    saved.days[todayKey] = { tries }; store.set(saved); pzPaint();
  });
  $('pzCopy').onclick = () => { const t = $('pzShare').textContent, fb = () => { const r = document.createRange(); r.selectNodeContents($('pzShare')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); $('pzMsg').textContent = 'Selected. Copy it with your keyboard or a long-press.'; }; try { navigator.clipboard.writeText(t).then(() => { $('pzMsg').textContent = 'Copied.'; }, fb); } catch (_) { fb(); } };
  loops.push(now => { if (pzOn && mZ.team) { mZ.update(now); sZ.draw(mZ.frame(now), now); } });

  /* ---------- router ---------- */
  const VIEWS = ['managers', 'profile', 'versus', 'compare', 'puzzle', 'learn', 'concept', 'method'];
  const HOME_TITLE = 'Pitch Theory: how the best coaches really play';
  const FIXED_META = {
    managers: [HOME_TITLE, 'Watch the teams of 26 of today’s best football managers and 10 legends move, phase by phase, on a 3D match camera or a coach’s whiteboard, with real goals from match data and in-depth guides.'],
    versus: ['Manager vs Manager · Pitch Theory', 'Pick any manager’s attacking move and any manager’s defence, and watch them play out on the pitch with the space each side wins.'],
    compare: ['Compare managers · Pitch Theory', 'Two managers side by side in the same phase: back line, length, width and who leaves his position.'],
    puzzle: ['Daily puzzle · Pitch Theory', 'One team shape a day from one of the managers or legends. Two guesses to name the coach.'],
    learn: ['Tactics explained · Pitch Theory', 'Football tactics explained one idea at a time: half-spaces, rest defence, the third man, pressing traps and more, with diagrams and the managers who use them.'],
    method: ['How it works · Pitch Theory', 'How Pitch Theory animates managers’ playing styles, where the data comes from, and what the site can and cannot use.']
  };
  const clip = (t, n = 158) => { t = String(t).replace(/\s+/g, ' ').trim(); return t.length <= n ? t : t.slice(0, t.lastIndexOf(' ', n - 1)) + '…'; };
  function metaFor(k) {
    if (k.startsWith('m-')) { const m = MG[k.slice(2)]; return [`${m.name}’s tactics and playing style · Pitch Theory`, clip(`How ${m.name}’s teams play, phase by phase: ${m.thesis || m.idea}`)]; }
    if (k.startsWith('c-')) { const c = A.C[k.slice(2)]; return [`${c.name}: football tactics explained · Pitch Theory`, clip(c.sum)]; }
    return FIXED_META[k];
  }
  const ogImg = k => `${SITE}/img/og/${k.startsWith('m-') || k.startsWith('c-') ? k : 'home'}.jpg`;
  function setMeta(k) {
    const [t, d] = metaFor(k), url = SITE + pathOf(k);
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
    if (HASHMODE) return KEY_RE.test(h) ? h : (lastKey || 'managers');
    return keyOf(location.pathname) || 'managers';
  }
  const valid = k => KEY_RE.test(k) && (!k.startsWith('m-') || MG[k.slice(2)]) && (!k.startsWith('c-') || A.C[k.slice(2)]);
  function go(k) {
    if (!valid(k)) k = 'managers';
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
    let h = currentKey(); if (!valid(h)) h = 'managers';
    if (h === lastKey) return;
    lastKey = h;
    let v = h.startsWith('m-') ? 'profile' : h.startsWith('c-') ? 'concept' : h;
    setMeta(h);
    if (v === 'learn') renderLearn();
    if (v === 'concept') renderConcept(h.slice(2));
    VIEWS.forEach(k => { $('v-' + k).hidden = k !== v; });
    document.querySelectorAll('[data-nav]').forEach(a => { if (a.dataset.nav === (v === 'profile' ? 'managers' : v === 'concept' ? 'learn' : v)) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    onHome = v === 'managers'; onP = v === 'profile'; onV = v === 'versus'; cmp.on = v === 'compare'; pzOn = v === 'puzzle';
    if (!onHome) pH.stop(); if (!onP) { pP.stop(); repStop(); } if (!onV) pV.stop();
    if (onHome && !pH.playing) loadFeat();
    if (onP) renderProfile(MG[h.slice(2)]);
    if (onV && !bootedV) { bootedV = true; vsRun(true); }
    if (cmp.on) renderCompare();
    if (pzOn) { pzShow(tries.includes(pzM.id) || tries.length >= 2); pzPaint(); }
    const anchor = !HASHMODE && /^#[ds]-/.test(location.hash) && document.getElementById(location.hash.slice(1));
    if (anchor) anchor.scrollIntoView(); else window.scrollTo(0, 0);
    document.documentElement.dataset.view = h;
  }
  window.addEventListener(HASHMODE ? 'hashchange' : 'popstate', route);
  if (!HASHMODE) window.addEventListener('hashchange', route);
  route();
}

const getJSON = u => fetch(u).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });
Promise.all([getJSON(BASE + 'data/site.json'), getJSON(BASE + 'data/articles.json').catch(() => ({ M: {}, C: {} }))]).then(([D, A]) => boot(D, A)).catch(err => { const l = document.querySelector('.loading'); if (l) l.textContent = 'The manager data could not load. Reload the page to try again.'; console.error(err); });
