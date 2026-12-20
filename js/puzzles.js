/* Stop the goal: rewind a recreated goal and move one defender before the pass.
   The rules, the moments and the checks live in games.js. */
import { PITCH_LINES } from './engine.js';
import { STOP, STOP_R, stopCheck, stopRegions } from './games.js';

const RM_NS = 'http://www.w3.org/2000/svg';
const rmR = n => Math.round(n * 10) / 10;
const rmEl = (tag, at = {}, parent) => { const e = document.createElementNS(RM_NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (parent) parent.appendChild(e); return e; };
const rmHyp = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const rmCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const rmClamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* a striped grass pitch */
function rmPitch(svg) {
  rmEl('rect', { x: -40, y: -40, width: 185, height: 148, class: 'rm-grass' }, svg);
  const st = rmEl('g', { class: 'rm-stripes' }, svg);
  for (let i = 0; i < 14; i += 2) rmEl('rect', { x: i * 7.5, y: -40, width: 7.5, height: 148 }, st);
  const ln = rmEl('g', { class: 'rm-lines' }, svg);
  PITCH_LINES.forEach(pts => rmEl('path', { d: pts.map((p, k) => `${k ? 'L' : 'M'}${rmR(p.x)} ${rmR(p.y)}`).join('') }, ln));
  [[52.5, 34], [11, 34], [94, 34]].forEach(([x, y]) => rmEl('circle', { cx: x, cy: y, r: .3, class: 'rm-spot' }, svg));
  const net = rmEl('g', { class: 'rm-net' }, svg);
  for (let y = 30.34; y < 37.7; y += .9) rmEl('path', { d: `M105 ${rmR(y)}H107` }, net);
  for (let x = 105.6; x < 107; x += .7) rmEl('path', { d: `M${rmR(x)} 30.34V37.66` }, net);
}

const GAMES = [
  { id: 'stop', name: 'Stop the goal', line: 'Move one defender, change the goal', levels: STOP.map(g => g.title),
    rules: 'Watch the goal first. Then rewind: you may move one defender up to 5 m before the pass. Everyone, him included, then makes exactly the run they made before, so you are fixing a starting position, not a decision. If the pass goes within a metre of your defender he cuts it out. These goals are recreated so the positions are exact; each one has been checked by computer, and only one defender can stop it.' }
];

export function initPuzzles($) {
  const board = $('rmBoard'), stage = $('rmStage');
  const phone = () => matchMedia('(max-width:700px)').matches;
  let on = false, raf = 0, last = 0, game = 'stop', lvl = 0, S = null, token = 0;
  const done = {};
  /* ---------- the board ---------- */
  function build(sc, olabels) {
    board.innerHTML = '';
    const svg = rmEl('svg', { viewBox: '-3 -3 111 74', class: 'rm-svg', tabindex: '0', role: 'application', 'aria-label': 'Puzzle pitch' }, board);
    rmPitch(svg);
    const L = { svg, ghost: rmEl('g', { class: 'rm-ghost' }, svg), tails: rmEl('g', { class: 'rm-tails' }, svg), under: rmEl('g', {}, svg), trail: rmEl('path', { class: 'rm-trail' }, svg), ppl: rmEl('g', {}, svg), marks: rmEl('g', {}, svg), top: rmEl('g', {}, svg) };
    const n = sc.at(0), nT = n.T.length;
    L.tail = [...n.T, ...n.O].map((_, j) => rmEl('path', { class: j < nT ? 'us' : 'them' }, L.tails));
    L.P = [...n.T, ...n.O].map((_, j) => {
      const us = j < nT, g = rmEl('g', { class: 'rm-p ' + (us ? 'us' : 'them') }, L.ppl); rmEl('circle', { r: 1.55 }, g);
      const lab = us ? sc.labels[j] : olabels[j - nT]; if (lab) rmEl('text', { y: .48, 'text-anchor': 'middle' }, g).textContent = lab; return g;
    });
    L.ball = rmEl('g', { class: 'rm-ball' }, L.top); rmEl('ellipse', { cx: .35, cy: .45, rx: .75, ry: .45, class: 'sh' }, L.ball); L.ballC = rmEl('circle', { r: .72 }, L.ball);
    svg.addEventListener('pointerdown', e => { if (!S?.tap) return; e.preventDefault(); svg.setPointerCapture?.(e.pointerId); S.tap(pt(e)); });
    svg.addEventListener('pointermove', e => { if (S?.drag && e.buttons) S.drag(pt(e)); });
    return L;
  }
  function pt(e) { const s = S.L.svg, p = s.createSVGPoint(); p.x = e.clientX; p.y = e.clientY; const q = p.matrixTransform(s.getScreenCTM().inverse()); return { x: q.x, y: q.y }; }
  function frame(t) { const F = S.sc.at(t); return S.mod ? S.mod(F, t) : F; }
  function draw(t) {
    const F = frame(t), L = S.L, all = [...F.T, ...F.O], k = (phone() ? 1.3 : 1) * rmClamp((S.cam ? S.cam.w : 90) / 80, .42, 1);
    all.forEach((p, j) => L.P[j].setAttribute('transform', `translate(${rmR(p.x)} ${rmR(p.y)}) scale(${k})`));
    const back = [.25, .5, .75].map(d => frame(Math.max(0, t - d)));
    all.forEach((p, j) => { let d = `M${rmR(p.x)} ${rmR(p.y)}`; back.forEach(b => { const q = [...b.T, ...b.O][j]; d += `L${rmR(q.x)} ${rmR(q.y)}`; }); L.tail[j].setAttribute('d', d); });
    L.ball.setAttribute('transform', `translate(${rmR(F.B.x)} ${rmR(F.B.y)}) scale(${k.toFixed(2)})`);
    L.ballC.setAttribute('r', (.72 * (1 + (F.lift || 0) * .6)).toFixed(2));
    if (S.trail) { S.trailD += `L${rmR(F.B.x)} ${rmR(F.B.y)}`; L.trail.setAttribute('d', S.trailD); }
    if (S.extra) S.extra(t);
  }
  /* camera: a view is { x, y, w } in pitch metres */
  function camStep(dt, snap) {
    if (!board.clientWidth || !board.clientHeight) return;
    const r = board.clientWidth / board.clientHeight, T0 = S.view || { x: 52.5, y: 34, w: 111 };
    const w = phone() ? Math.min(T0.w, 80) : T0.w, h = w / r;
    const T = { w, x: w >= 113 ? 52.5 : rmClamp(T0.x, -4 + w / 2, 109 - w / 2), y: h >= 76 ? 34 : rmClamp(T0.y, -4 + h / 2, 72 - h / 2) };
    const C = S.cam || (S.cam = { ...T }), k = snap || rmCalm() ? 1 : 1 - Math.exp(-dt * 2.6);
    C.x += (T.x - C.x) * k; C.y += (T.y - C.y) * k; C.w += (T.w - C.w) * k;
    S.L.svg.style.setProperty('--z', rmClamp(C.w / 80, .42, 1).toFixed(3));
    S.L.svg.setAttribute('viewBox', `${(C.x - C.w / 2).toFixed(2)} ${(C.y - C.w / r / 2).toFixed(2)} ${C.w.toFixed(2)} ${(C.w / r).toFixed(2)}`);
  }
  /* play the clock from now to `to`; resolves when it gets there. A newer game cancels older waits. */
  const runTo = (to, speed = 1) => { const my = token; return new Promise(res => { S.run = { to, speed, res: () => my === token && res() }; }); };
  function tick(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    if (S && S.L) {
      if (S.clock) { const left = S.clock.end - now; $('rmScore').textContent = left > 0 ? Math.ceil(left / 1000) : ''; if (left <= 0) { const f = S.clock.fn; S.clock = null; f(); } }
      if (S.run) { const R = S.run; S.t = Math.min(R.to, S.t + dt * (rmCalm() ? 99 : R.speed)); if (S.t >= R.to - 1e-6) { S.run = null; R.res(); } }
      draw(S.t); camStep(dt);
    }
    raf = requestAnimationFrame(tick);
  }
  const startLoop = () => { if (!raf && on) { last = performance.now(); raf = requestAnimationFrame(tick); } };
  const stopLoop = () => { cancelAnimationFrame(raf); raf = 0; };
  addEventListener('resize', () => { if (S?.L) camStep(0, true); });

  /* ---------- the frame around the pitch ---------- */
  function card(html) { const c = $('rmCard'); c.innerHTML = html; c.hidden = !html; stage.classList.toggle('carded', !!html); }
  let acts = [];
  function bar(html, buttons = []) {
    $('rmSay').innerHTML = html; acts = buttons;
    $('rmActs').innerHTML = buttons.map((b, i) => `<button class="btn${b.solid ? ' solid' : ''}" type="button" data-i="${i}">${b.t}</button>`).join('');
  }
  $('rmActs').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && acts[+b.dataset.i]) acts[+b.dataset.i].fn(); });
  $('rmCard').addEventListener('click', e => { const b = e.target.closest('[data-go]'); if (b && S?.go) { card(''); S.go(); stage.scrollIntoView({ behavior: rmCalm() ? 'auto' : 'smooth', block: phone() ? 'end' : 'nearest' }); } });
  function hud(score) {
    const G = GAMES.find(g => g.id === game);
    $('rmHudT').textContent = G.name;
    $('rmLv').innerHTML = G.levels.map((t, i) => `<button type="button" data-l="${i}" aria-pressed="${i === lvl}" title="${t}">Level ${i + 1}${done[game + i] ? ' ✓' : ''}</button>`).join('');
    $('rmScore').textContent = score ?? '';
  }
  $('rmLv').addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) load(game, +b.dataset.l); });
  function story(html) { $('rmStory').innerHTML = html; $('rmStory').hidden = !html; }
  const intro = (eyebrow, h, p, go) => card(`<p class="eyebrow">${eyebrow}</p><h2>${h}</h2><p>${p}</p><div class="rm-row"><button class="btn solid" data-go="1">${go}</button></div>`);
  const ring = (g, p, r, cls) => rmEl('circle', { cx: rmR(p.x), cy: rmR(p.y), r, class: cls }, g);
  const label = (g, p, txt, cls = 'rm-dist', dy = -2.6) => { const t = rmEl('text', { x: rmR(p.x), y: rmR(p.y + dy), 'text-anchor': 'middle', class: cls }, g); t.textContent = txt; return t; };
  function nearest(list, p, max) { let k = -1, d = max; list.forEach((q, i) => { const dd = rmHyp(q, p); if (dd < d) { d = dd; k = i; } }); return k; }
  function next() {
    const G = GAMES[0];
    return lvl + 1 < G.levels.length ? { t: 'Next level', solid: true, fn: () => load('stop', lvl + 1) } : { t: 'Start again', solid: true, fn: () => load('stop', 0) };
  }

  /* ---------- stop the goal ---------- */
  function stop(i) {
    const G = STOP[i]; S = { sc: G.sc, t: 0, view: { x: 72, y: 34, w: 96 }, L: null }; S.L = build(G.sc, G.sc.olabels);
    let j = -1, off = { x: 0, y: 0 }, tries = 0, regions = null;
    hud(); story(''); draw(0); camStep(0, true);
    intro(`Stop the goal · Level ${i + 1}`, G.title, 'First watch how the goal is scored. Then we rewind, and you get to move one defender before the pass.', 'Watch the goal');
    S.mod = (F) => { if (j < 0) return F; const O = F.O.slice(); O[j] = { x: O[j].x + off.x, y: O[j].y + off.y }; return { ...F, O }; };
    S.go = async () => {
      S.view = { ...G.view, w: G.view.w + 14 };
      S.trail = true; const b = G.sc.at(0).B; S.trailD = `M${rmR(b.x)} ${rmR(b.y)}`; bar('Watch the goal…');
      await runTo(G.sc.dur, 1);
      label(S.L.marks, { x: 97, y: 24 }, 'Goal', 'rm-goal', 0);
      bar('<b>That is the goal.</b> Now fix it.', [{ t: 'Rewind', solid: true, fn: rewind }]);
    };
    function ghost() {
      const L = S.L; L.ghost.innerHTML = '';
      let d = ''; for (let t = G.freeze; t <= G.sc.dur; t += .05) { const B = G.sc.at(t).B; d += `${d ? 'L' : 'M'}${rmR(B.x)} ${rmR(B.y)}`; } rmEl('path', { d, class: 'rm-gball' }, L.ghost);
      if (j < 0) return;
      const p0 = G.sc.at(G.freeze).O[j]; ring(L.ghost, p0, STOP_R, 'rm-zone');
      let r = ''; for (let t = G.freeze; t <= G.pass[1]; t += .05) { const p = G.sc.at(t).O[j]; r += `${r ? 'L' : 'M'}${rmR(p.x + off.x)} ${rmR(p.y + off.y)}`; } rmEl('path', { d: r, class: 'rm-grun' }, L.ghost);
    }
    function rewind() {
      S.trail = false; S.L.trail.setAttribute('d', ''); S.L.marks.innerHTML = ''; S.t = G.freeze; S.view = G.view; j = -1; off = { x: 0, y: 0 }; ghost();
      bar('<b>Rewound to before the pass.</b> Tap one defender, then drag him up to 5 m. The dotted line is where the ball went.');
      const F0 = G.sc.at(G.freeze);
      S.tap = p => {
        if (j >= 0 && rmHyp(p, F0.O[j]) <= STOP_R + 1.2) { S.drag(p); return; }
        const k = nearest(F0.O, p, 3.5); if (k <= 0) return; j = k; off = { x: 0, y: 0 }; ghost();
        bar(`You have the <b>${G.sc.olabels[j]}</b>. Drag him within the circle. The dotted line from him is the run he will make from there.`, [{ t: 'Play it', solid: true, fn: play }]);
      };
      S.drag = p => { if (j < 0) return; const p0 = F0.O[j]; let dx = p.x - p0.x, dy = p.y - p0.y; const d = Math.hypot(dx, dy); if (d > STOP_R) { dx *= STOP_R / d; dy *= STOP_R / d; } off = { x: dx, y: dy }; ghost(); };
    }
    async function play() {
      S.tap = S.drag = null; tries++; bar(''); const hit = stopCheck(G, j, off);
      S.trail = true; const b = G.sc.at(G.freeze).B; S.trailD = `M${rmR(b.x)} ${rmR(b.y)}`;
      if (hit) {
        await runTo(hit.t, 1); ring(S.L.marks, hit.at, 2.4, 'rm-real'); label(S.L.marks, hit.at, 'Cut out!', 'rm-goal small', -3);
        done['stop' + i] = 1; hud('✓'); story(`<h2>The idea</h2><p>${G.idea}</p>`);
        bar(`<b>Cut out.</b> The ${G.sc.olabels[j]} gets there first${tries > 1 ? `, on try ${tries}` : ', first time'}.`, [{ t: 'Play again', fn: () => load('stop', i) }, next()]);
      } else {
        await runTo(G.sc.dur, 1); label(S.L.marks, { x: 97, y: 24 }, 'Still a goal', 'rm-goal small', 0);
        bar(`<b>Still a goal.</b> ${tries >= 2 ? 'Want a hint?' : 'Try another spot, or another defender.'}`, [{ t: 'Try again', solid: true, fn: rewind }, ...(tries >= 2 ? [{ t: 'Show me', fn: show }] : [])]);
      }
    }
    function show() {
      rewind(); regions = regions || stopRegions(G); const k = regions.findIndex(r => r.length); j = k;
      const p0 = G.sc.at(G.freeze).O[k]; off = regions[k][Math.floor(regions[k].length / 2)]; ghost();
      regions[k].forEach(o => rmEl('circle', { cx: rmR(p0.x + o.x), cy: rmR(p0.y + o.y), r: .3, class: 'rm-okdot' }, S.L.ghost));
      S.tap = null; S.drag = null;
      bar(`<b>The ${G.sc.olabels[k]}.</b> Anywhere in the dotted patch cuts out the pass.`, [{ t: 'Play it', solid: true, fn: play }]);
    }
  }

  /* ---------- picking a level ---------- */
  function load(g, l) {
    token++; if (S) { S.run = null; S.tap = S.drag = null; }
    game = g; lvl = l; bar('');
    $('gxRules').innerHTML = `<h2>How it works</h2><p>${GAMES[0].rules}</p>`;
    stop(l); startLoop();
  }

  /* ---------- the homepage teaser: the first goal, frozen before the pass ---------- */
  /* framed on the attacking half the goal is scored in: every player near the box, the goal in view, at a 7:5 board shape */
  function teaserBox(F) {
    const near = [...F.T, ...F.O, F.B].filter(p => p.x > 55), ys = [...near.map(p => p.y), 28, 40];
    let y0 = Math.min(...ys) - 5, h = Math.max(...ys) + 5 - y0;
    const x1 = 108, w = Math.max(x1 - Math.min(...near.map(p => p.x)) + 5, h * 1.4);
    if (w > h * 1.4) { const nh = w / 1.4; y0 -= (nh - h) / 2; h = nh; }
    return [x1 - w, y0, w, h].map(n => n.toFixed(1)).join(' ');
  }
  function paintHome() {
    const host = $('hpzArt'); if (!host || host.dataset.done) return; host.dataset.done = 1; host.innerHTML = '';
    $('hpzEye').textContent = 'Puzzle'; $('hpzH').textContent = 'Stop the goal';
    $('hpzSub').textContent = 'Watch a goal, rewind, then move one defender before the pass. Can you stop it?';
    $('hpzBtn').textContent = 'Try it';
    const G = STOP[0], F = G.sc.at(G.freeze), svg = rmEl('svg', { viewBox: teaserBox(F), class: 'rm-svg', role: 'img', 'aria-label': 'A goal about to be scored, frozen just before the pass' }, host); rmPitch(svg);
    F.T.forEach(p => { const g = rmEl('g', { class: 'rm-p us', transform: `translate(${rmR(p.x)} ${rmR(p.y)})` }, svg); rmEl('circle', { r: 1.2 }, g); });
    F.O.forEach(p => { const g = rmEl('g', { class: 'rm-p them', transform: `translate(${rmR(p.x)} ${rmR(p.y)})` }, svg); rmEl('circle', { r: 1.2 }, g); });
    rmEl('circle', { cx: rmR(F.B.x), cy: rmR(F.B.y), r: .75, class: 'rm-bal' }, svg);
  }

  return {
    view(v) {
      on = v === 'puzzle';
      if (v === 'home') paintHome();
      if (!on) { stopLoop(); return; }
      if (!S) load('stop', 0); else startLoop();
    }
  };
}
