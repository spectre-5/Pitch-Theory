/* Live space map (prototype): plays a manager's moves on a top-down canvas and redraws who owns the space every frame. */
import { clamp, hex, lum } from '../../js/util.js';
import { NAMES, teamOf } from '../../js/teams.js';
import { simulate, Motion, contour, PITCH_LINES, dense } from '../../js/engine.js';
import { styleOf } from '../../js/style.js';
import { Player, stepDur } from '../../js/stage.js';
import { W, H, Tracker, control, voronoi, area, lanes, summary, reach } from './field.js';

const $ = id => document.getElementById(id);
const NC = 105, NR = 68;            /* one cell per square metre, smoothed when drawn */
const M = 3;                        /* metres of grass drawn round the pitch */
const PEN = '#8ff0b4', RED = '255,90,79';

const getData = () => window.PT_DATA ? Promise.resolve(window.PT_DATA) : fetch('../../data/site.json').then(r => { if (!r.ok) throw new Error(r.status); return r.json(); });

getData().then(boot).catch(e => { console.error(e.stack || e); const l = $('loading'); if (l) l.textContent = 'The manager data could not load. Reload the page to try again.'; console.error(e); });

function boot(D) {
  $('loading').remove();
  const MG = D.M.filter(m => D.SEQ[m.id]);
  const sel = $('mgr');
  [['Current managers', MG.filter(m => !m.legend)], ['Legends', MG.filter(m => m.legend)]].forEach(([lab, list]) => {
    if (!list.length) return; const g = document.createElement('optgroup'); g.label = lab;
    list.forEach(m => g.appendChild(new Option(m.name, m.id))); sel.appendChild(g);
  });
  const moves = m => {
    if (m._mv) return m._mv;
    const out = [];
    Object.entries(D.SEQ[m.id]).forEach(([ph, s]) => (s.variants || [s]).forEach((v, k, all) => {
      if (v.side === 'def') v.comp = styleOf(m);
      out.push({ ph, label: NAMES[ph] + (all.length > 1 ? ` ${k + 1}` : ''), v, states: null });
    }));
    return (m._mv = out);
  };

  /* ---------- state ---------- */
  const cv = $('cv'), ctx = cv.getContext('2d'), off = document.createElement('canvas'); off.width = NC; off.height = NR;
  const octx = off.getContext('2d'), img = octx.createImageData(NC, NR);
  const motion = Motion(), track = Tracker();
  const X = { layer: 'reach', lanes: true, trails: true, slow: false, m: null, mv: null, side: 'att', team: teamOf('klopp'), lab: [], poss: 'T', g: {}, hist: [], trailT: [], trailO: [], perf: [], lastStat: 0 };
  let pl = null;

  const sizes = () => { const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(r.width * d); cv.height = Math.round(r.width * 74 / 111 * d); };
  new ResizeObserver(sizes).observe(cv); sizes();

  function pick(id, phIdx = 0) {
    const m = MG.find(q => q.id === id) || MG[0]; X.m = m; X.team = teamOf(m.id); X.lab = m.lab || D.FAM[m.fam].lab;
    const list = moves(m), ph = $('ph'); ph.innerHTML = ''; list.forEach((o, i) => ph.appendChild(new Option(o.label, i))); ph.value = phIdx;
    load(list[phIdx]);
  }
  function load(o) {
    if (!o.states) o.states = simulate(o.v);
    X.mv = o; X.side = o.v.side; X.hist = []; X.trailT = []; X.trailO = [];
    pl.load(o.states);
  }
  pl = Player({
    show: (s, i, snap, done) => {
      motion.go(s, { movers: s.movers, omovers: s.omovers, dur: stepDur(pl.list, i), slow: X.slow ? 2.2 : 1, snap, done });
      $('beat').textContent = s.beat || ''; $('capt').textContent = s.cap || '';
    },
    ui: p => {
      $('play').textContent = p.playing ? 'Pause' : (p.i >= p.list.length - 1 && p.list.length > 1 ? 'Replay' : 'Play');
      $('prev').disabled = p.i === 0; $('next').disabled = p.i >= p.list.length - 1; $('play').disabled = p.list.length < 2;
      $('stepNo').textContent = p.list.length > 1 ? `Step ${p.i + 1} of ${p.list.length}` : 'One step';
    }
  });

  sel.onchange = () => pick(sel.value);
  $('ph').onchange = e => load(moves(X.m)[+e.target.value]);
  $('play').onclick = () => pl.play();
  $('prev').onclick = () => { pl.stop(); pl.show(pl.i - 1); };
  $('next').onclick = () => { pl.stop(); pl.show(pl.i + 1); };
  $('slow').onchange = e => { X.slow = e.target.checked; };
  $('lanes').onchange = e => { X.lanes = e.target.checked; };
  $('trails').onchange = e => { X.trails = e.target.checked; };
  document.querySelectorAll('.seg button').forEach(b => b.onclick = () => {
    X.layer = b.dataset.layer; document.querySelectorAll('.seg button').forEach(q => q.setAttribute('aria-pressed', String(q === b))); key();
  });
  document.addEventListener('keydown', e => {
    if (e.target.closest('input,select,textarea')) return;
    if (e.key === 'ArrowRight' && pl.i < pl.list.length - 1) { pl.stop(); pl.show(pl.i + 1); }
    if (e.key === 'ArrowLeft' && pl.i > 0) { pl.stop(); pl.show(pl.i - 1); }
    if (e.key === ' ') { e.preventDefault(); pl.play(); }
  });


  /* ---------- colours ---------- */
  const tint = () => { const k = hex(X.team.kit); return lum(X.team.kit) > 0.6 ? [120, 170, 255] : k; };
  function key() {
    const t = tint(), mine = `rgb(${t})`, rows = {
      reach: [[mine, `${X.m.name}'s side gets there first`], ['#aeb9c2', 'The opponents get there first'], ['#3fbf7a', 'Where the two meet']],
      voronoi: [[mine, `Nearest to one of ${X.m.name.split(' ').pop()}'s players`], ['#aeb9c2', 'Nearest to an opponent']],
      pressure: [[`rgb(${RED})`, 'The side without the ball arrives within a second']],
      off: []
    }[X.layer];
    const ln = X.lanes ? [['#3fbf7a', 'Open lane'], ['#8a979d', 'Tight lane', 'dashed'], [`rgb(${RED})`, 'Cut out']] : [];
    $('key').innerHTML = [...rows, ...ln].map(([c, t, d]) => `<div><i style="border-color:${c};${d ? 'border-top-style:dashed' : ''}"></i>${t}</div>`).join('');
  }

  /* ---------- drawing ---------- */
  const loop = now => {
    motion.update(now);
    if (motion.team) frame(motion.frame(now), now);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  function frame(F, now) {
    const t0 = performance.now();
    const vel = track(F, now), O = F.O || [], vO = vel.O;
    if (motion.holder && !motion.inFlight) X.poss = motion.holder.opp ? 'O' : 'T';
    const g = control(F.T, vel.T, O, vO, NC, NR, X.g);
    const tc = performance.now() - t0;

    const Wc = cv.width, Hc = cv.height, s = Wc / (W + 2 * M);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, Wc, Hc);
    ctx.setTransform(s, 0, 0, s, M * s, M * s);
    const px = 1 / s;   /* one device pixel in metres */
    for (let k = -1; k < 11; k++) { ctx.fillStyle = k % 2 ? '#1f6b39' : '#236f3d'; ctx.fillRect(k * 10.5, -M, 10.5, H + 2 * M); }

    const t = tint();
    if (X.layer === 'reach' && O.length) {
      const d = img.data;
      for (let n = 0; n < g.p.length; n++) {
        const v = g.p[n], mine = v > 0.5, a = Math.pow(Math.min(1, Math.abs(v - 0.5) * 2), 0.8);
        d[n * 4] = mine ? t[0] : 236; d[n * 4 + 1] = mine ? t[1] : 240; d[n * 4 + 2] = mine ? t[2] : 244; d[n * 4 + 3] = Math.round(a * (mine ? 92 : 64));
      }
      octx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(off, 0, 0, W, H);
    }
    if (X.layer === 'pressure' && O.length) {
      const tD = X.poss === 'T' ? g.tO : g.tT, d = img.data;
      for (let n = 0; n < tD.length; n++) { const a = clamp((1.8 - tD[n]) / 1.2, 0, 1); d[n * 4] = 255; d[n * 4 + 1] = 90; d[n * 4 + 2] = 79; d[n * 4 + 3] = Math.round(a * a * 130); }
      octx.putImageData(img, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(off, 0, 0, W, H);
    }

    /* chalk pitch lines */
    ctx.strokeStyle = 'rgba(255,255,255,.82)'; ctx.lineWidth = Math.max(1.2 * px, 0.16); ctx.lineJoin = ctx.lineCap = 'round';
    PITCH_LINES.forEach(pts => { const q = dense(pts); ctx.beginPath(); q.forEach((p, k) => k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); });
    ctx.fillStyle = 'rgba(255,255,255,.82)'; [[11, 34], [94, 34], [52.5, 34]].forEach(([x, y]) => { ctx.beginPath(); ctx.arc(x, y, 0.35, 0, 7); ctx.fill(); });
    ctx.fillStyle = 'rgba(255,255,255,.18)'; ctx.fillRect(-2, 30.34, 2, 7.32); ctx.fillRect(105, 30.34, 2, 7.32);

    if (X.layer === 'reach' && O.length) {
      ctx.save(); ctx.strokeStyle = PEN; ctx.lineWidth = Math.max(2 * px, 0.32); ctx.shadowColor = PEN; ctx.shadowBlur = 6 * s / 10;
      ctx.stroke(new Path2D(contour(g.p, NC, NR))); ctx.restore();
    }
    let pocket = null;
    if (X.layer === 'voronoi' && O.length) {
      const all = [...F.T, ...O], cells = voronoi(all);
      cells.forEach((poly, i) => {
        if (poly.length < 3) return; const mine = i < F.T.length;
        ctx.beginPath(); poly.forEach((p, k) => k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.closePath();
        ctx.fillStyle = mine ? `rgba(${t},.34)` : 'rgba(236,240,244,.2)'; ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1 * px, 0.12); ctx.stroke();
        if (mine && i) { const A = area(poly); if (!pocket || A > pocket.A) pocket = { A, p: F.T[i] }; }
      });
      if (pocket) { ctx.font = `700 ${2.4}px Kalam,cursive`; ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; ctx.fillText(`${Math.round(pocket.A)} m²`, pocket.p.x, pocket.p.y - 2.6); }
    }

    /* run trails: the last second of every player going faster than a jog */
    const keepTrail = (arr, pts, v) => pts.forEach((p, i) => { const tr = arr[i] || (arr[i] = []); tr.push({ x: p.x, y: p.y, t: now, f: Math.hypot(v[i].x, v[i].y) }); while (tr.length && now - tr[0].t > 900) tr.shift(); });
    keepTrail(X.trailT, F.T, vel.T); keepTrail(X.trailO, O, vO);
    if (X.trails) [[X.trailT, 'rgba(143,240,180'], [X.trailO, 'rgba(236,240,244']].forEach(([arr, c]) => arr.forEach(tr => {
      if (!tr || tr.length < 3) return;
      for (let k = 1; k < tr.length; k++) {
        const f = tr[k].f; if (f < 3) continue; const age = (now - tr[k].t) / 900;
        ctx.strokeStyle = `${c},${(0.55 * (1 - age) * Math.min(1, (f - 3) / 3)).toFixed(3)})`; ctx.lineWidth = 0.9 * (1 - age * 0.6);
        ctx.beginPath(); ctx.moveTo(tr[k - 1].x, tr[k - 1].y); ctx.lineTo(tr[k].x, tr[k].y); ctx.stroke();
      }
    }));

    /* passing lanes from the man on the ball */
    let ln = [];
    const mates = X.poss === 'T' ? F.T : O, vM = X.poss === 'T' ? vel.T : vO, defs = X.poss === 'T' ? O : F.T, vD = X.poss === 'T' ? vO : vel.T;
    const hold = motion.holder && !motion.inFlight ? motion.holder : null;
    if (hold && defs.length) ln = lanes(F.B, mates, vM, hold.i, defs, vD);
    if (X.lanes && hold) {
      ctx.save(); ctx.lineCap = 'round';
      ln.forEach(l => {
        if (l.state === 'cut') {
          ctx.strokeStyle = `rgba(${RED},.6)`; ctx.lineWidth = 0.2; ctx.setLineDash([]);
          ctx.beginPath(); ctx.moveTo(l.a.x, l.a.y); ctx.lineTo(l.cut.x, l.cut.y); ctx.stroke();
          const h = 0.7; ctx.beginPath(); ctx.moveTo(l.cut.x - h, l.cut.y - h); ctx.lineTo(l.cut.x + h, l.cut.y + h); ctx.moveTo(l.cut.x + h, l.cut.y - h); ctx.lineTo(l.cut.x - h, l.cut.y + h); ctx.stroke();
          return;
        }
        ctx.strokeStyle = l.state === 'open' ? PEN : 'rgba(255,255,255,.7)'; ctx.lineWidth = l.state === 'open' ? 0.36 : 0.24;
        ctx.setLineDash(l.state === 'open' ? [] : [1, 0.8]); ctx.beginPath(); ctx.moveTo(l.a.x, l.a.y); ctx.lineTo(l.z.x, l.z.y); ctx.stroke();
      });
      ctx.restore();
    }

    /* players: whiteboard magnets */
    const disc = (p, fill, rim, txt, label) => {
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.arc(p.x + 0.22, p.y + 0.35, 1.5, 0, 7); ctx.fill();
      ctx.fillStyle = fill; ctx.beginPath(); ctx.arc(p.x, p.y, 1.45, 0, 7); ctx.fill();
      ctx.strokeStyle = rim; ctx.lineWidth = 0.22; ctx.stroke();
      if (label) { ctx.fillStyle = txt; ctx.font = `700 ${label.length > 2 ? 1.05 : 1.35}px Barlow,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, p.x, p.y + 0.08); }
    };
    O.forEach((p, i) => disc(p, i ? X.team.opp2 : '#5d6673', 'rgba(255,255,255,.65)', '#fff', ''));
    F.T.forEach((p, i) => disc(p, i ? X.team.kit : X.team.gk, lum(X.team.kit) > 0.8 ? '#2a3038' : 'rgba(255,255,255,.75)', i ? X.team.txt : '#fff', X.lab[i] || ''));

    /* pressure on the ball: defenders who can be on it within a second */
    let near = 0;
    if (hold && defs.length) {
      defs.forEach((d, i) => { if (i && reach(d, vD[i], F.B.x, F.B.y, 0.25) < 1.0) near++; });
      if (X.layer === 'pressure' || near) {
        ctx.save(); ctx.strokeStyle = `rgba(${RED},${near ? 0.9 : 0.4})`; ctx.lineWidth = 0.3; ctx.setLineDash([0.9, 0.6]);
        ctx.beginPath(); ctx.arc(mates[hold.i].x, mates[hold.i].y, 2.6 + near * 0.5, 0, 7); ctx.stroke(); ctx.restore();
      }
    }
    /* ball */
    const br = 0.75 * (1 + F.lift * 0.45);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.arc(F.B.x + 0.2, F.B.y + 0.3, 0.75, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1f2328'; ctx.lineWidth = 0.18; ctx.beginPath(); ctx.arc(F.B.x, F.B.y - F.lift * 1.3, br, 0, 7); ctx.fill(); ctx.stroke();

    /* numbers */
    const dir = X.side === 'def' ? -1 : 1, sm = summary(g, NC, NR, F.B.x, dir);
    if (!X.hist.length || now - X.hist[X.hist.length - 1].t > 80) { X.hist.push({ t: now, v: sm.share }); if (X.hist.length > 600) X.hist.shift(); }
    X.perf.push(performance.now() - t0); if (X.perf.length > 60) X.perf.shift();
    if (now - X.lastStat > 120) {
      X.lastStat = now; const pc = v => `${Math.round(v * 100)}<small>%</small>`;
      $('who').textContent = `Space owned by ${X.m.name.split(' ').pop()}'s side`;
      $('sAll').innerHTML = O.length ? pc(sm.share) : '–';
      $('sAhead').previousElementSibling.textContent = dir > 0 ? 'Ahead of the ball' : 'Behind the ball';
      $('sAhead').innerHTML = O.length ? pc(sm.ahead) : '–';
      $('sThird').previousElementSibling.textContent = dir > 0 ? 'Final third' : 'Own third';
      $('sThird').innerHTML = O.length ? pc(sm.third) : '–';
      const open = ln.filter(l => l.state === 'open').length;
      $('sLanes').innerHTML = hold ? `${open}<small>of ${ln.length}</small>` : '<small>ball moving</small>';
      $('sPress').innerHTML = hold ? `${near}<small>${near === 1 ? 'man' : 'men'} in 1 s</small>` : '–';
      const avg = X.perf.reduce((a, b) => a + b, 0) / X.perf.length;
      $('perf').textContent = `Map ${tc.toFixed(1)} ms · frame ${avg.toFixed(1)} ms · ${NC}×${NR} cells`;
      spark();
    }
  }
  function spark() {
    const c = $('spark'), r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!r.width) return;
    c.width = Math.round(r.width * d); c.height = Math.round(r.height * d); const x = c.getContext('2d'), w = c.width, h = c.height;
    x.clearRect(0, 0, w, h); x.strokeStyle = getComputedStyle(document.body).getPropertyValue('--line') || '#ccc'; x.lineWidth = d; x.setLineDash([3 * d, 3 * d]);
    x.beginPath(); x.moveTo(0, h / 2); x.lineTo(w, h / 2); x.stroke(); x.setLineDash([]);
    const hs = X.hist; if (hs.length < 2) return; const t0 = hs[0].t, t1 = Math.max(hs[hs.length - 1].t, t0 + 1);
    const yOf = v => h - 4 * d - clamp((v - 0.2) / 0.6, 0, 1) * (h - 8 * d);
    x.strokeStyle = `rgb(${tint()})`; x.lineWidth = 2 * d; x.beginPath();
    hs.forEach((p, k) => { const xx = (p.t - t0) / (t1 - t0) * w; k ? x.lineTo(xx, yOf(p.v)) : x.moveTo(xx, yOf(p.v)); }); x.stroke();
  }

  const start = new URLSearchParams(location.search);
  sel.value = MG.some(m => m.id === start.get('m')) ? start.get('m') : 'klopp';
  pick(sel.value, 0);
  key();
}
