import { rnd } from './util.js';
import { PITCH_LINES, dense, curvePts } from './engine.js';

/* ======================= SHARE CARDS ======================= */
/* A finished tactic, or one match result, drawn as a picture of the coach's chalkboard (the same board the builder's
   controls sit on): metal frame, chalk tray, everything in chalk. All on a canvas in the browser, saved as a PNG;
   nothing goes to a server. 1080 × 1350 is the portrait size the big apps show without cropping. */

const W = 1080, H = 1350, FR = 26, TRAY = 58;
const CHALK = '#eef4ef', MINT = '#8ff0b4', DIM = '#9bb0a2', BAD = '#f07a62', BOARD = '#13241b';
const DISPLAY = '"Big Shoulders","Arial Narrow",Impact,sans-serif', BODY = 'Barlow,system-ui,sans-serif', HAND = 'Kalam,cursive', MONO = '"JetBrains Mono",ui-monospace,monospace';
const HOST = 'pitch-theory.spectre-dev-9.workers.dev';

const fontsReady = () => document.fonts ? Promise.all([`800 90px ${DISPLAY}`, `500 30px ${BODY}`, `700 30px ${BODY}`, `700 60px ${HAND}`, `400 30px ${HAND}`, `600 20px ${MONO}`].map(f => document.fonts.load(f).catch(() => {}))) : Promise.resolve();

/* chalk dust: a fixed speckle that is rubbed out of everything drawn in chalk, so strokes and letters look dragged across a board */
let GRAIN = null;
function grain() {
  if (GRAIN) return GRAIN;
  GRAIN = document.createElement('canvas'); GRAIN.width = W; GRAIN.height = H;
  const g = GRAIN.getContext('2d'), im = g.createImageData(W, H), d = im.data;
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < d.length; i += 4) { const v = r(); d[i + 3] = v > 0.86 ? 150 + v * 100 : v > 0.62 ? 55 : 0; }
  g.putImageData(im, 0, 0);
  return GRAIN;
}

function frame(c) {
  /* aluminium frame */
  const m = c.createLinearGradient(0, 0, W, H); m.addColorStop(0, '#b5c0b9'); m.addColorStop(0.45, '#8e9d94'); m.addColorStop(1, '#6f7d75');
  c.fillStyle = m; c.fillRect(0, 0, W, H);
  c.fillStyle = '#4f5d55'; c.fillRect(FR - 3, FR - 3, W - 2 * FR + 6, H - 2 * FR + 6);
  /* the board: dark green slate with rubbed-out smudges where old drawings were wiped */
  c.fillStyle = BOARD; c.fillRect(FR, FR, W - 2 * FR, H - 2 * FR);
  [[0.28, 0.12, 0.5, 0.07], [0.76, 0.4, 0.42, 0.06], [0.3, 0.7, 0.5, 0.08], [0.7, 0.88, 0.4, 0.05]].forEach(([x, y, rx, ry]) => {
    const gx = W * x, gy = H * y, R = W * rx, g = c.createRadialGradient(gx, gy, 0, gx, gy, R);
    g.addColorStop(0, 'rgba(255,255,255,.05)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.save(); c.translate(gx, gy); c.scale(1, ry / rx); c.translate(-gx, -gy); c.fillStyle = g; c.fillRect(gx - R, gy - R, 2 * R, 2 * R); c.restore();
  });
  const v = c.createRadialGradient(W / 2, H / 2, W * 0.3, W / 2, H / 2, W * 0.85); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.35)');
  c.fillStyle = v; c.fillRect(FR, FR, W - 2 * FR, H - 2 * FR);
  c.save(); c.globalAlpha = 0.06; c.drawImage(grain(), 0, 0); c.restore();
  /* chalk tray along the bottom, with a stick of white and one of mint */
  const ty = H - FR - TRAY, t = c.createLinearGradient(0, ty, 0, ty + TRAY); t.addColorStop(0, '#5a6961'); t.addColorStop(0.18, '#9aa8a0'); t.addColorStop(1, '#6f7d75');
  c.fillStyle = t; c.fillRect(FR - 3, ty, W - 2 * FR + 6, TRAY + 3);
  const stick = (x, col, rot, len) => { c.save(); c.translate(x, ty + 30); c.rotate(rot); c.fillStyle = col; c.beginPath(); c.roundRect(-len / 2, -8, len, 16, 8); c.fill(); c.fillStyle = 'rgba(255,255,255,.45)'; c.fillRect(-len / 2 + 6, -7, len - 12, 4); c.restore(); };
  stick(W - 250, CHALK, -0.05, 110); stick(W - 128, MINT, 0.02, 74);
  c.fillStyle = '#26332c'; c.font = `600 19px ${MONO}`; c.textBaseline = 'middle'; c.fillText(HOST + '/build-your-tactics', FR + 26, ty + 31);
}

