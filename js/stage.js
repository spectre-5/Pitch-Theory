import { NS, clamp, dist, f2, rnd, hex, lum, reduce } from './util.js';
import { teamOf } from './teams.js';
import { curvePts, hull, GC, GR, control, contour, circlePts, rect, PITCH_LINES, dense, wobble, shapeOf } from './engine.js';

/* ======================= STAGE: 3D camera + whiteboard ======================= */
export let stageN = 0;
export function Stage(host, opts = {}) {
  const id = 'st' + (++stageN);
  host.innerHTML = `<div class="screen"><canvas aria-hidden="true"></canvas><svg role="img" aria-label="Whiteboard view of the move" hidden></svg><canvas class="cv2" aria-hidden="true" hidden></canvas>
    <div class="bug"><b></b><span></span></div><div class="tag"><span class="shp" hidden></span><span>Tactical cam</span><span class="slow" hidden>Slow-mo</span></div><div class="lower"><b></b><p></p></div><button class="fs" type="button" aria-label="Full screen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="fs-on" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><path class="fs-off" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button><p class="rot">Turn your phone sideways for a bigger pitch</p></div><div class="cap2"><b></b><p></p></div>`;
  if (opts.noCaption) host.classList.add('nocap');
  const scr = host.querySelector('.screen'), cv3 = scr.querySelector('canvas'), svg = scr.querySelector('svg'), c3 = cv3.getContext('2d'), cv2 = scr.querySelector('canvas.cv2'), c2 = cv2.getContext('2d');
  const X = { mode: '3d', shadow: true, space: false, labels: true, team: teamOf('klopp'), lab: [], decor: { arrows: [], spot: [], zones: [], rest: [], float: [], vac: [] }, info: { T: 1 }, t0: 0, cam: { x: 60, y: 34, zoom: 1 }, n: 0 };
  /* Motion history for the glide: the last half second of every player and the ball. A run faster than a jog leaves a
     fading trail and a light smear behind it; standing, walking and jogging draw nothing extra. Drawing only: the
     positions come from the engine untouched. */
  const hist = { T: Array.from({ length: 11 }, () => []), O: Array.from({ length: 11 }, () => []), B: [] };
  const KEEP = 520, SPR = 3.2;
  const track = (F, now) => {
    const add = (h, p) => { const l = h[h.length - 1]; if (l && (now - l.t > 300 || Math.hypot(p.x - l.x, p.y - l.y) > 9)) h.length = 0; h.push({ x: p.x, y: p.y, t: now }); while (h.length && now - h[0].t > KEEP) h.shift(); };
    F.T.forEach((p, i) => add(hist.T[i], p)); if (F.O) F.O.forEach((p, i) => add(hist.O[i], p)); else hist.O.forEach(h => { h.length = 0; });
    add(hist.B, F.B);
  };
  /* speed in metres a second over the last ~140 ms, and the unit direction of travel */
  const velo = h => { const n = h.length; if (n < 2) return { v: 0, dx: 0, dy: 0 }; const e = h[n - 1]; let o = h[0]; for (let k = n - 2; k >= 0; k--) { o = h[k]; if (e.t - o.t >= 140) break; } const dt = (e.t - o.t) / 1000; if (dt < .03) return { v: 0, dx: 0, dy: 0 }; const dx = e.x - o.x, dy = e.y - o.y, d = Math.hypot(dx, dy) || 1; return { v: d / dt, dx: dx / d, dy: dy / d }; };
  const vis = v => clamp((v - SPR) / 4.5, 0, 1);
  const sizes = () => { const r = cv3.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); if (r.width) { cv3.width = Math.round(r.width * dpr); cv3.height = Math.round(r.height * dpr); cv2.width = cv3.width; cv2.height = cv3.height; } };
  new ResizeObserver(sizes).observe(scr);
  /* full screen: a fixed overlay works everywhere (iPhone has no element full screen); where the browser allows it,
     real full screen and a landscape lock are added on top */
  const fsBtn = scr.querySelector('.fs');
  const full = on => {
    scr.classList.toggle('full', on); document.documentElement.classList.toggle('has-full', on);
    fsBtn.setAttribute('aria-label', on ? 'Exit full screen' : 'Full screen');
    if (on) { try { const r = scr.requestFullscreen && scr.requestFullscreen({ navigationUI: 'hide' }); if (r) r.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (_) {} }, () => {}); } catch (_) {} }
    else if (document.fullscreenElement === scr) { try { document.exitFullscreen(); } catch (_) {} }
  };
  fsBtn.onclick = () => full(!scr.classList.contains('full'));
  document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && scr.classList.contains('full')) full(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && scr.classList.contains('full')) full(false); });
  const VB = { x: -16.5, y: -6.8, w: 138, h: 77.6 };
  svg.setAttribute('viewBox', `${VB.x} ${VB.y} ${VB.w} ${VB.h}`);
  const el = (t, a, p) => { const e = document.createElementNS(NS, t); for (const k in a) if (a[k] != null) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; };
  el('defs', {}).innerHTML = `<linearGradient id="${id}sh" x1="0" y1="0" x2="1" y2="1"><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".55"/><stop offset=".58" stop-color="#fff" stop-opacity="0"/></linearGradient><linearGradient id="${id}sf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fdfdfb"/><stop offset="1" stop-color="#f1f2ef"/></linearGradient><linearGradient id="${id}al" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d9dde2"/><stop offset=".5" stop-color="#a7aeb6"/><stop offset="1" stop-color="#c7ccd2"/></linearGradient>`;
  el('rect', { x: VB.x, y: VB.y, width: VB.w, height: VB.h, fill: `url(#${id}al)` });
  el('rect', { x: VB.x + 1.3, y: VB.y + 1.3, width: VB.w - 2.6, height: VB.h - 2.6, fill: `url(#${id}sf)`, rx: .4 });
  const gh = el('g', { fill: 'none', stroke: '#8d949c', 'stroke-width': .9, opacity: .07, 'stroke-linecap': 'round' });
  [[[-12, 6], [-4, 2], [3, 10]], [[108, 58], [116, 52], [118, 62]], [[30, 60], [45, 64], [60, 58]], [[70, 6], [80, 2], [92, 9]]].forEach((pts, k) => el('path', { d: wobble(pts.map(([x, y]) => ({ x, y })), k + 5, .6) }, gh));
  const gTint = el('g', {}), tintImg = el('image', { x: 0, y: 0, width: 105, height: 68, preserveAspectRatio: 'none' }, gTint);
  const gLines = el('g', { fill: 'none', stroke: '#2c7a55', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  PITCH_LINES.forEach((pts, i) => { el('path', { d: wobble(dense(pts), i + 1, .07), 'stroke-width': .34, opacity: .9 }, gLines); el('path', { d: wobble(dense(pts), i + 31, .05), 'stroke-width': .12, opacity: .35, transform: 'translate(.09 .07)' }, gLines); });
  [[11, 34], [94, 34], [52.5, 34]].forEach(([x, y]) => el('circle', { cx: x, cy: y, r: .42, fill: '#2c7a55' }, gLines));
  const contourP = el('path', { fill: 'none', 'stroke-width': .26, 'stroke-linecap': 'round', opacity: .55 });
  const gZone = el('g', {}), gSmudge = el('g', { opacity: .09, fill: 'none', 'stroke-linecap': 'round' }), gArr = el('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  const trailP = el('path', { fill: 'none', stroke: '#2456c9', 'stroke-width': .3, 'stroke-dasharray': '1 .7', 'stroke-linecap': 'round' });
  const restP = el('path', { fill: 'none', stroke: '#2f9a5e', 'stroke-width': .35, 'stroke-dasharray': '.15 .9', 'stroke-linecap': 'round' });
  const gOpp = el('g', { display: 'none' }), gTeam = el('g', { display: 'none' }), gRing = el('g', { fill: 'none', stroke: '#d12b1f', 'stroke-width': .3, 'stroke-linecap': 'round' }), gBall = el('g', { display: 'none' });
  const shapeT = el('text', { x: VB.x + 3, y: VB.y + VB.h - 3.2, 'font-family': 'Kalam,cursive', 'font-weight': 700, 'font-size': 3, fill: '#1d6b3f' });
  const title = el('text', { x: VB.x + 3, y: VB.y + 4.6, 'font-family': 'Kalam,cursive', 'font-weight': 700, 'font-size': 3.3, fill: '#22262b' });
  [['#1f2328', 114], ['#c62a1f', 107], ['#2456c9', 100]].forEach(([c, x]) => el('path', { d: `M${x} 70.2 L${x + 5.6} 70.2`, stroke: c, 'stroke-width': 1.4, 'stroke-linecap': 'round' }));
  el('rect', { x: VB.x, y: VB.y, width: VB.w, height: VB.h, fill: `url(#${id}sh)`, opacity: .35, 'pointer-events': 'none' });
  const mag = g => { const m = el('g', {}, g); el('circle', { cx: .22, cy: .38, r: 1.82, fill: 'rgba(20,24,30,.28)' }, m); const body = el('circle', { r: 1.75 }, m); el('circle', { r: 1.38, fill: 'none', stroke: 'rgba(255,255,255,.28)', 'stroke-width': .16 }, m); el('path', { d: 'M-1.2 -.7 A1.45 1.45 0 0 1 .4 -1.45', fill: 'none', stroke: 'rgba(255,255,255,.55)', 'stroke-width': .22, 'stroke-linecap': 'round' }, m); const t = el('text', { y: .5, 'text-anchor': 'middle', 'font-family': 'Barlow,sans-serif', 'font-weight': 800, 'font-size': 1.32 }, m); return { m, body, t }; };
  const tN = Array.from({ length: 11 }, () => mag(gTeam)), oN = Array.from({ length: 11 }, () => mag(gOpp));
  el('circle', { cx: .2, cy: .3, r: .95, fill: 'rgba(0,0,0,.25)' }, gBall); el('circle', { r: .9, fill: '#fff', stroke: '#1f2328', 'stroke-width': .22 }, gBall); el('path', { d: 'M-.35 -.2 L0 -.55 L.38 -.22 L.24 .25 L-.22 .25 Z', fill: '#1f2328' }, gBall);
  const off = document.createElement('canvas'); off.width = GC; off.height = GR; const octx = off.getContext('2d'), img = octx.createImageData(GC, GR);
  let rings = [], floats = [];
  const paint2d = () => {
    tN.forEach((n, i) => { n.body.setAttribute('fill', i ? X.team.kit : X.team.gk); const lightKit = i && lum(X.team.kit) > 0.8; n.body.setAttribute('stroke', lightKit ? '#2a3038' : 'none'); n.body.setAttribute('stroke-width', lightKit ? '.28' : '0'); n.t.setAttribute('fill', i ? X.team.txt : '#fff'); n.t.textContent = X.labels ? (X.lab[i] || '') : ''; });
    oN.forEach((n, i) => { n.body.setAttribute('fill', i ? X.team.opp2 : '#5d6673'); n.t.textContent = ''; });
    contourP.setAttribute('stroke', lum(X.team.kit) > 0.5 ? '#3c4656' : X.team.kit);
  };
  const ink2 = { run: '#1f2328', pass: '#2456c9', press: '#c62a1f', orun: '#5d6673' };
  function decor2d(s, info) {
    gSmudge.innerHTML = ''; [...gArr.querySelectorAll('path.ink')].forEach(c => { c.removeAttribute('class'); c.setAttribute('stroke-width', '1.2'); gSmudge.appendChild(c); });
    gArr.innerHTML = ''; gZone.innerHTML = ''; gRing.innerHTML = '';
    title.textContent = info.title || '';
    (s.arrows || []).forEach((a, n) => {
      if (dist(a.a, a.z) < 3.6) return;   /* a run that short is hidden under the player's own disc: draw nothing, not a stray tick */
      const pts = curvePts(a.a, a.c, a.z, 18), delay = a.kind === 'pass' ? (info.passMs || 0) : 0, w = a.kind === 'pass' ? .32 : .42;
      el('path', { d: wobble(pts, n + 7, .05), stroke: ink2[a.kind], 'stroke-width': w, pathLength: 1, class: 'ink', style: `animation-delay:${Math.round(delay)}ms` }, gArr);
      const e = pts[pts.length - 1], q = pts[pts.length - 3], ang = Math.atan2(e.y - q.y, e.x - q.x), h = Math.min(1.5, dist(pts[0], e) * .4);
      el('path', { d: `M${f2(e.x - h * Math.cos(ang - .42))} ${f2(e.y - h * Math.sin(ang - .42))}L${f2(e.x)} ${f2(e.y)}L${f2(e.x - h * Math.cos(ang + .42))} ${f2(e.y - h * Math.sin(ang + .42))}`, stroke: ink2[a.kind], 'stroke-width': w, class: 'inkhead', style: `animation-delay:${Math.round(delay + 780)}ms` }, gArr);
    });
    (s.zones || []).forEach(([x, y, w, h, t]) => { el('rect', { x, y, width: w, height: h, rx: 1.2, fill: 'rgba(72,196,120,.24)' }, gZone); if (t) el('text', { x: x + 1, y: y + 3.2, 'font-family': 'Kalam,cursive', 'font-weight': 700, 'font-size': 2.7, fill: '#1d6b3f' }, gZone).textContent = t; });
    (s.vac || []).forEach(p => { el('circle', { cx: f2(p.x), cy: f2(p.y), r: 2, fill: 'none', stroke: '#8d949c', 'stroke-width': .28, 'stroke-dasharray': '.6 .5' }, gZone); el('text', { x: f2(p.x), y: f2(p.y + 4.3), 'text-anchor': 'middle', 'font-family': 'Kalam,cursive', 'font-weight': 700, 'font-size': 2.4, fill: '#5d6673' }, gZone).textContent = 'space'; });
    rings = (s.spot || []).map((_, n) => el('path', { d: wobble(circlePts(0, 0, 2.65, .4, 6.95, 22), n + 11, .1) }, gRing));
    floats = (s.float || []).map(() => el('circle', { r: 2.5, fill: 'none', stroke: '#2f9a5e', 'stroke-width': .26, 'stroke-dasharray': '.6 .45' }, gRing));
  }
  X.setMode = m => { X.mode = m; cv3.toggleAttribute('hidden', m !== '3d'); cv2.toggleAttribute('hidden', m !== '2d'); svg.toggleAttribute('hidden', m !== '2d'); scr.classList.toggle('flat', m === '2d'); host.classList.toggle('is-flat', m === '2d'); sizes(); };
  X.setTeam = (team, lab) => { X.team = team; X.lab = lab; const b = scr.querySelector('.bug b'); b.style.cssText = `background:${team.kit};color:${team.txt}`; b.textContent = team.abbr; paint2d(); };
  X.setLabels = v => { X.labels = v; paint2d(); };
  X.show = (s, info) => {
    if (s.side !== 'rep') X.trail = null;
    X.decor = s; X.info = info; X.t0 = performance.now();
    scr.querySelector('.bug span').textContent = info.bug || '';
    scr.querySelector('.slow').hidden = !info.slow;
    /* the shape the team is really in at this step, as text only: no lines added to the pitch */
    const lab = (s.side === 'att' || s.side === 'def') && s.team && !s.nolab && (s.shape ?? shapeOf(s.team)) ? (s.shape ?? shapeOf(s.team)) + (s.side === 'att' ? ' with the ball' : ' without the ball') : '';
    const shp = scr.querySelector('.shp'); shp.hidden = !lab; shp.textContent = lab; shapeT.textContent = lab;
    scr.querySelector('.lower b').textContent = s.beat || ''; scr.querySelector('.lower p').textContent = s.cap || '';
    scr.querySelector('.lower').hidden = !(s.beat || s.cap);
    host.querySelector('.cap2 b').textContent = s.beat || ''; host.querySelector('.cap2 p').textContent = s.cap || '';
    decor2d(s, info);
  };
  X.draw = (F, now) => { X.n++; if (X.mode === '2d') draw2d(F, now); else draw3d(F, now); };
  /* the whiteboard's players and ball on a canvas: same discs as before, drawn at the exact frame position every frame */
  function canvas2d(F, now) {
    const W = cv2.width, H = cv2.height; if (W < 2) return;
    track(F, now);
    const k = Math.min(W / VB.w, H / VB.h), ox = (W - VB.w * k) / 2 - VB.x * k, oy = (H - VB.h * k) / 2 - VB.y * k, fx = x => ox + x * k, fy = y => oy + y * k;
    c2.clearRect(0, 0, W, H); c2.lineCap = 'round'; c2.lineJoin = 'round';
    const trail = (h, col, w) => {
      const { v } = velo(h), a = vis(v); if (reduce || a <= 0 || h.length < 3) return;
      const t1 = h[h.length - 1].t;
      for (let n = 1; n < h.length; n++) { const f = 1 - (t1 - h[n].t) / KEEP; if (f <= 0) continue; c2.globalAlpha = a * f * f * .5; c2.strokeStyle = col; c2.lineWidth = w * k * (.35 + .65 * f); c2.beginPath(); c2.moveTo(fx(h[n - 1].x), fy(h[n - 1].y)); c2.lineTo(fx(h[n].x), fy(h[n].y)); c2.stroke(); }
      c2.globalAlpha = 1;
    };
    const smear = (h, p, draw) => { const { v, dx, dy } = velo(h), a = vis(v); if (reduce || a <= 0) return; for (let g = 3; g >= 1; g--) { c2.globalAlpha = a * .16 * (4 - g) / 3; draw(p.x - dx * g * .42 * Math.min(1.6, v / 6), p.y - dy * g * .42 * Math.min(1.6, v / 6)); } c2.globalAlpha = 1; };
    const disc = (x, y, fill, lightKit, txt, txtCol, glyph) => {
      const X0 = fx(x), Y0 = fy(y), r = 1.75 * k;
      if (glyph === 0) { c2.fillStyle = fill; c2.beginPath(); c2.arc(X0, Y0, r, 0, 7); c2.fill(); return; }
      c2.fillStyle = 'rgba(20,24,30,.28)'; c2.beginPath(); c2.arc(X0 + .22 * k, Y0 + .38 * k, 1.82 * k, 0, 7); c2.fill();
      c2.fillStyle = fill; c2.beginPath(); c2.arc(X0, Y0, r, 0, 7); c2.fill();
      if (lightKit) { c2.strokeStyle = '#2a3038'; c2.lineWidth = .28 * k; c2.stroke(); }
      c2.strokeStyle = 'rgba(255,255,255,.28)'; c2.lineWidth = .16 * k; c2.beginPath(); c2.arc(X0, Y0, 1.38 * k, 0, 7); c2.stroke();
      c2.strokeStyle = 'rgba(255,255,255,.55)'; c2.lineWidth = .22 * k; c2.beginPath(); c2.arc(X0, Y0, 1.45 * k, Math.PI * 1.15, Math.PI * 1.62); c2.stroke();
      if (txt) { c2.fillStyle = txtCol; c2.font = `800 ${1.32 * k}px Barlow,sans-serif`; c2.textAlign = 'center'; c2.textBaseline = 'alphabetic'; c2.fillText(txt, X0, Y0 + .5 * k); }
    };
    if (F.O) F.O.forEach((p, i) => trail(hist.O[i], i ? X.team.opp2 : '#5d6673', 2.4));
    F.T.forEach((p, i) => trail(hist.T[i], i ? (lum(X.team.kit) > .8 ? '#2a3038' : X.team.kit) : X.team.gk, 2.4));
    if (F.O) F.O.forEach((p, i) => { const f = i ? X.team.opp2 : '#5d6673'; smear(hist.O[i], p, (x, y) => disc(x, y, f, false, '', '', 0)); disc(p.x, p.y, f, false, '', ''); });
    F.T.forEach((p, i) => { const f = i ? X.team.kit : X.team.gk; smear(hist.T[i], p, (x, y) => disc(x, y, f, false, '', '', 0)); disc(p.x, p.y, f, !!i && lum(X.team.kit) > .8, X.labels ? (X.lab[i] || '') : '', i ? X.team.txt : '#fff'); });
    /* the ball: a faint trail when it is struck, then the ball itself with its shadow, lifted and enlarged in the air */
    { const h = hist.B, { v } = velo(h); if (!reduce && v > 8 && h.length > 2) { const t1 = h[h.length - 1].t, a = clamp((v - 8) / 10, 0, 1); for (let n = 1; n < h.length; n++) { const f = 1 - (t1 - h[n].t) / KEEP; if (f <= 0) continue; c2.globalAlpha = a * f * f * .7; c2.strokeStyle = '#fff'; c2.lineWidth = .5 * k * (.3 + .7 * f); c2.beginPath(); c2.moveTo(fx(h[n - 1].x), fy(h[n - 1].y)); c2.lineTo(fx(h[n].x), fy(h[n].y)); c2.stroke(); } c2.globalAlpha = 1; } }
    const by = F.B.y - F.lift * 1.3, bs = 1 + F.lift * .45, bx = fx(F.B.x), byy = fy(by), br = .9 * k * bs;
    c2.fillStyle = 'rgba(0,0,0,.25)'; c2.beginPath(); c2.arc(bx + .2 * k, byy + .3 * k, .95 * k * bs, 0, 7); c2.fill();
    c2.fillStyle = '#fff'; c2.strokeStyle = '#1f2328'; c2.lineWidth = .22 * k * bs; c2.beginPath(); c2.arc(bx, byy, br, 0, 7); c2.fill(); c2.stroke();
    c2.fillStyle = '#1f2328'; c2.beginPath(); [[-.35, -.2], [0, -.55], [.38, -.22], [.24, .25], [-.22, .25]].forEach(([a, b], n) => { const px = bx + a * k * bs, py = byy + b * k * bs; n ? c2.lineTo(px, py) : c2.moveTo(px, py); }); c2.closePath(); c2.fill();
  }
  function draw2d(F, now) {
    canvas2d(F, now);
    rings.forEach((r, n) => { const p = F.T[X.decor.spot[n]]; if (p) r.setAttribute('transform', `translate(${f2(p.x)} ${f2(p.y)})`); });
    floats.forEach((r, n) => { const p = F.T[X.decor.float[n]]; if (p) { r.setAttribute('cx', f2(p.x)); r.setAttribute('cy', f2(p.y)); } });
    trailP.setAttribute('d', X.trail && X.trail.length > 1 ? 'M' + X.trail.map(p => f2(p.x) + ' ' + f2(p.y)).join('L') : '');
    const rest = X.decor.rest || [];
    if (rest.length >= 3) { const h = hull(rest.map(i => F.T[i])); restP.setAttribute('d', 'M' + h.map(p => f2(p.x) + ' ' + f2(p.y)).join('L') + 'Z'); restP.style.display = ''; } else restP.style.display = 'none';
    if (X.space && F.O) {
      if (X.n % 3 === 0) {
        const g = control(F.T, F.O), d = img.data, k = hex(X.team.kit), light = lum(X.team.kit) > 0.6;
        for (let n = 0; n < g.length; n++) { const v = g[n], mine = v > .5, a = Math.min(1, Math.abs(v - .5) * 2); d[n * 4] = mine ? (light ? 60 : k[0]) : 70; d[n * 4 + 1] = mine ? (light ? 120 : k[1]) : 82; d[n * 4 + 2] = mine ? (light ? 200 : k[2]) : 100; d[n * 4 + 3] = Math.round(a * (mine ? 56 : 34)); }
        octx.putImageData(img, 0, 0); tintImg.setAttribute('href', off.toDataURL()); contourP.setAttribute('d', contour(control(F.T, F.O, 84, 54), 84, 54));
      }
      gTint.style.display = ''; contourP.style.display = '';
    } else { gTint.style.display = 'none'; contourP.style.display = 'none'; }
  }
  function draw3d(F, now) {
    const W = cv3.width, H = cv3.height; if (W < 2) return;
    const dc = X.decor, sp = dc.spot || [], dt = 0.06, cam = X.cam;
    const focus = sp.length ? sp.reduce((a, i) => ({ x: a.x + F.T[i].x / sp.length, y: a.y + F.T[i].y / sp.length }), { x: 0, y: 0 }) : F.B;
    cam.x += (clamp(F.B.x * 0.6 + focus.x * 0.4, 30, 75) - cam.x) * dt; cam.y += (clamp(F.B.y * 0.5 + 17, 24, 44) - cam.y) * dt; cam.zoom += ((sp.length ? 1.3 : 1.05) - cam.zoom) * dt * 0.7;
    const C = { x: cam.x, y: cam.y - 58, z: 40 }, tg = { x: cam.x, y: cam.y + 2, z: 0 };
    let fx = tg.x - C.x, fy = tg.y - C.y, fz = tg.z - C.z; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
    let rx = fy, ry = -fx; const rl = Math.hypot(rx, ry); rx /= rl; ry /= rl;
    const ux = ry * fz, uy = -rx * fz, uz = rx * fy - ry * fx, Fo = Math.min(W, H * 16 / 9) * 0.62 * cam.zoom * (W / H < 1.5 ? 1.3 : 1); /* taller phone screens get a closer camera */
    const pr = (x, y, z = 0) => { const vx = x - C.x, vy = y - C.y, vz = z - C.z, zc = vx * fx + vy * fy + vz * fz; return { x: W / 2 + Fo * (vx * rx + vy * ry) / zc, y: H / 2 - Fo * (vx * ux + vy * uy + vz * uz) / zc, s: Fo / zc }; };
    const poly = pts => { c3.beginPath(); pts.forEach((p, k) => { const q = pr(p.x, p.y, p.z || 0); k ? c3.lineTo(q.x, q.y) : c3.moveTo(q.x, q.y); }); };
    c3.fillStyle = '#0d3a1f'; c3.fillRect(0, 0, W, H);
    for (let k = -2; k < 13; k++) { poly(rect(k * 10.5, -12, 10.5, 92)); c3.fillStyle = k % 2 ? '#1f6b39' : '#236f3d'; c3.fill(); }
    if (X.space && F.O) {
      const g = control(F.T, F.O), cw = 105 / GC, ch = 68 / GR, k = hex(X.team.kit), light = lum(X.team.kit) > 0.6, mc = light ? '120,170,255' : `${k[0]},${k[1]},${k[2]}`;
      for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) { const v = g[r * GC + c], a = Math.abs(v - .5) * 2 * .42; if (a < .03) continue; poly(rect(c * cw, r * ch, cw + .05, ch + .05)); c3.fillStyle = v > .5 ? `rgba(${mc},${a})` : `rgba(240,244,248,${a * .6})`; c3.fill(); }
    }
    c3.strokeStyle = 'rgba(255,255,255,.85)'; c3.lineWidth = Math.max(1, W / 700);
    PITCH_LINES.forEach(pts => { poly(dense(pts)); c3.stroke(); });
    { // far stand, crowd and advertising boards
      const s0 = pr(52, 72, 0), s1 = pr(52, 104, 18), gr = c3.createLinearGradient(0, s0.y, 0, s1.y);
      gr.addColorStop(0, '#161d26'); gr.addColorStop(1, '#090c10');
      poly([{ x: -80, y: 72, z: 0 }, { x: 185, y: 72, z: 0 }, { x: 185, y: 104, z: 18 }, { x: -80, y: 104, z: 18 }]); c3.fillStyle = gr; c3.fill();
      for (let r = 0; r < 12; r++) { const yy = 73.5 + r * 2.5, zz = (yy - 72) / 32 * 18; for (let k = 0; k < 120; k++) { const xx = -42 + k * 1.55 + (r % 2) * 0.7, q = pr(xx, yy, zz + 0.4), sz = Math.max(1, q.s * 0.45), c = rnd(k, r); c3.fillStyle = c < .25 ? 'rgba(200,16,46,.55)' : c < .5 ? 'rgba(220,225,232,.35)' : c < .7 ? 'rgba(143,240,180,.22)' : 'rgba(90,110,140,.35)'; c3.fillRect(q.x - sz / 2, q.y - sz, sz, sz); } }
      poly([{ x: -80, y: 70.5, z: 0 }, { x: 185, y: 70.5, z: 0 }, { x: 185, y: 70.5, z: 0.95 }, { x: -80, y: 70.5, z: 0.95 }]); c3.fillStyle = '#0f2340'; c3.fill();
      for (let k = 0; k < 20; k++) { const x0 = -42 + k * 10; poly([{ x: x0 + 1, y: 70.45, z: 0.25 }, { x: x0 + 7, y: 70.45, z: 0.25 }, { x: x0 + 7, y: 70.45, z: 0.7 }, { x: x0 + 1, y: 70.45, z: 0.7 }]); c3.fillStyle = k % 3 ? 'rgba(255,255,255,.55)' : 'rgba(143,240,180,.85)'; c3.fill(); }
    }
    [[0, -1], [105, 1]].forEach(([gx, d]) => { // goals with nets
      const back = gx + d * 2;
      poly([{ x: back, y: 30.34, z: 0 }, { x: back, y: 37.66, z: 0 }, { x: back, y: 37.66, z: 2 }, { x: back, y: 30.34, z: 2 }]); c3.fillStyle = 'rgba(255,255,255,.12)'; c3.fill();
      poly([{ x: gx, y: 30.34, z: 2.44 }, { x: back, y: 30.34, z: 2 }, { x: back, y: 37.66, z: 2 }, { x: gx, y: 37.66, z: 2.44 }]); c3.fill();
      c3.strokeStyle = 'rgba(255,255,255,.35)'; c3.lineWidth = Math.max(1, W / 900);
      for (let k = 1; k < 8; k++) { const yy = 30.34 + k * 7.32 / 8; poly([{ x: gx, y: yy, z: 2.44 }, { x: back, y: yy, z: 2 }, { x: back, y: yy, z: 0 }]); c3.stroke(); }
      c3.strokeStyle = '#ffffff'; c3.lineWidth = Math.max(2, W / 380); c3.lineJoin = 'round';
      poly([{ x: gx, y: 30.34, z: 0 }, { x: gx, y: 30.34, z: 2.44 }, { x: gx, y: 37.66, z: 2.44 }, { x: gx, y: 37.66, z: 0 }]); c3.stroke();
    });
    const p = (now - X.t0) / (X.info.T || 1500);
    (dc.zones || []).forEach(([x, y, w, h]) => { poly(rect(x, y, w, h)); c3.fillStyle = 'rgba(143,240,180,.12)'; c3.fill(); c3.strokeStyle = 'rgba(143,240,180,.85)'; c3.lineWidth = Math.max(1, W / 600); c3.setLineDash([8, 6]); c3.stroke(); c3.setLineDash([]); });
    const defT = dc.side === 'def' ? F.T : F.O;
    if (X.shadow && defT) defT.forEach((q, i) => {
      if (!i || dist(q, F.B) > 26 || dist(q, F.B) < .8) return;
      const ang = Math.atan2(q.y - F.B.y, q.x - F.B.x), L = 13, hw = .36, a1 = { x: q.x + Math.cos(ang - hw) * L, y: q.y + Math.sin(ang - hw) * L }, a2 = { x: q.x + Math.cos(ang + hw) * L, y: q.y + Math.sin(ang + hw) * L };
      const s0 = pr(q.x, q.y), s1 = pr((a1.x + a2.x) / 2, (a1.y + a2.y) / 2), gr = c3.createLinearGradient(s0.x, s0.y, s1.x, s1.y);
      gr.addColorStop(0, 'rgba(255,255,255,.32)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); poly([q, a1, a2]); c3.fillStyle = gr; c3.fill();
    });
    if ((dc.rest || []).length >= 3) { poly(hull(dc.rest.map(i => F.T[i]))); c3.fillStyle = 'rgba(143,240,180,.13)'; c3.fill(); }
    if (X.trail && X.trail.length > 1) { c3.save(); c3.lineCap = 'round'; c3.lineJoin = 'round'; c3.strokeStyle = 'rgba(255,255,255,.75)'; c3.lineWidth = Math.max(1.5, W / 520); c3.setLineDash([W / 110, W / 160]); poly(X.trail); c3.stroke(); c3.restore(); }
    (dc.arrows || []).forEach(a => {
      if (dist(a.a, a.z) < 3.6) return;
      const start = a.kind === 'pass' ? (X.info.passFrac || 0) : 0, u = clamp((p - start) / (a.kind === 'pass' ? Math.max(.12, X.info.passDur || .5) : .5), 0, 1); if (u <= 0) return;
      const pts = curvePts(a.a, a.c, a.z, 24).slice(0, Math.max(2, Math.round(24 * u) + 1)), col = a.kind === 'run' ? '#8ff0b4' : a.kind === 'pass' ? '#ffffff' : '#ff5a4f';
      c3.save(); c3.lineCap = 'round'; c3.lineWidth = Math.max(2, W / (a.kind === 'pass' ? 420 : 300)); c3.strokeStyle = col; c3.shadowColor = col; c3.shadowBlur = W / 120;
      if (a.kind === 'pass') c3.setLineDash([W / 90, W / 140]);
      poly(pts); c3.stroke(); c3.restore();
      if (u >= 1) { const e = pts[pts.length - 1], q = pts[pts.length - 3], ang = Math.atan2(e.y - q.y, e.x - q.x), h = Math.min(1.8, dist(pts[0], e) * .4); poly([{ x: e.x - h * Math.cos(ang - .5), y: e.y - h * Math.sin(ang - .5) }, e, { x: e.x - h * Math.cos(ang + .5), y: e.y - h * Math.sin(ang + .5) }]); c3.strokeStyle = col; c3.lineWidth = Math.max(2, W / 300); c3.stroke(); }
    });
    sp.forEach(i => { const q = F.T[i]; if (!q) return; const u = clamp(p / .6, 0, 1); c3.save(); c3.strokeStyle = '#8ff0b4'; c3.lineWidth = Math.max(2, W / 260); c3.shadowColor = '#8ff0b4'; c3.shadowBlur = W / 100; poly(circlePts(q.x, q.y, 2.6, -1.2, -1.2 + Math.PI * 2.1 * u, 36)); c3.stroke(); c3.restore(); });
    (dc.float || []).forEach(i => { const q = F.T[i]; c3.save(); c3.strokeStyle = 'rgba(143,240,180,.85)'; c3.lineWidth = Math.max(1.5, W / 420); c3.setLineDash([W / 160, W / 200]); poly(circlePts(q.x, q.y, 2.3)); c3.stroke(); c3.restore(); });
    track(F, now);
    if (!reduce) { /* a run at sprint pace leaves a fading line on the grass behind the player, and a struck ball a white one */
      const tr = (h, col, w, sc) => { const { v } = velo(h), a = vis(v) * sc; if (a <= 0 || h.length < 3) return; const t1 = h[h.length - 1].t; c3.save(); c3.lineCap = 'round'; for (let n = 1; n < h.length; n++) { const f = 1 - (t1 - h[n].t) / KEEP; if (f <= 0) continue; c3.globalAlpha = a * f * f * .55; c3.strokeStyle = col; c3.lineWidth = Math.max(1.5, W / 420) * w * (.3 + .7 * f); poly([h[n - 1], h[n]]); c3.stroke(); } c3.restore(); };
      hist.T.forEach((h, i) => tr(h, i ? X.team.kit : X.team.gk, 1.6, 1)); if (F.O) hist.O.forEach((h, i) => tr(h, i ? X.team.opp3 : '#f2c300', 1.6, 1));
      { const { v } = velo(hist.B); tr(hist.B, '#ffffff', 1.2, clamp((v - 8) / 4, 0, 1) * 1.4); }
    }
    const figs = [...F.T.map((q, i) => ({ q, mine: true, i })), ...(F.O || []).map((q, i) => ({ q, mine: false, i }))].map(o => ({ ...o, z: pr(o.q.x, o.q.y).s })).sort((a, b) => a.z - b.z);
    figs.forEach(({ q, mine, i }) => {
      const g = pr(q.x, q.y), hd = pr(q.x, q.y, 1.9), r = Math.max(2, g.s * .55);
      c3.fillStyle = 'rgba(0,0,0,.35)'; c3.beginPath(); c3.ellipse(g.x + r * .6, g.y + r * .15, r * 1.3, r * .5, 0, 0, Math.PI * 2); c3.fill();
      const col = mine ? (i ? X.team.kit : X.team.gk) : (i ? X.team.opp3 : '#f2c300');
      c3.strokeStyle = col; c3.lineCap = 'round'; c3.lineWidth = r * 1.5; c3.beginPath(); c3.moveTo(g.x, g.y - r * .4); c3.lineTo(hd.x, hd.y + r * .9); c3.stroke();
      if (lum(col) > 0.85) { c3.strokeStyle = 'rgba(0,0,0,.18)'; c3.lineWidth = Math.max(1, r * .18); c3.beginPath(); c3.moveTo(g.x + r * .75, g.y - r * .4); c3.lineTo(hd.x + r * .75, hd.y + r * .9); c3.stroke(); }
      c3.fillStyle = mine ? '#f0c8a8' : '#d9b08c'; c3.beginPath(); c3.arc(hd.x, hd.y, r * .62, 0, Math.PI * 2); c3.fill();
      if (mine && X.labels && r > 4) { c3.font = `700 ${Math.round(r * 1.2)}px "Big Shoulders",sans-serif`; c3.textAlign = 'center'; c3.fillStyle = '#fff'; c3.fillText(X.lab[i] || '', hd.x, hd.y - r * 1.1); }
    });
    const bh = pr(F.B.x, F.B.y, .11 + F.lift * 5), bg = pr(F.B.x, F.B.y), br = Math.max(2, bg.s * .22);
    c3.fillStyle = 'rgba(0,0,0,.4)'; c3.beginPath(); c3.ellipse(bg.x, bg.y, br, br * .4, 0, 0, Math.PI * 2); c3.fill();
    c3.fillStyle = '#fff'; c3.beginPath(); c3.arc(bh.x, bh.y - br, br, 0, Math.PI * 2); c3.fill();
    const vg = c3.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.5)'); c3.fillStyle = vg; c3.fillRect(0, 0, W, H);
  }
  return X;
}
export function Player(o) {
  const st = { list: [], i: 0, playing: false, timer: 0 };
  st.load = list => { st.list = list; st.i = 0; st.stop(); st.show(0, true); };
  st.show = (i, snap) => { st.i = clamp(i, 0, st.list.length - 1); o.show(st.list[st.i], st.i, snap, () => { if (st.playing) st.next(); }); o.ui && o.ui(st); };
  st.next = () => { clearTimeout(st.timer); const s = st.list[st.i]; st.timer = setTimeout(() => { if (!st.playing) return; if (st.i >= st.list.length - 1) { st.stop(); o.ui && o.ui(st); o.end && o.end(); return; } st.show(st.i + 1); }, clamp(900 + (s.cap || '').length * 15, 1400, 3400)); };
  st.play = () => { if (st.playing) { st.stop(); o.ui && o.ui(st); return; } st.playing = true; if (st.i >= st.list.length - 1) st.show(0, true); else st.show(st.i + 1); };
  st.stop = () => { st.playing = false; clearTimeout(st.timer); };
  return st;
}
export const stepDur = (list, i) => { const s = list[i]; if (!i) return 1500; let m = 0; s.movers.forEach(j => { m = Math.max(m, dist(list[i - 1].team[j], s.team[j])); }); return clamp(1500 + m * 30, 1500, 2600); };
export function bind(stage, motion, getInfo, ui, end) {
  const pl = Player({
    show: (s, i, snap, done) => {
      const list = pl.list, slow = stage.mode === '3d' && s.spot.length > 0 && i > 0 && !snap, dur = stepDur(list, i);
      motion.go(s, { movers: s.movers, omovers: s.omovers, dur, slow: slow ? 1.8 : 1, snap, done });
      /* the pass arrow follows the ball's real line: from where the passer lets it go to where the receiver takes it */
      const pa = !snap && motion.passArrow, arrows = pa ? s.arrows.map(a => a.kind === 'pass' ? { ...a, ...pa } : a) : s.arrows;
      stage.show({ ...s, arrows }, { ...getInfo(i, list.length, s), slow, T: motion.T || dur, passFrac: snap ? 0 : motion.passAt, passDur: snap ? 0 : motion.passDur, passMs: snap ? 0 : motion.passAt * (motion.T || dur) });
    }, ui, end
  });
  return pl;
}
export let savedMode = '3d'; try { savedMode = localStorage.getItem('pt-mode') || '3d'; } catch (_) {}
export function wireMode(root, stage, onChange) {
  const btns = root.querySelectorAll('.seg button');
  const set = m => { stage.setMode(m); btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m))); };
  btns.forEach(b => b.onclick = () => { set(b.dataset.mode); savedMode = b.dataset.mode; try { localStorage.setItem('pt-mode', b.dataset.mode); } catch (_) {} onChange && onChange(); });
  set(savedMode);
  return set;
}
