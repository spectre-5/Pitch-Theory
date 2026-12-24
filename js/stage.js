import { NS, clamp, dist, f2, rnd, hex, lum, reduce, eIO } from './util.js';
import { teamOf } from './teams.js';
import { bez, curvePts, hull, GC, GR, control, contour, circlePts, rect, PITCH_LINES, dense, wobble, shapeOf, shapeOk } from './engine.js';

/* ======================= STAGE: 3D camera + whiteboard ======================= */
export let stageN = 0;
/* playback speed, shared by every stage that shows the control and remembered in this browser */
export const speed = { v: 1, subs: [] };
try { const q = parseFloat(localStorage.getItem('pt-speed')); if (q >= .5 && q <= 3) speed.v = q; } catch (_) {}
export const setSpeed = v => { speed.v = clamp(v, .5, 3); try { localStorage.setItem('pt-speed', String(speed.v)); } catch (_) {} speed.subs.forEach(f => f()); };
const HAIR = ['#2a1d14', '#15110e', '#4a3322', '#1d1713', '#6b4a2c'];
const shades = {}, shade = (h, k) => shades[h + k] || (shades[h + k] = `rgb(${hex(h).map(v => Math.round(v * k)).join()})`);
/* how players are drawn on the 3D camera, on every page: 'markers' or 'models' */
export const players = { v: 'markers' };
try { if (localStorage.getItem('pt-players') === 'models') players.v = 'models'; } catch (_) {}
export function Stage(host, opts = {}) {
  const id = 'st' + (++stageN);
  host.innerHTML = `<div class="screen"><canvas aria-hidden="true"></canvas><svg role="img" aria-label="Whiteboard view of the move" hidden></svg>
    <div class="bug"><b></b><span></span></div><div class="tag"><span class="shp" hidden></span><span>Tactical cam</span><span class="slow" hidden>Slow-mo</span></div><div class="lower"><b></b><p></p></div><label class="spd" hidden><span>Speed</span><input type="range" min="0.5" max="3" step="0.25" aria-label="Playback speed"><b></b></label><button class="skipcam" type="button" hidden>Skip shot cam ›</button><button class="fs" type="button" aria-label="Full screen"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path class="fs-on" d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/><path class="fs-off" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg></button><p class="rot">Turn your phone sideways for a bigger pitch</p></div><div class="cap2"><b></b><p></p></div>`;
  const X3 = { on: false, busy: false, failed: false, scene: null, cv: null };   /* the Three.js version of the 3D camera (a trial: see X.three) */
  if (opts.noCaption) host.classList.add('nocap');
  { const lab = host.querySelector('.spd'), rg = lab.querySelector('input'), out = lab.querySelector('b');
    if (opts.speed) { lab.hidden = false; const sync = () => { rg.value = speed.v; out.textContent = speed.v + '×'; }; sync(); speed.subs.push(sync); rg.oninput = () => setSpeed(+rg.value); } }
  const scr = host.querySelector('.screen'), cv3 = scr.querySelector('canvas'), svg = scr.querySelector('svg'), c3 = cv3.getContext('2d');
  const X = { mode: '3d', shadow: true, space: false, labels: true, team: teamOf('klopp'), lab: [], decor: { arrows: [], spot: [], zones: [], rest: [], float: [], vac: [] }, info: { T: 1 }, t0: 0, cam: { x: 60, y: 34, zoom: 1 }, n: 0 };
  /* On a phone the whole pitch is about 360 px wide, so a marker drawn to scale is 9 px across and its label 4 px tall.
     X.ms grows the 2D markers (and their rings and drag handles) until a marker is at least 17 px across, up to 1.8×. */
  X.ms = 1;
  const sizes = () => { const r = cv3.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); if (r.width) { cv3.width = Math.round(r.width * dpr); cv3.height = Math.round(r.height * dpr); } const w = scr.clientWidth; if (w) { X.ms = clamp(17 / (3.5 * w / 138), 1, 1.8); X.onScale && X.onScale(X.ms); } };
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
  const gTrk = el('g', { fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }), trk = Array.from({ length: 23 }, () => [0, 1].map(j => el('path', { opacity: j ? .16 : .1 }, gTrk)));
  const gOpp = el('g', {}), gTeam = el('g', {}), gRing = el('g', { fill: 'none', stroke: '#d12b1f', 'stroke-width': .3, 'stroke-linecap': 'round' }), gBall = el('g', {});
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
  X.setMode = m => { X.mode = m; cv3.toggleAttribute('hidden', m !== '3d'); svg.toggleAttribute('hidden', m !== '2d'); scr.classList.toggle('flat', m === '2d'); host.classList.toggle('is-flat', m === '2d'); sizes(); };
  /* ---------- the Three.js trial ----------
     Same players, same camera, same moves; only the drawing is different. The library is fetched the first time it is
     needed, and until it is ready, or if it cannot run on this device, the canvas version carries on. */
  X.orbit = { yaw: 0, tilt: 0, zoom: 1, to: { yaw: 0, tilt: 0, zoom: 1 } };
  X.three = on => { X3.on = on; if (!on) X.turn(null); if (X3.cv) X3.cv.hidden = true; if (X3.pad) X3.pad.hidden = true; };
  X.turn = d => { const t = X.orbit.to; if (!d) { X.orbit.yaw = Math.atan2(Math.sin(X.orbit.yaw), Math.cos(X.orbit.yaw)); Object.assign(t, { yaw: 0, tilt: 0, zoom: 1 }); } else { t.yaw += d.yaw || 0; t.tilt = clamp(t.tilt + (d.tilt || 0), -.5, .9); t.zoom = clamp(t.zoom * (d.zoom || 1), .28, 1.35); } if (X3.pad) X3.pad.classList.toggle('moved', !!d); };
  const want3 = () => X3.on && !X3.failed && (X.mode === '3d' || !!X.cine);
  const load3 = () => {
    X3.busy = true;
    import('./stage3d.js').then(m => {
      const cv = document.createElement('canvas'); cv.setAttribute('aria-hidden', 'true'); cv.hidden = true; X3.scene = m.Scene3(cv); X3.cv = cv; scr.insertBefore(cv, cv3);
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); drop3(); });
      const pad = X3.pad = document.createElement('div'); pad.className = 'pad3'; pad.setAttribute('role', 'group'); pad.setAttribute('aria-label', 'Camera');
      pad.innerHTML = '<button type="button" data-z=".8" aria-label="Zoom in">+</button><button type="button" data-z="1.25" aria-label="Zoom out">−</button><button type="button" class="back">Reset view</button>';
      pad.onclick = e => { const b = e.target.closest('button'); if (b) X.turn(b.dataset.z ? { zoom: +b.dataset.z } : null); }; scr.append(pad); drag3();
    }).catch(e => { console.info('3D trial not available here:', e.message); drop3(); }).finally(() => { X3.busy = false; });
  };
  const drop3 = () => { X3.failed = true; X3.scene = null; if (X3.cv) X3.cv.remove(); if (X3.pad) X3.pad.remove(); X3.cv = X3.pad = null; X.on3 && X.on3(false); };
  /* drag to turn, two fingers (or Ctrl and the wheel) to zoom. A swipe up or down on a phone still scrolls the page. */
  const drag3 = () => {
    const P = new Map(); let gap = 0; const live = () => X3.on && X3.scene && !X.cine;
    cv3.addEventListener('pointerdown', e => { if (!live() || e.button) return; P.set(e.pointerId, { x: e.clientX, y: e.clientY }); gap = 0; try { cv3.setPointerCapture(e.pointerId); } catch (_) {} });
    cv3.addEventListener('pointermove', e => {
      const p = P.get(e.pointerId); if (!p || !live()) return; const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
      if (P.size === 1) X.turn({ yaw: -dx * .006, tilt: dy * .005 });
      else { const [a, b] = [...P.values()], g = Math.hypot(a.x - b.x, a.y - b.y); if (gap) X.turn({ zoom: gap / g }); gap = g; }
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => cv3.addEventListener(t, e => { P.delete(e.pointerId); gap = 0; }));
    cv3.addEventListener('wheel', e => { if (!live() || !(e.ctrlKey || scr.classList.contains('full'))) return; e.preventDefault(); X.turn({ zoom: Math.exp(clamp(e.deltaY, -60, 60) * .004) }); }, { passive: false });
  };
  X.setTeam = (team, lab) => { X.team = team; X.lab = lab; const b = scr.querySelector('.bug b'); b.style.cssText = `background:${team.kit};color:${team.txt}`; b.textContent = team.abbr; paint2d(); };
  X.setLabels = v => { X.labels = v; paint2d(); };
  X.show = (s, info) => {
    endCine();
    if (s.side !== 'rep') X.trail = null;
    const t1 = performance.now();
    if (X.decor !== s && (X.decor.arrows || []).length && s.arrows !== X.decor.arrows) X.old = { arrows: X.decor.arrows, t: t1 };
    X.decor = s; X.info = info; X.t0 = t1;
    scr.querySelector('.bug span').textContent = info.bug || '';
    scr.querySelector('.slow').hidden = !info.slow;
    /* the shape the team is really in at this step, as text only: no lines added to the pitch */
    const sh = (s.side === 'att' || s.side === 'def') && s.team && !s.nolab ? s.shape ?? (shapeOk(shapeOf(s.team), s.side === 'att') ? shapeOf(s.team) : '') : '';
    const lab = sh ? sh + (s.side === 'att' ? ' with the ball' : ' without the ball') : '';
    const shp = scr.querySelector('.shp'); shp.hidden = !lab; shp.textContent = lab; shapeT.textContent = lab;
    /* the caption comes in with a small lift when its words change */
    if (!reduce && host.querySelector('.cap2 p').textContent !== (s.cap || '') && s.cap) [...scr.querySelectorAll('.lower b,.lower p'), ...host.querySelectorAll('.cap2 b,.cap2 p')].forEach((e, i) => e.animate && e.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 320, delay: i % 2 * 60, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' }));
    scr.querySelector('.lower b').textContent = s.beat || ''; scr.querySelector('.lower p').textContent = s.cap || '';
    scr.querySelector('.lower').hidden = !(s.beat || s.cap);
    host.querySelector('.cap2 b').textContent = s.beat || ''; host.querySelector('.cap2 p').textContent = s.cap || '';
    decor2d(s, info);
  };
  /* ---------- shot cam ----------
     When a move ends in a shot the stage swings the same 3D scene to a low camera behind the shooter, holds a beat,
     follows the ball in slow motion and ripples the net. It draws only for those few seconds, from a frozen copy of the
     players, with no extra models, libraries or files. It stays off for reduced-motion users and for devices that are
     struggling (few cores, little memory, or frames taking too long), and a tap or Esc skips it. */
  const skipBtn = scr.querySelector('.skipcam'), tagCam = scr.querySelector('.tag span:nth-child(2)');
  let ema = 16, lastNow = 0, nf = 0, lag = false;
  const pref = (() => { try { return new URLSearchParams(location.search).get('shotcam') || localStorage.getItem('pt-shotcam') || ''; } catch (_) { return ''; } })();
  const weak = (navigator.hardwareConcurrency || 8) <= 2 || (navigator.deviceMemory || 8) <= 2;
  const cineOK = () => !!opts.shotcam && pref !== '0' && !reduce && (pref === '1' || (!weak && !lag));
  const TS = 480, THOLD = 180, TF = 1000;   /* swing, hold, flight (ms) */
  const endCine = () => {
    if (!X.cine) return; X.cine = null; skipBtn.hidden = true; if (tagCam) tagCam.textContent = 'Tactical cam';
    cv3.toggleAttribute('hidden', X.mode !== '3d'); svg.toggleAttribute('hidden', X.mode !== '2d'); sizes();
  };
  skipBtn.onclick = e => { e.stopPropagation(); endCine(); };
  cv3.addEventListener('click', () => endCine());
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && X.cine) endCine(); });
  function startCine(F, now) {
    const sh = F.shot, S0 = F.T[sh.who]; if (!S0) return;
    const d = sh.z.x > 52.5 ? 1 : -1, gx = d > 0 ? 105 : 0, a = { x: sh.a.x, y: sh.a.y }, out = sh.out || 'goal', cam = X.cam;
    const gc = { x: gx, y: 34, z: 1.1 }, D = Math.hypot(gc.x - a.x, gc.y - a.y) || 10, v = { x: (gc.x - a.x) / D, y: (gc.y - a.y) / D }, side = a.y < 34 ? -1 : 1;
    let e;   /* where the ball ends up: x, y, height */
    if (out === 'goal') e = { x: gx + d * 1.3, y: clamp(sh.z.y, 30.9, 37.1), z: .35 + rnd(Math.round(a.x * 7 + a.y), 3) * 1.5 };
    else if (out === 'wide') e = { x: gx + d * 2.5, y: sh.z.y, z: 1 };
    else e = { x: sh.z.x, y: sh.z.y, z: out === 'saved' ? 1.1 : .5 };
    const L = Math.hypot(e.x - a.x, e.y - a.y), crossF = out === 'goal' ? clamp(Math.hypot(gx - a.x, 34 - a.y) / L, .1, 1) : 2;
    X.cine = { t0: now, a, e, d, gx, v, side, D, out, gc, crossF, tagged: 0, who: sh.who, head: /header/i.test(X.decor.beat || ''), last: now,
      F: { T: F.T.map(p => ({ ...p })), O: F.O && F.O.map(p => ({ ...p })), B: { ...a }, lift: 0 },
      C0: { x: cam.x, y: cam.y - 58, z: 40 }, tg0: { x: cam.x, y: cam.y + 2, z: 0 }, z0: cam.zoom, skipped: false };
    const c = X.cine; /* when the ball crosses the line (flight time is eased, so find it numerically) */
    let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; (1 - Math.pow(1 - m, 1.6) < crossF ? lo = m : hi = m); } c.uHit = hi;
    cv3.hidden = false; svg.hidden = true; sizes(); skipBtn.hidden = false; if (tagCam) tagCam.textContent = 'Shot cam';
  }
  const ballAt = (c, t) => {   /* t: ms since the cine began */
    const tf = t - TS - THOLD, a = c.a, e = c.e;
    const z0 = c.head ? 1.85 : .11; /* a header leaves from head height */
    if (tf <= 0) return { x: a.x, y: a.y, z: z0 };
    const u = clamp(tf / TF, 0, 1), k = 1 - Math.pow(1 - u, 1.6), arc = Math.sin(Math.PI * u) * (.5 + c.D * .03) * (c.out === 'goal' ? .6 : 1);
    const p = { x: a.x + (e.x - a.x) * k, y: a.y + (e.y - a.y) * k, z: z0 + (e.z - z0) * k + (c.head ? arc * .3 : arc) };
    if (tf > TF) {
      const w = clamp((tf - TF) / 650, 0, 1);
      if (c.out === 'goal') p.z = Math.max(.11, e.z * (1 - eIO(clamp(w * 1.6, 0, 1))) + .11);
      else if (c.out === 'wide') { p.x += c.d * 3 * w; p.z = Math.max(.11, 1 - w * 1.4); }
      else { p.x -= c.d * 3.2 * w; p.y += c.side * -3 * w; p.z = Math.max(.11, e.z + 2.4 * w - 3.4 * w * w); }
    }
    return p;
  };
  function cineFrame(now) {
    const c = X.cine, t = (now - c.t0) * Math.min(2, Math.max(1, speed.v)), W = cv3.width, H = cv3.height, tf = t - TS - THOLD, tHit = TS + THOLD + c.uHit * TF, tEnd = TS + THOLD + TF + 1100;
    if (t > tEnd || W < 2) { endCine(); return false; }
    const swing = eIO(clamp(t / TS, 0, 1)), pf = W / H < 1.5 ? 1.3 : 1, v = c.v, a = c.a;
    const C1 = { x: a.x - v.x * 5.5 - v.y * c.side * 1.7, y: a.y - v.y * 5.5 + v.x * c.side * 1.7, z: 1.8 };
    const zoom1 = clamp(.3 * (c.D + 5.5) / 7.32 / .62 / pf, 1.15, 3.2);
    const fly = clamp(tf / TF, 0, 1), ball = ballAt(c, t), fe = eIO(fly);
    /* during the flight the camera drifts forward and lower, and its aim slides from the goal to the ball */
    const adv = c.D * .28 * fe, Cc = { x: C1.x + v.x * adv, y: C1.y + v.y * adv, z: 1.8 - .45 * fe };
    const aim = { x: c.gc.x + (ball.x - c.gc.x) * .55 * fe, y: c.gc.y + (ball.y - c.gc.y) * .55 * fe, z: c.gc.z + (ball.z - c.gc.z) * .55 * fe };
    const L = (p, q, u) => ({ x: p.x + (q.x - p.x) * u, y: p.y + (q.y - p.y) * u, z: p.z + (q.z - p.z) * u });
    const C = L(c.C0, Cc, swing), tg = L(c.tg0, aim, swing);
    let zoom = c.z0 + (zoom1 - c.z0) * swing; zoom *= 1 + .05 * clamp((t - TS) / THOLD, 0, 1) + .12 * fe;
    const hitAge = t - tHit; if (hitAge > 0 && c.out === 'goal') { const sh = Math.exp(-hitAge / 160) * Math.sin(hitAge / 18) * .05; C.x += sh * -c.v.y; C.y += sh * c.v.x; C.z += sh * .6; }
    const trail = []; if (tf > 0) for (let i = 0; i < 14; i++) { const q = ballAt(c, t - i * 30); if (t - i * 30 < TS + THOLD) break; trail.push(q); }
    const K = { C, tg, zoom, ball, trail, swing, bars: swing * clamp((tEnd - t) / 250, 0, 1), net: null, label: null };
    if (c.out === 'goal' && hitAge > 0) K.net = { gx: c.gx, d: c.d, y: c.e.y, z: clamp(c.e.z, .2, 1.9), age: hitAge, amp: 1.1 * Math.exp(-hitAge / 420) };
    const lt = c.out === 'goal' ? tHit + 120 : TS + THOLD + TF + 100;
    if (t > lt) K.label = { text: { goal: 'Goal!', saved: 'Saved', blocked: 'Blocked', wide: 'Wide' }[c.out] || '', age: t - lt };
    K.who = c.who; K.head = c.head; K.kick = TS + THOLD - t;
    { /* everyone else carries on in slow motion, easing down as the ball flies */
      const d = clamp(now - c.last, 0, 60) / 1000, sl = .3 * Math.exp(-t / 1500); c.last = now;
      [...c.F.T, ...(c.F.O || [])].forEach((p, n) => { if (n % 11 === 0 || (n === c.who && tf < 0)) return; const k = K22[n]; p.x += k.vx * sl * d; p.y += k.vy * sl * d; k.ph += k.back * Math.min(k.v, 10) * sl * d / (.95 + Math.min(k.v, 10) * .27) * Math.PI * 2; });
    }
    { /* the keeper goes for it: he gets there for a save, is a hand short for a goal, and goes the wrong way for one struck straight at him */
      const them = c.d > 0 ? c.F.O : c.F.T, gk = them && them[0];
      if (gk && Math.abs(gk.x - c.gx) < 14 && c.out !== 'blocked') {
        const u = eIO(clamp((tf - TF * .22) / (TF * .5), 0, 1)), line = c.a.y + (c.e.y - c.a.y) * clamp((gk.x - c.a.x) / ((c.e.x - c.a.x) || 1), 0, 1), off = line - gk.y, dy = c.out === 'goal' && Math.abs(off) < 1.1 ? off - 2.2 * (Math.sign(off) || 1) : off, reach = clamp(Math.abs(dy) - 1.5, 0, c.out === 'saved' ? 3.2 : 1.7) * Math.sign(dy), f = c.d > 0 ? Math.PI : 0, big = clamp(Math.abs(dy) / 2.4, 0, 1);
        K.dive = { i: 0, mine: them === c.F.T, f, x: 0, y: reach * u, a: 1.25 * u * big * Math.sign(dy) * (c.d > 0 ? -1 : 1), up: u };
      }
    }
    draw3d(c.F, now, K); return true;
  }
  /* ---------- bodies ----------
     The engine only says where everyone is. How a player looks while he gets there is worked out here, from his own
     movement: how fast he is going, which way he faces (where he runs, or the ball when he is walking or backing off)
     and where he is in his stride. So real moves, the builder and every manager's moves all run the same way. */
  const K22 = Array.from({ length: 22 }, () => ({ x: null, y: 0, vx: 0, vy: 0, v: 0, f: null, ph: 0, amp: 0, back: 1, tr: [] })), kb = { x: null, y: 0, vx: 0, vy: 0, roll: 0, tr: [] };
  let kNow = 0;
  const turnTo = (a, b, k) => { const d = Math.atan2(Math.sin(b - a), Math.cos(b - a)); return a + d * k; };
  function bodies(F, now) {
    const dt = clamp((now - kNow) / 1000, 0.001, 0.1); kNow = now; X.dt = dt;
    const B = F.B, kv = 1 - Math.exp(-dt / 0.07);
    [...F.T, ...(F.O || [])].forEach((p, n) => {
      const k = K22[n], first = k.x === null || Math.hypot(p.x - k.x, p.y - k.y) > 4, home = n < 11;
      const vx = first ? 0 : (p.x - k.x) / dt, vy = first ? 0 : (p.y - k.y) / dt; k.x = p.x; k.y = p.y;
      if (first) { k.vx = k.vy = 0; k.tr.length = 0; } else { k.vx += (vx - k.vx) * kv; k.vy += (vy - k.vy) * kv; }
      k.v = Math.hypot(k.vx, k.vy);
      const toBall = Math.atan2(B.y - p.y, B.x - p.x), run = Math.atan2(k.vy, k.vx), kick = F.kick && F.kick.opp === !home && F.kick.i === n % 11 && F.kick.ms < 380 && F.kick.ms > -260 ? F.kick : null;
      const face = kick ? Math.atan2(kick.to.y - p.y, kick.to.x - p.x) : k.v > 3.4 || (k.v > 1.4 && Math.cos(run - toBall) > -0.2) ? run : toBall;
      k.f = k.f === null || first ? face : turnTo(k.f, face, 1 - Math.exp(-dt / (kick ? 0.07 : 0.13)));
      k.back = Math.cos(run - k.f) < -0.2 ? -1 : 1; k.kick = kick ? kick.ms : null;
      const v = Math.min(k.v, 10); k.amp += (clamp((v - 0.35) / 6, 0, 1) - k.amp) * (1 - Math.exp(-dt / 0.1));
      k.ph += k.back * v * dt / (0.95 + v * 0.27) * Math.PI * 2;
    });
    const jump = kb.x === null || dist(B, kb) > 6; if (jump) { kb.vx = kb.vy = 0; kb.tr.length = 0; } else { kb.roll += Math.hypot(B.x - kb.x, B.y - kb.y) * (B.x >= kb.x ? 1 : -1); kb.vx += ((B.x - kb.x) / dt - kb.vx) * kv; kb.vy += ((B.y - kb.y) / dt - kb.vy) * kv; } kb.x = B.x; kb.y = B.y;
    /* a short fading track behind a full sprint and a struck ball; none for a jog, a walk to a new phase, or a drag */
    const mark = (k, p, on, keep) => { if (on) k.tr.push({ x: p.x, y: p.y, t: now }); while (k.tr.length && now - k.tr[0].t > keep) k.tr.shift(); };
    const gl = reduce || (F.p >= 9 && X.decor.side !== 'rep');
    [...F.T, ...(F.O || [])].forEach((p, n) => { const k = K22[n]; mark(k, p, !gl && k.v > 5.6 && k.v < 13, 380); });
    mark(kb, { x: B.x, y: B.y - F.lift * 1.3 }, !gl && Math.hypot(kb.vx, kb.vy) > 11 && F.p < 9 || (!gl && X.decor.side !== 'rep' && F.lift > 0.02), 300);
  }
  let slowFrames = 0;
  X.draw = (F, now) => {
    X.n++; if (!X.cine) bodies(F, now);
    if (lastNow) { const dt = now - lastNow; if (dt < 400 && !X.cine) { ema += (dt - ema) * .06; if (++nf > 90 && ema > 45 && ++slowFrames > 60) lag = true; } } lastNow = now;
    if (X.cine) { if (cineFrame(now)) return; }
    else if (F.shot && X.cineKey !== X.t0 && cineOK()) { X.cineKey = X.t0; startCine(F, now); if (X.cine && cineFrame(now)) return; }
    if (want3() && !X3.scene && !X3.busy) load3();
    if (X.mode === '2d') { if (X3.cv) X3.cv.hidden = X3.pad.hidden = true; draw2d(F); } else draw3d(F, now);
  };
  function draw2d(F) {
    const sc = X.ms === 1 ? '' : ` scale(${f2(X.ms)})`;
    F.T.forEach((p, i) => tN[i].m.setAttribute('transform', `translate(${f2(p.x)} ${f2(p.y)})${sc}`));
    gOpp.style.display = F.O ? '' : 'none'; if (F.O) F.O.forEach((p, i) => oN[i].m.setAttribute('transform', `translate(${f2(p.x)} ${f2(p.y)})${sc}`));
    gBall.setAttribute('transform', `translate(${f2(F.B.x)} ${f2(F.B.y - F.lift * 1.3)}) scale(${f2(1 + F.lift * .45)})`);
    /* the ball rolls, and its shadow drops away from it when it is in the air */
    gBall.lastChild.setAttribute('transform', `rotate(${Math.round(kb.roll * 60) % 360})`); gBall.firstChild.setAttribute('cx', f2(.2 + F.lift * 1.1)); gBall.firstChild.setAttribute('cy', f2(.3 + F.lift * 1.9));
    [...K22, kb].forEach((k, n) => { const t = n > 10 && n < 22 && !F.O ? [] : k.tr, on = t.length > 2, q = t.map(p => f2(p.x) + ' ' + f2(p.y)); trk[n].forEach((e, j) => { if (!on && !e.on) return; e.on = on; const w = n === 22 ? 1.1 : 2.6 * X.ms; e.setAttribute('d', on ? 'M' + q.slice(j ? t.length >> 1 : 0).join('L') : ''); e.setAttribute('stroke-width', f2(j ? w : w * .62)); e.setAttribute('stroke', n === 22 ? '#2456c9' : n > 10 ? X.team.opp2 : n ? X.team.kit : X.team.gk); }); });
    rings.forEach((r, n) => { const p = F.T[X.decor.spot[n]]; if (p) r.setAttribute('transform', `translate(${f2(p.x)} ${f2(p.y)})${sc}`); });
    floats.forEach((r, n) => { const p = F.T[X.decor.float[n]]; if (p) { r.setAttribute('cx', f2(p.x)); r.setAttribute('cy', f2(p.y)); r.setAttribute('r', f2(2.5 * X.ms)); } });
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
  function draw3d(F, now, K) {
    const W = cv3.width, H = cv3.height; if (W < 2) return;
    const dc = K ? {} : X.decor, sp = dc.spot || [], cam = X.cam;
    if (!K) { const focus = sp.length ? sp.reduce((a, i) => ({ x: a.x + F.T[i].x / sp.length, y: a.y + F.T[i].y / sp.length }), { x: 0, y: 0 }) : F.B;
    /* the operator: he follows a little ahead of the ball, speeds up and slows down smoothly, and pans at the same pace on
       every screen, however fast it redraws */
    const go = (k, to, w) => { const v = k + 'v', d = X.dt || .016; if (reduce) { cam[k] = to; return; } const a = (to - cam[k]) * w * w - 2 * w * (cam[v] || 0); cam[v] = (cam[v] || 0) + a * d; cam[k] += cam[v] * d; };
    go('x', clamp((F.B.x + clamp(kb.vx, -14, 14) * .3) * 0.6 + focus.x * 0.4, 30, 75), 4.2); go('y', clamp(F.B.y * 0.5 + 17, 24, 44), 4.2); go('zoom', sp.length ? 1.3 : 1.05, 2.6); }
    let C = K ? K.C : { x: cam.x, y: cam.y - 58, z: 40 }; const tg = K ? K.tg : { x: cam.x, y: cam.y + 2, z: 0 };
    const gl = X3.on && X3.scene, scr3 = scr.classList; if (X3.cv) { X3.cv.hidden = !gl; X3.pad.hidden = !gl || !!K; } scr3.toggle('gl', !!gl);
    if (gl && !K) { /* the visitor's own turn, tilt and zoom, around whatever the camera is following */
      const o = X.orbit, k = reduce ? 1 : 1 - Math.exp(-(X.dt || .016) / .11); ['yaw', 'tilt', 'zoom'].forEach(n => { o[n] += (o.to[n] - o[n]) * k; });
      const r = 72.1 * o.zoom, up = .588 + o.tilt, a = -Math.PI / 2 + o.yaw; C = { x: tg.x + Math.cos(a) * Math.cos(up) * r, y: tg.y + Math.sin(a) * Math.cos(up) * r, z: Math.max(1.6, Math.sin(up) * r) };
    }
    let fx = tg.x - C.x, fy = tg.y - C.y, fz = tg.z - C.z; const fl = Math.hypot(fx, fy, fz); fx /= fl; fy /= fl; fz /= fl;
    let rx = fy, ry = -fx; const rl = Math.hypot(rx, ry); rx /= rl; ry /= rl;
    const ux = ry * fz, uy = -rx * fz, uz = rx * fy - ry * fx, Fo = Math.min(W, H * 16 / 9) * 0.62 * (K ? K.zoom : cam.zoom) * (W / H < 1.5 ? 1.3 : 1); /* taller phone screens get a closer camera */
    const pr = (x, y, z = 0) => { const vx = x - C.x, vy = y - C.y, vz = z - C.z, zr = vx * fx + vy * fy + vz * fz, zc = zr < .05 ? .05 : zr; return { x: W / 2 + Fo * (vx * rx + vy * ry) / zc, y: H / 2 - Fo * (vx * ux + vy * uy + vz * uz) / zc, s: Fo / zc, zc: zr }; };
    /* Shot cam: the camera sits low, so parts of the pitch end up behind it. Everything is clipped at a near plane so nothing
       behind the lens is drawn. The normal broadcast camera never needs this, so it keeps the plain path. */
    const NEAR = .35, cz = p => (p.x - C.x) * fx + (p.y - C.y) * fy + ((p.z || 0) - C.z) * fz;
    const cut = (p, q, zp, zq) => { const t = (NEAR - zp) / (zq - zp); return { x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, z: (p.z || 0) + ((q.z || 0) - (p.z || 0)) * t }; };
    const poly = (pts, open) => {
      c3.beginPath();
      if (!K) { pts.forEach((p, k) => { const q = pr(p.x, p.y, p.z || 0); k ? c3.lineTo(q.x, q.y) : c3.moveTo(q.x, q.y); }); return; }
      const Z = pts.map(cz), n = pts.length;
      if (open) {
        let down = false; const to = p => { const q = pr(p.x, p.y, p.z || 0); down ? c3.lineTo(q.x, q.y) : c3.moveTo(q.x, q.y); down = true; };
        for (let i = 0; i < n; i++) {
          const a = pts[i], za = Z[i]; if (!i) { if (za >= NEAR) to(a); continue; }
          const b = pts[i - 1], zb = Z[i - 1];
          if (zb >= NEAR && za >= NEAR) to(a); else if (zb >= NEAR) { to(cut(b, a, zb, za)); down = false; } else if (za >= NEAR) { down = false; to(cut(b, a, zb, za)); to(a); }
        }
        return;
      }
      const out = []; for (let i = 0; i < n; i++) { const a = pts[i], b = pts[(i + 1) % n], za = Z[i], zb = Z[(i + 1) % n]; if (za >= NEAR) out.push(a); if ((za >= NEAR) !== (zb >= NEAR)) out.push(cut(a, b, za, zb)); }
      out.forEach((p, k) => { const q = pr(p.x, p.y, p.z || 0); k ? c3.lineTo(q.x, q.y) : c3.moveTo(q.x, q.y); });
    };
    const vignette = al => { const vg = c3.createRadialGradient(W / 2, H / 2, H * .35, W / 2, H / 2, W * .75); vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, `rgba(0,0,0,${al})`); c3.fillStyle = vg; c3.fillRect(0, 0, W, H); };
    if (gl) { /* Three.js draws the scene; this canvas lies on top with the lettering, the streak behind the ball and the letterbox */
      const models = players.v === 'models' || !!K && K.swing > .5;
      gl.draw({ X, F, K, C, aim: tg, fov: 2 * Math.atan(H / 2 / Fo) * 180 / Math.PI, now, K22, kb, models, w: W, h: H });
      c3.clearRect(0, 0, W, H); vignette(.38);
      if (!K && X.labels) F.T.forEach((q, i) => { const o = pr(q.x, q.y, models ? 2.75 : 2.3), r = o.s * .55; if (o.zc > 2 && r > 4) tagName(i, o.x, o.y, Math.min(r, H / 22)); });
      if (K) { kExtras(); kOver(); } else ballStreak();
      return;
    }
    c3.fillStyle = '#0d3a1f'; c3.fillRect(0, 0, W, H);
    for (let k = -2; k < 13; k++) { poly(rect(k * 10.5, -12, 10.5, 92)); c3.fillStyle = k % 2 ? '#1f6b39' : '#236f3d'; c3.fill(); }
    if (X.space && F.O) {
      const g = control(F.T, F.O), cw = 105 / GC, ch = 68 / GR, k = hex(X.team.kit), light = lum(X.team.kit) > 0.6, mc = light ? '120,170,255' : `${k[0]},${k[1]},${k[2]}`;
      for (let r = 0; r < GR; r++) for (let c = 0; c < GC; c++) { const v = g[r * GC + c], a = Math.abs(v - .5) * 2 * .42; if (a < .03) continue; poly(rect(c * cw, r * ch, cw + .05, ch + .05)); c3.fillStyle = v > .5 ? `rgba(${mc},${a})` : `rgba(240,244,248,${a * .6})`; c3.fill(); }
    }
    c3.strokeStyle = 'rgba(255,255,255,.85)'; c3.lineWidth = Math.max(1, W / 700);
    PITCH_LINES.forEach(pts => { poly(dense(pts), 1); c3.stroke(); });
    { // far stand, crowd and advertising boards
      const s0 = pr(52, 72, 0), s1 = pr(52, 104, 18), gr = c3.createLinearGradient(0, s0.y, 0, s1.y);
      gr.addColorStop(0, '#161d26'); gr.addColorStop(1, '#090c10');
      poly([{ x: -80, y: 72, z: 0 }, { x: 185, y: 72, z: 0 }, { x: 185, y: 104, z: 18 }, { x: -80, y: 104, z: 18 }]); c3.fillStyle = gr; c3.fill();
      for (let r = 0; r < 12; r++) { const yy = 73.5 + r * 2.5, zz = (yy - 72) / 32 * 18; for (let k = 0; k < 120; k++) { const xx = -42 + k * 1.55 + (r % 2) * 0.7, q = pr(xx, yy, zz + 0.4); if (q.zc < NEAR) continue; const sz = Math.max(1, q.s * 0.45), c = rnd(k, r); c3.fillStyle = c < .25 ? 'rgba(200,16,46,.55)' : c < .5 ? 'rgba(220,225,232,.35)' : c < .7 ? 'rgba(143,240,180,.22)' : 'rgba(90,110,140,.35)'; c3.fillRect(q.x - sz / 2, q.y - sz, sz, sz); } }
      poly([{ x: -80, y: 70.5, z: 0 }, { x: 185, y: 70.5, z: 0 }, { x: 185, y: 70.5, z: 0.95 }, { x: -80, y: 70.5, z: 0.95 }]); c3.fillStyle = '#0f2340'; c3.fill();
      for (let k = 0; k < 20; k++) { const x0 = -42 + k * 10; poly([{ x: x0 + 1, y: 70.45, z: 0.25 }, { x: x0 + 7, y: 70.45, z: 0.25 }, { x: x0 + 7, y: 70.45, z: 0.7 }, { x: x0 + 1, y: 70.45, z: 0.7 }]); c3.fillStyle = k % 3 ? 'rgba(255,255,255,.55)' : 'rgba(143,240,180,.85)'; c3.fill(); }
    }
    [[0, -1], [105, 1]].forEach(([gx, d]) => { // goals with nets
      const back = gx + d * 2;
      poly([{ x: back, y: 30.34, z: 0 }, { x: back, y: 37.66, z: 0 }, { x: back, y: 37.66, z: 2 }, { x: back, y: 30.34, z: 2 }]); c3.fillStyle = 'rgba(255,255,255,.12)'; c3.fill();
      poly([{ x: gx, y: 30.34, z: 2.44 }, { x: back, y: 30.34, z: 2 }, { x: back, y: 37.66, z: 2 }, { x: gx, y: 37.66, z: 2.44 }]); c3.fill();
      c3.strokeStyle = 'rgba(255,255,255,.35)'; c3.lineWidth = Math.max(1, W / 900);
      for (let k = 1; k < 8; k++) { const yy = 30.34 + k * 7.32 / 8; poly([{ x: gx, y: yy, z: 2.44 }, { x: back, y: yy, z: 2 }, { x: back, y: yy, z: 0 }], 1); c3.stroke(); }
      c3.strokeStyle = '#ffffff'; c3.lineWidth = Math.max(2, W / 380); c3.lineJoin = 'round';
      poly([{ x: gx, y: 30.34, z: 0 }, { x: gx, y: 30.34, z: 2.44 }, { x: gx, y: 37.66, z: 2.44 }, { x: gx, y: 37.66, z: 0 }], 1); c3.stroke();
    });
    const p = (now - X.t0) / (X.info.T || 1500);
    (dc.zones || []).forEach(([x, y, w, h]) => { poly(rect(x, y, w, h)); c3.fillStyle = 'rgba(143,240,180,.12)'; c3.fill(); c3.strokeStyle = 'rgba(143,240,180,.85)'; c3.lineWidth = Math.max(1, W / 600); c3.setLineDash([8, 6]); c3.stroke(); c3.setLineDash([]); });
    const defT = dc.side === 'def' ? F.T : F.O;
    if (!K && X.shadow && defT) defT.forEach((q, i) => {
      const dB = dist(q, F.B), al = Math.min(clamp((27 - dB) / 7, 0, 1), clamp((dB - .8) / 1.6, 0, 1)); if (!i || al <= 0) return; /* fades in and out with distance instead of blinking */
      const ang = Math.atan2(q.y - F.B.y, q.x - F.B.x), L = 13, hw = .36, a1 = { x: q.x + Math.cos(ang - hw) * L, y: q.y + Math.sin(ang - hw) * L }, a2 = { x: q.x + Math.cos(ang + hw) * L, y: q.y + Math.sin(ang + hw) * L };
      const s0 = pr(q.x, q.y), s1 = pr((a1.x + a2.x) / 2, (a1.y + a2.y) / 2), gr = c3.createLinearGradient(s0.x, s0.y, s1.x, s1.y);
      gr.addColorStop(0, `rgba(255,255,255,${(.32 * al).toFixed(3)})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); poly([q, a1, a2]); c3.fillStyle = gr; c3.fill();
    });
    if ((dc.rest || []).length >= 3) { poly(hull(dc.rest.map(i => F.T[i]))); c3.fillStyle = 'rgba(143,240,180,.13)'; c3.fill(); }
    if (!K && X.trail && X.trail.length > 1) { c3.save(); c3.lineCap = 'round'; c3.lineJoin = 'round'; c3.strokeStyle = 'rgba(255,255,255,.75)'; c3.lineWidth = Math.max(1.5, W / 520); c3.setLineDash([W / 110, W / 160]); poly(X.trail); c3.stroke(); c3.restore(); }
    /* arrows are drawn by one steady stroke with the head at its tip; the last step's fade away under the new ones */
    const drawArrow = (a, u, al) => {
      if (dist(a.a, a.z) < 3.6 || u <= 0) return;
      const n = 22, pts = Array.from({ length: n + 1 }, (_, k) => bez(a.a, a.c, a.z, u * k / n)), col = a.kind === 'run' ? '#8ff0b4' : a.kind === 'pass' ? '#ffffff' : a.kind === 'orun' ? '#c9d3cd' : '#ff5a4f';
      c3.save(); c3.globalAlpha = al; c3.lineCap = 'round'; c3.lineWidth = Math.max(2, W / (a.kind === 'pass' ? 420 : 300)); c3.strokeStyle = col; c3.shadowColor = col; c3.shadowBlur = W / 120;
      if (a.kind === 'pass') c3.setLineDash([W / 90, W / 140]);
      poly(pts); c3.stroke(); c3.setLineDash([]);
      const e = pts[n], q = pts[n - 3], ang = Math.atan2(e.y - q.y, e.x - q.x), h = Math.min(1.8, dist(pts[0], e) * .4);
      if (h > .3) { poly([{ x: e.x - h * Math.cos(ang - .5), y: e.y - h * Math.sin(ang - .5) }, e, { x: e.x - h * Math.cos(ang + .5), y: e.y - h * Math.sin(ang + .5) }], 1); c3.lineWidth = Math.max(2, W / 300); c3.stroke(); }
      c3.restore();
    };
    if (!K && X.old && !reduce) { const al = 1 - (now - X.old.t) / 420; if (al > 0) X.old.arrows.forEach(a => drawArrow(a, 1, al * .7)); else X.old = null; }
    (dc.arrows || []).forEach(a => { const start = a.kind === 'pass' ? (X.info.passFrac || 0) : 0, u = clamp((p - start) / (a.kind === 'pass' ? Math.max(.12, X.info.passDur || .5) : .6), 0, 1); drawArrow(a, reduce ? 1 : a.kind === 'pass' ? u * (1.28 - .28 * u) : eIO(u), 1); });
    sp.forEach(i => { const q = F.T[i]; if (!q) return; const u = clamp(p / .6, 0, 1); c3.save(); c3.strokeStyle = '#8ff0b4'; c3.lineWidth = Math.max(2, W / 260); c3.shadowColor = '#8ff0b4'; c3.shadowBlur = W / 100; poly(circlePts(q.x, q.y, 2.6, -1.2, -1.2 + Math.PI * 2.1 * u, 36)); c3.stroke(); c3.restore(); });
    (dc.float || []).forEach(i => { const q = F.T[i]; c3.save(); c3.strokeStyle = 'rgba(143,240,180,.85)'; c3.lineWidth = Math.max(1.5, W / 420); c3.setLineDash([W / 160, W / 200]); poly(circlePts(q.x, q.y, 2.3)); c3.stroke(); c3.restore(); });
    const figs = [...F.T.map((q, i) => ({ q, mine: true, i })), ...(F.O || []).map((q, i) => ({ q, mine: false, i }))].map(o => ({ ...o, z: pr(o.q.x, o.q.y).s })).sort((a, b) => a.z - b.z);
    if (K) kNet();
    /* markers or player models, as the visitor chose. The shot cam is close enough to need bodies, so it always ends up on
       the models: they fade in for the markers while the camera swings down. */
    const body = players.v === 'models' ? 1 : K ? clamp((K.swing - .3) / .4, 0, 1) : 0;
    figs.forEach(({ q, mine, i }) => {
      if (body < 1) { c3.globalAlpha = 1 - body; marker(q, mine, i); }
      if (body > 0) { c3.globalAlpha = body; figure(q, mine, i); }
      c3.globalAlpha = 1;
    });
    if (K) kExtras();
    if (!K) ballStreak();
    const BP = K ? K.ball : { x: F.B.x, y: F.B.y, z: .11 + F.lift * 5 }, bh = pr(BP.x, BP.y, BP.z), bg = pr(BP.x, BP.y, 0), br = Math.max(2, bg.s * (K ? .13 : .22));
    c3.fillStyle = 'rgba(0,0,0,.4)'; c3.beginPath(); c3.ellipse(bg.x, bg.y, br, br * .4, 0, 0, Math.PI * 2); c3.fill();
    c3.fillStyle = '#fff'; c3.beginPath(); c3.arc(bh.x, bh.y - br, br, 0, Math.PI * 2); c3.fill();
    vignette(.5);
    if (K) kOver();
    /* one marker: a plain upright piece in the team colour. It tips a little into a run, and a short arc on the grass shows
       which way he is facing. */
    function marker(q, mine, i) {
      const k = K22[mine ? i : i + 11], f = k.f || 0, tip = k.amp * .32 * k.back, g = pr(q.x, q.y), hd = pr(q.x + Math.cos(f) * tip, q.y + Math.sin(f) * tip, 1.9), r = Math.max(2, g.s * .55); if (K && (g.zc < 3.5 || hd.zc < 3.5)) return;
      const col = mine ? (i ? X.team.kit : X.team.gk) : (i ? X.team.opp3 : '#f2c300');
      c3.lineCap = 'round';
      c3.fillStyle = 'rgba(0,0,0,.35)'; c3.beginPath(); c3.ellipse(g.x + r * .6, g.y + r * .15, r * 1.3, r * .5, 0, 0, Math.PI * 2); c3.fill();
      c3.strokeStyle = 'rgba(255,255,255,.62)'; c3.lineWidth = Math.max(1.2, r * .2); poly(circlePts(q.x, q.y, 1.35, f - .62, f + .62, 10), 1); c3.stroke();
      c3.strokeStyle = col; c3.lineWidth = r * 1.5; c3.beginPath(); c3.moveTo(g.x, g.y - r * .4); c3.lineTo(hd.x, hd.y + r * .9); c3.stroke();
      if (lum(col) > 0.85) { c3.strokeStyle = 'rgba(0,0,0,.18)'; c3.lineWidth = Math.max(1, r * .18); c3.beginPath(); c3.moveTo(g.x + r * .75, g.y - r * .4); c3.lineTo(hd.x + r * .75, hd.y + r * .9); c3.stroke(); }
      c3.fillStyle = mine ? '#f0c8a8' : '#d9b08c'; c3.beginPath(); c3.arc(hd.x, hd.y, r * .62, 0, Math.PI * 2); c3.fill();
      if (!K && mine && X.labels && r > 4) tagName(i, hd.x, hd.y - r * 1.1, r);
    }
    function tagName(i, x, y, r) {
      c3.font = `700 ${Math.round(Math.max(r * 1.2, 10 * (cv3.width / cv3.clientWidth || 1)))}px "Big Shoulders",sans-serif`; /* never under 10 px on screen */
      c3.textAlign = 'center'; c3.fillStyle = '#fff'; c3.fillText(X.lab[i] || '', x, y);
    }
    /* one player: legs, body, arms and head from a handful of strokes. Drawn a little larger than life so the shape of a
       run still reads from the stand; plain team colours only. */
    function figure(q, mine, i) {
      const g = pr(q.x, q.y); if (K && g.zc < 3.5) return;
      const k = K22[mine ? i : i + 11], S = K ? 1.03 : 1.36, px = g.s, amp = k.amp, ph = k.ph, f = k.f || 0, col = mine ? (i ? X.team.kit : X.team.gk) : (i ? X.team.opp3 : '#f2c300');
      const dv = K && K.dive && K.dive.i === i && !K.dive.mine === !mine ? K.dive : null, face = dv ? dv.f : f, cf = Math.cos(face), sf = Math.sin(face), tilt = dv ? dv.a : 0, ct = Math.cos(tilt), st = Math.sin(tilt);
      const ox = q.x + (dv ? dv.x : 0), oy = q.y + (dv ? dv.y : 0);
      /* a point on the body: a forward, b to his side, z up */
      const J = (a, b, z) => { a *= S; b *= S; z *= S; const b2 = b * ct + z * st, z2 = Math.max(0, z * ct - b * st); return pr(ox + cf * a - sf * b2, oy + sf * a + cf * b2, z2); };
      const line = (pts, w, c) => { c3.strokeStyle = c; c3.lineWidth = Math.max(1, w * S * px); c3.beginPath(); pts.forEach((o, n) => n ? c3.lineTo(o.x, o.y) : c3.moveTo(o.x, o.y)); c3.stroke(); };
      const lean = amp * .2 * k.back, bob = amp * .05 * Math.abs(Math.cos(ph)), hz = .9 - amp * .05 + bob;
      let sw = null; const km = K ? (K.who === i && mine && !K.head ? K.kick : null) : k.kick; if (km !== null && km !== undefined && km < 380) { const t = Math.max(km, -260); sw = t > 0 ? -1.05 * clamp(1 - t / 380, 0, 1) : -1.05 + 2.1 * eIO(clamp(-t / 150, 0, 1)) - clamp((-t - 150) / 110, 0, 1) * .9; }
      const leg = s => {
        let th = amp * .82 * Math.sin(ph + (s > 0 ? 0 : Math.PI)) + (amp < .15 ? .06 * s : 0), bd = .12 + amp * 1.35 * Math.max(0, Math.cos(ph + (s > 0 ? 0 : Math.PI)) * .8 + .2);
        if (sw !== null && s > 0) { th = sw; bd = sw < 0 ? .9 * -sw : .1; }
        const kx = .46 * Math.sin(th), kz = hz - .46 * Math.cos(th), ax = kx + .46 * Math.sin(th - bd), az = Math.max(.04, kz - .46 * Math.cos(th - bd));
        return [J(0, .11 * s, hz), J(kx, .12 * s, kz), J(ax, .12 * s, az), J(ax + .13, .12 * s, az)];
      };
      const arm = s => { const th = -amp * .9 * Math.sin(ph + (s > 0 ? 0 : Math.PI)), sx = lean * .9, z = 1.42 + bob; if (dv) return [J(sx, .2 * s, z), J(.1, .25 * s - dv.up * .1, z + .3 * dv.up), J(.12, .16 * s, z + .62 * dv.up)]; const ex = sx + .27 * Math.sin(th), ez = z - .28 * Math.cos(th); return [J(sx, .23 * s, z), J(ex, .29 * s, ez), J(ex + .22 * Math.sin(th + .3 + amp * 1.1), .26 * s, ez - .24 * Math.cos(th + .3 + amp * 1.1))]; };
      const r = px * .55; c3.lineCap = 'round'; c3.lineJoin = 'round';
      const sh = pr(ox + cf * lean * .5, oy + sf * lean * .5); c3.fillStyle = 'rgba(0,0,0,.34)'; c3.beginPath(); c3.ellipse(sh.x + r * .5, sh.y + r * .1, r * (1.15 + amp * .35), r * .42, 0, 0, Math.PI * 2); c3.fill();
      const dark = shade(col, lum(col) > .6 ? .72 : .62), skin = mine ? '#e9bd9a' : '#d3a985', near = (-sf * -fx + cf * -fy) > 0 ? 1 : -1;
      const limb = s => { const L = leg(s); const at = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u }), kn = at(L[1], L[2], .3); line([at(L[0], L[1], .6), L[1], kn], .15, skin); line([kn, L[2]], .15, col); line([L[2], L[3]], .12, '#15191c'); line([L[0], at(L[0], L[1], .68)], .24, dark); };
      const hand = s => { const A = arm(s); if (px > 6) line(A, .1, skin); line([A[0], A[1]], .15, dv ? col : shade(col, .88)); };
      limb(-near); hand(-near); limb(near);
      const top = 1.42 + bob, H1 = J(0, .12, hz + .06), H2 = J(0, -.12, hz + .06), S1 = J(lean, .19, top), S2 = J(lean, -.19, top);
      c3.fillStyle = c3.strokeStyle = col; c3.lineWidth = Math.max(1.5, .2 * S * px); c3.beginPath(); c3.moveTo(H1.x, H1.y); c3.lineTo(S1.x, S1.y); c3.lineTo(S2.x, S2.y); c3.lineTo(H2.x, H2.y); c3.closePath(); c3.fill(); c3.stroke();
      hand(near);
      const hd = J(lean * 1.25 + .03, 0, 1.74 + bob), hr = Math.max(1.6, .155 * S * px); c3.fillStyle = skin; c3.beginPath(); c3.arc(hd.x, hd.y, hr, 0, Math.PI * 2); c3.fill();
      c3.fillStyle = HAIR[(i * 7 + (mine ? 0 : 3)) % HAIR.length]; const hb = J(lean * 1.25 - .02, 0, 1.79 + bob), an = Math.atan2(hb.y - hd.y, hb.x - hd.x); c3.beginPath(); c3.arc(hd.x, hd.y, hr * 1.04, an - 1.45, an + 1.45); c3.fill();
      if (!K && mine && X.labels && r > 4) tagName(i, g.x + (hd.x - g.x) * .8, pr(q.x, q.y, 1.95 * S).y - r * .5, r);
    }
    function ballStreak() {
      if (kb.tr.length < 3 || F.lift >= .02) return;
       const n = kb.tr.length; c3.save(); c3.lineCap = 'round'; for (let i = 1; i < n; i++) { const a = pr(kb.tr[i - 1].x, kb.tr[i - 1].y, .15), b = pr(kb.tr[i].x, kb.tr[i].y, .15), u = 1 - (now - kb.tr[i].t) / 300; if (u <= 0) continue; c3.strokeStyle = `rgba(255,255,255,${(.4 * u).toFixed(3)})`; c3.lineWidth = Math.max(1.5, b.s * .3 * u); c3.beginPath(); c3.moveTo(a.x, a.y); c3.lineTo(b.x, b.y); c3.stroke(); } c3.restore();
    }
    function kNet() {
      const nt = K.net;
      if (nt) { /* the back of the net ripples out from where the ball hit it */
        const back = nt.gx + nt.d * 2, ny = 9, nz = 5, V = [];
        for (let j = 0; j <= ny; j++) { V.push([]); for (let k = 0; k <= nz; k++) { const y = 30.34 + j * 7.32 / ny, z = k * 2 / nz, dd = Math.hypot(y - nt.y, z - nt.z), w = nt.amp * Math.exp(-dd * dd / 5) * Math.cos(nt.age / 75 - dd * .9); V[j].push({ x: back + nt.d * w, y, z }); } }
        c3.save(); c3.strokeStyle = 'rgba(255,255,255,.55)'; c3.lineWidth = Math.max(1, W / 800); c3.lineJoin = 'round';
        for (let j = 0; j <= ny; j++) { poly(V[j], 1); c3.stroke(); }
        for (let k = 0; k <= nz; k++) { poly(V.map(c => c[k]), 1); c3.stroke(); }
        c3.restore();
      }
    }
    function kExtras() {
      const tr = K.trail; /* a tapering streak behind the ball */
      if (tr && tr.length > 1) {
        c3.save(); c3.lineCap = 'round';
        for (let i = 0; i < tr.length - 1; i++) { const a = pr(tr[i].x, tr[i].y, tr[i].z), b = pr(tr[i + 1].x, tr[i + 1].y, tr[i + 1].z); if (a.zc < .5 || b.zc < .5) continue; const f = 1 - i / (tr.length - 1); c3.strokeStyle = `rgba(143,240,180,${(.75 * f).toFixed(3)})`; c3.lineWidth = Math.max(1.5, W / 150 * f); c3.beginPath(); c3.moveTo(a.x, a.y - a.s * .22); c3.lineTo(b.x, b.y - b.s * .22); c3.stroke(); }
        c3.restore();
      }
    }
    function kOver() {
      const bh = Math.round(H * .075 * K.bars); /* letterbox bars slide in while the camera swings round */
      if (bh > 0) { c3.fillStyle = '#050b07'; c3.fillRect(0, 0, W, bh); c3.fillRect(0, H - bh, W, bh); }
      const lb = K.label;
      if (lb) {
        const u = clamp(lb.age / 260, 0, 1), sc = 1 + (1 - u) * .5 * Math.exp(-lb.age / 120) + (1 - Math.pow(1 - u, 3)) * .0;
        c3.save(); c3.translate(W / 2, H * .3); c3.rotate(-.06); c3.scale(sc, sc); c3.globalAlpha = u; c3.textAlign = 'center'; c3.textBaseline = 'middle';
        const fs = Math.round(Math.max(26, H * .15)); c3.font = `700 ${fs}px Kalam,cursive`; c3.lineJoin = 'round';
        c3.lineWidth = fs * .16; c3.strokeStyle = 'rgba(6,20,12,.85)'; c3.strokeText(lb.text, 0, 0); c3.fillStyle = '#fff'; c3.fillText(lb.text, 0, 0);
        const tw = c3.measureText(lb.text).width; c3.strokeStyle = '#8ff0b4'; c3.lineWidth = Math.max(3, fs * .06); c3.lineCap = 'round'; c3.beginPath(); c3.moveTo(-tw * .5, fs * .52); c3.quadraticCurveTo(0, fs * .6, tw * .5 * clamp(lb.age / 400, 0, 1) * 2 - tw * .5, fs * .5); c3.stroke();
        c3.restore();
      }
    }
  }
  return X;
}
export function Player(o) {
  const st = { list: [], i: 0, playing: false, timer: 0 };
  st.load = list => { st.list = list; st.i = 0; st.stop(); st.show(0, true); };
  st.show = (i, snap) => { st.i = clamp(i, 0, st.list.length - 1); o.show(st.list[st.i], st.i, snap, over => { if (st.playing) st.next(over); }); o.ui && o.ui(st); };
  st.next = (over = 0) => { clearTimeout(st.timer); const s = st.list[st.i]; st.timer = setTimeout(() => { if (!st.playing) return; if (st.i >= st.list.length - 1) { st.stop(); o.ui && o.ui(st); o.end && o.end(); return; } st.show(st.i + 1); }, Math.max(220 / speed.v, clamp(300 + (s.cap || '').length * 6, 450, 1300) / speed.v - over)); /* a long run that is still going eats into the pause, so the next step comes no later */ };
  st.play = () => { if (st.playing) { st.stop(); o.ui && o.ui(st); return; } st.playing = true; if (st.i >= st.list.length - 1) st.show(0, true); else { const w = o.wait ? o.wait() : 0; if (w) { st.timer = setTimeout(() => { if (st.playing) st.show(st.i + 1); }, w); o.ui && o.ui(st); } else st.show(st.i + 1); } };
  st.stop = () => { st.playing = false; clearTimeout(st.timer); };
  return st;
}
export const stepDur = (list, i) => { const s = list[i]; if (!i) return 1100; let m = 0; s.movers.forEach(j => { m = Math.max(m, dist(list[i - 1].team[j], s.team[j])); }); return clamp(1000 + m * 24, 1000, 1900); };
export function bind(stage, motion, getInfo, ui, end) {
  const pl = Player({
    show: (s, i, snap, done) => {
      const list = pl.list, slow = stage.mode === '3d' && s.spot.length > 0 && i > 0 && !snap, dur = stepDur(list, i) / speed.v;
      motion.go(s, { movers: s.movers, omovers: s.omovers, dur, slow: slow ? 1.35 : 1, rate: speed.v, next: pl.playing ? list[i + 1] : null, snap, glide: snap, done });
      /* the pass arrow follows the ball's real line: from where the passer lets it go to where the receiver takes it */
      const pa = !snap && motion.passArrow, arrows = pa ? s.arrows.map(a => a.kind === 'pass' ? { ...a, ...pa } : a) : s.arrows;
      stage.show({ ...s, arrows }, { ...getInfo(i, list.length, s), slow, T: motion.T || dur, passFrac: snap ? 0 : motion.passAt, passDur: snap ? 0 : motion.passDur, passMs: snap ? 0 : motion.passAt * (motion.T || dur) });
    }, ui, end,
    /* both sides are still walking to their places for a new phase: let them get there, and be seen, before the move starts */
    wait: () => motion.tw && motion.tw.glide ? 900 : 0
  });
  return pl;
}
export let savedMode = '3d'; try { savedMode = localStorage.getItem('pt-mode') || '3d'; } catch (_) {}
export function wireMode(root, stage, onChange) {
  const btns = root.querySelectorAll('[data-mode]'), looks = root.querySelector('.looks');
  /* the whiteboard has its own discs, so the choice of players only shows with the 3D camera */
  const set = m => { stage.setMode(m); looks.hidden = m !== '3d'; btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === m))); };
  btns.forEach(b => b.onclick = () => { set(b.dataset.mode); savedMode = b.dataset.mode; try { localStorage.setItem('pt-mode', b.dataset.mode); } catch (_) {} onChange && onChange(); });
  const mark = () => document.querySelectorAll('[data-players]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.players === players.v)));
  looks.onclick = e => { const b = e.target.closest('[data-players]'); if (!b) return; players.v = b.dataset.players; try { localStorage.setItem('pt-players', players.v); } catch (_) {} mark(); };
  mark(); set(savedMode);
  return set;
}