/* a chalk layer: draw into it, then grain() is rubbed out of it and it is laid on the board */
function layer() { const cv = document.createElement('canvas'); cv.width = W; cv.height = H; return cv; }
function lay(c, L, rub = 1) { const g = L.getContext('2d'); g.save(); g.globalCompositeOperation = 'destination-out'; g.globalAlpha = rub; g.drawImage(grain(), 0, 0); g.restore(); c.drawImage(L, 0, 0); }

/* a hand-drawn line: two passes, each wobbling a little, the second thinner and offset */
function stroke(c, pts, { w = 3, col = CHALK, a = 0.9, seed = 1, wob = 1.4, dash = null } = {}) {
  [[1, a, 0], [0.45, a * 0.6, 0.9]].forEach(([k, al, off], pass) => {
    c.save(); c.globalAlpha = al; c.strokeStyle = col; c.lineWidth = w * k; c.lineCap = 'round'; c.lineJoin = 'round'; if (dash) c.setLineDash(dash);
    c.beginPath();
    pts.forEach((p, i) => { const jx = (rnd(i + seed * 31, pass + 1) - 0.5) * wob, jy = (rnd(i + seed * 17, pass + 7) - 0.5) * wob; (i ? c.lineTo : c.moveTo).call(c, p.x + jx + off, p.y + jy + off * 0.7); });
    c.stroke(); c.restore();
  });
}
function text(c, s, x, y, font, col = CHALK, { align = 'left', base = 'alphabetic', ls = 0, a = 1 } = {}) {
  c.save(); c.font = font; c.fillStyle = col; c.globalAlpha = a; c.textAlign = align; c.textBaseline = base; if ('letterSpacing' in c) c.letterSpacing = ls + 'px';
  c.fillText(s, x, y); c.restore();
}
/* shrink a line of text until it fits */
function fit(c, s, font, size, max) { let n = size; c.font = font.replace('$', n); while (n > 14 && c.measureText(s).width > max) { n -= 2; c.font = font.replace('$', n); } return font.replace('$', n); }

/* a pitch on the board. map turns pitch metres (x 0–105 towards their goal, y 0–68) into card pixels */
function pitchMap(x0, y0, w, h, upright) {
  return upright ? p => ({ x: x0 + p.y / 68 * w, y: y0 + h - p.x / 105 * h }) : p => ({ x: x0 + p.x / 105 * w, y: y0 + p.y / 68 * h });
}
function pitch(c, map, s = 1) {
  PITCH_LINES.forEach((pts, i) => stroke(c, dense(pts).map(map), { w: 2.6 * s, a: 0.55, seed: i + 3, wob: 1.6 * s }));
  [[11, 34], [94, 34], [52.5, 34]].forEach(([x, y]) => { const p = map({ x, y }); c.fillStyle = CHALK; c.globalAlpha = 0.6; c.beginPath(); c.arc(p.x, p.y, 3.4 * s, 0, 7); c.fill(); c.globalAlpha = 1; });
}
/* a player: a filled chalk disc with his position on it (never a name), or a hollow ring for the other side */
function disc(c, p, r, lab, { fill = MINT, ink = '#0b1a12', hollow = false, seed = 0 } = {}) {
  if (hollow) { stroke(c, Array.from({ length: 19 }, (_, k) => ({ x: p.x + Math.cos(k / 18 * 6.4) * r, y: p.y + Math.sin(k / 18 * 6.4) * r })), { w: r * 0.24, a: 0.8, seed, wob: r * 0.12 }); return; }
  c.save(); c.fillStyle = fill; c.globalAlpha = 0.95; c.beginPath(); c.arc(p.x, p.y, r, 0, 7); c.fill(); c.restore();
  if (lab) { c.save(); c.globalCompositeOperation = 'destination-out'; text(c, lab, p.x, p.y + r * 0.05, `800 ${Math.round(r * (lab.length > 2 ? 0.72 : 0.9))}px ${BODY}`, '#000', { align: 'center', base: 'middle' }); c.restore(); }
}
function arrow(c, pts, opt) {
  stroke(c, pts, opt);
  const e = pts[pts.length - 1], q = pts[Math.max(0, pts.length - 3)], ang = Math.atan2(e.y - q.y, e.x - q.x), h = 16;
  stroke(c, [{ x: e.x - h * Math.cos(ang - 0.45), y: e.y - h * Math.sin(ang - 0.45) }, e, { x: e.x - h * Math.cos(ang + 0.45), y: e.y - h * Math.sin(ang + 0.45) }], { ...opt, dash: null });
}
function head(c, eyebrow, title, sub) {
  text(c, eyebrow, FR + 46, FR + 66, `600 20px ${MONO}`, DIM, { ls: 3 });
  text(c, title, FR + 44, FR + 150, fit(c, title, `700 $px ${HAND}`, 82, W - 2 * FR - 90), CHALK);
  if (sub) text(c, sub, FR + 46, FR + 198, fit(c, sub, `500 $px ${BODY}`, 31, W - 2 * FR - 92), DIM);
}

/* ---------- the tactic card ---------- */
/* o: { form, labels, withBall: { team, shape }, without: { team, shape }, mix: [{ pc, name }], rec: { w, d, l }, n } */
export async function tacticCard(o) {
  await fontsReady();
  const cv = layer(), c = cv.getContext('2d'); frame(c);
  const L = layer(), g = L.getContext('2d');
  head(g, 'PITCH THEORY · MY TACTICS', `My ${o.form}`, o.mix.length ? `Coached like ${o.mix.map(x => x.name).join(', ').replace(/, ([^,]*)$/, ' and $1')}` : '');
  /* two pitches side by side, attacking up the card: in possession and out of it */
  const pw = 432, ph = pw * 105 / 68, top = FR + 282;
  [[o.withBall, 'With the ball', FR + 52, false], [o.without, 'Without it', W - FR - 52 - pw, true]].forEach(([sh, t, x0, hollow], k) => {
    text(g, t, x0, top - 22, `700 34px ${HAND}`, hollow ? CHALK : MINT);
    if (sh.shape) text(g, sh.shape, x0 + pw, top - 22, `800 40px ${DISPLAY}`, hollow ? CHALK : MINT, { align: 'right', ls: 1 });
    const map = pitchMap(x0, top, pw, ph, true); pitch(g, map, 0.9);
    sh.team.forEach((p, i) => disc(g, map(p), 21, o.labels[i] || '', { fill: hollow ? CHALK : MINT, seed: i + k * 20 }));
  });
  /* coaching DNA as a chalk bar */
  const dy = top + ph + 58, bx = FR + 52, bw = W - 2 * FR - 104;
  text(g, 'COACHING DNA', bx, dy, `600 19px ${MONO}`, DIM, { ls: 3 });
  let x = bx; o.mix.forEach((m, i) => {
    const w = bw * m.pc / 100, y = dy + 18;
    if (i === 0) { g.save(); g.fillStyle = MINT; g.globalAlpha = 0.92; g.fillRect(x, y, w - 6, 50); g.restore(); }
    else stroke(g, [{ x, y }, { x: x + w - 6, y }, { x: x + w - 6, y: y + 50 }, { x, y: y + 50 }, { x, y }], { w: 3, a: 0.75, seed: 40 + i, wob: 1.6 });
    const lab = `${m.pc}% ${m.name}`, f = fit(g, lab, `700 $px ${BODY}`, 25, w - 26);
    if (w > 70) { if (i === 0) { g.save(); g.globalCompositeOperation = 'destination-out'; text(g, lab, x + 14, y + 26, f, '#000', { base: 'middle' }); g.restore(); } else text(g, lab, x + 14, y + 26, f, CHALK, { base: 'middle' }); }
    x += w;
  });
  /* the record against every manager */
  const ry = dy + 192;
  [['w', 'won', MINT], ['d', 'drawn', CHALK], ['l', 'lost', CHALK]].forEach(([k, t, col], i) => {
    const cx = bx + i * 190;
    text(g, String(o.rec[k]), cx, ry, `800 112px ${DISPLAY}`, col);
    text(g, t, cx + (o.rec[k] > 9 ? 112 : 62), ry - 8, `700 34px ${HAND}`, DIM);
  });
  text(g, `against the ${o.n}`, bx + bw, ry - 52, `700 30px ${HAND}`, DIM, { align: 'right' });
  text(g, 'managers on the site', bx + bw, ry - 8, `700 30px ${HAND}`, DIM, { align: 'right' });
  lay(c, L, 0.55);
  return cv;
}

/* ---------- the result card ---------- */
/* o: { opp, r: 'w'|'d'|'l', you, them, parts: [{ t, you, them }], move, list (the move's states, your team in .team), labels } */
export async function resultCard(o) {
  await fontsReady();
  const cv = layer(), c = cv.getContext('2d'); frame(c);
  const L = layer(), g = L.getContext('2d');
  head(g, 'PITCH THEORY · PLAY THE MANAGERS', `My tactics v ${o.opp}`, '');
  const vcol = o.r === 'w' ? MINT : o.r === 'l' ? BAD : CHALK, word = o.r === 'w' ? 'I won' : o.r === 'l' ? `${o.opp} won` : 'A draw';
  text(g, word.toUpperCase(), FR + 44, FR + 272, fit(g, word.toUpperCase(), `800 $px ${DISPLAY}`, 104, W - 2 * FR - 90), vcol, { ls: 1 });
  text(g, `${o.you.toFixed(2)} – ${o.them.toFixed(2)} in expected goals`, FR + 48, FR + 318, `600 29px ${BODY}`, DIM);
  /* the move on a flat pitch: where everyone ended up, the ball's path through the move in mint, the last runs in chalk */
  const pw = 900, ph = pw * 68 / 105, top = FR + 400, x0 = (W - pw) / 2, map = pitchMap(x0, top, pw, ph, false);
  text(g, o.move, x0, top - 20, `700 34px ${HAND}`, MINT);
  pitch(g, map, 1);
  const list = o.list || [], last = list[list.length - 1];
  if (last) {
    (last.arrows || []).filter(a => a.kind !== 'pass' && Math.hypot(a.z.x - a.a.x, a.z.y - a.a.y) > 4).forEach((a, i) => arrow(g, curvePts(a.a, a.c, a.z, 14).map(map), { w: 3, a: 0.7, seed: 60 + i, col: CHALK, dash: [2, 9] }));
    const path = list.map(s => s.ball).filter(Boolean).map(map);
    if (path.length > 1) arrow(g, path, { w: 4.5, a: 0.95, seed: 9, col: MINT, wob: 2 });
    (last.opp || []).forEach((p, i) => disc(g, map(p), 15, '', { hollow: true, seed: 80 + i }));
    (last.team || []).forEach((p, i) => disc(g, map(p), 17, o.labels[i] || '', { seed: i }));
    if (last.ball) { const b = map(last.ball); g.save(); g.fillStyle = CHALK; g.beginPath(); g.arc(b.x, b.y, 8, 0, 7); g.fill(); g.restore(); }
  }
  /* the three parts of the match, mine against theirs */
  let y = top + ph + 84; const bx = x0, bw = pw, mid = bx + 390, half = (bx + bw - mid) / 2 - 14, bmax = half - 78;
  const mx = Math.max(0.4, ...o.parts.flatMap(p => [p.you, p.them]));
  text(g, 'ME', mid + half, y - 36, `600 19px ${MONO}`, MINT, { align: 'right', ls: 3 });
  text(g, 'THEM', mid + half + 28, y - 36, `600 19px ${MONO}`, DIM, { ls: 3 });
  o.parts.forEach((p, i) => {
    text(g, p.t, bx, y + 8, `600 29px ${BODY}`, CHALK, { base: 'middle' });
    const a = bmax * p.you / mx, b = bmax * p.them / mx;
    g.save(); g.globalAlpha = 0.92; g.fillStyle = MINT; g.fillRect(mid + half - a, y - 8, a, 30); g.restore();
    stroke(g, [{ x: mid + half + 28, y: y - 8 }, { x: mid + half + 28 + b, y: y - 8 }, { x: mid + half + 28 + b, y: y + 22 }, { x: mid + half + 28, y: y + 22 }, { x: mid + half + 28, y: y - 8 }], { w: 3, a: 0.75, seed: 90 + i });
    text(g, p.you.toFixed(2), mid + half - a - 12, y + 8, `600 22px ${MONO}`, MINT, { align: 'right', base: 'middle' });
    text(g, p.them.toFixed(2), mid + half + 40 + b, y + 8, `600 22px ${MONO}`, DIM, { base: 'middle' });
    y += 54;
  });
  lay(c, L, 0.55);
  return cv;
}

/* ---------- save or share ---------- */
/* On a phone the share sheet takes the image straight to a chat or a story; elsewhere it downloads. */
export const sharesFiles = () => { try { return !!(navigator.canShare && matchMedia('(pointer: coarse)').matches && navigator.canShare({ files: [new File([''], 'a.png', { type: 'image/png' })] })); } catch (_) { return false; } };
export async function saveCard(cv, name, shareText) {
  const blob = await new Promise(r => cv.toBlob(r, 'image/png'));
  if (!blob) return 'failed';
  const file = new File([blob], name, { type: 'image/png' });
  if (sharesFiles()) {
    try { await navigator.share({ files: [file], text: shareText }); return 'shared'; }
    catch (e) { if (e && e.name === 'AbortError') return 'cancelled'; }
  }
  const a = document.createElement('a'), u = URL.createObjectURL(blob);
  a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000);
  return 'saved';
}
