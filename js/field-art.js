/* The artwork behind a lesson: football places seen from above, drawn from thousands of small marks, with clear space in the middle where the pitch, and the
   lesson, goes. Every lesson has its own version. Quiet on purpose: lines in --mark, the home colour in --glow. */
const rand = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const TAU = Math.PI * 2;

/* The edge of the pitch as a rounded rectangle, half sizes a and b. Walk t along it, d further out: gives the place and which way is out. */
function edge(a, b, R) {
  const sx = a - R, sy = b - R;
  return {
    length: d => 4 * (sx + sy) + TAU * (R + d),
    at(t, d) {
      const q = R + d;
      for (let s = 0; s < 4; s++) {
        const e = s % 2 ? sy : sx, E = s % 2 ? sx : sy, turn = s * Math.PI / 2; let x, y, an = turn;
        if (t < 2 * e) { x = t - e; y = -(E + q); } else { t -= 2 * e; if (t >= q * Math.PI / 2 && s < 3) { t -= q * Math.PI / 2; continue; } const g = Math.min(t / q, Math.PI / 2); x = e + Math.sin(g) * q; y = -(E + Math.cos(g) * q); an += g; }
        return [x * Math.cos(turn) - y * Math.sin(turn), x * Math.sin(turn) + y * Math.cos(turn), an];
      }
    }
  };
}
const room = ({ w, h }) => { const u = Math.max(w / 1500, h / 900, .8); return { u, cx: w / 2, cy: h / 2, a: Math.max(Math.min(w * .29, h * .62), 80 * u), b: h * .27 }; };

/* seats in rows, with stairs between the blocks and a walkway between the tiers; paint says how each seat looks */
function bowl(o, z, paint) {
  const { c, w, h } = o, { u: v, cx, cy, a, b } = room(o), u = v * z, row = 12 * u, seat = 9.5 * u, E = edge(a, b, 60 * v), far = Math.hypot(cx, cy);
  for (let n = 0, d = 0; d < far; n++) {
    d += row; if (n % 15 === 14) { d += row * 1.7; continue; }
    const len = E.length(d), N = Math.floor(len / seat);
    for (let i = 0; i < N; i++) {
      const [x, y, an] = E.at(i / N * len, d), px = cx + x, py = cy + y; if (px < -9 * z || py < -9 * z || px > w + 9 * z || py > h + 9 * z) continue;
      const th = Math.atan2(y / (b + d), x / (a + d)); if ((th + Math.PI) / TAU * 44 % 1 < 13 * v / (Math.hypot(x, y) * .1428)) continue;
      const [ink, alpha] = paint({ x, y, th, d, n, v }); if (!alpha) continue;
      c.globalAlpha = alpha; c.fillStyle = ink; c.save(); c.translate(px, py); c.rotate(an); c.fillRect(-seat * .34, -row * .2, seat * .68, row * .4); c.restore();
    }
  }
}

const ART = {
  /* the ground from above, seat by seat; one end is the home end */
  stands(o) {
    const { r, mark, glow } = o, mood = [0, 0, 0].map(() => [r() * 7, 2 + Math.floor(r() * 4)]), home = r() * TAU;
    bowl(o, 1, ({ th, d, v }) => { if (Math.cos(th - home) > .62 && r() < .8) return [glow, .75]; let m = 0; for (const [p, f] of mood) m += Math.sin(th * f + p + d / (90 * v)); return [mark, Math.max(.3, Math.min(1, .62 + m * .16 + (r() - .5) * .5))]; });
  },

  /* every seat holds up a card, and together they make a pattern: chevrons, stripes, hoops or a sash */
  mosaic(o) {
    const { r, mark, glow, seed } = o, kind = (seed - 1) % 4, tilt = .5 + r() * .5;
    bowl(o, 1.35, ({ x, y, th, d, v }) => {
      const f = (th + Math.PI) / TAU, p = kind === 0 ? d / (76 * v) + Math.abs((f * 22 % 1) - .5) * 2.4 : kind === 1 ? f * 26 : kind === 2 ? d / (64 * v) : (x * Math.cos(tilt) + y * Math.sin(tilt)) / (105 * v), on = ((p % 2) + 2) % 2 < 1;
      return on ? [glow, .85 + r() * .15] : [mark, .16 + r() * .2];
    });
  },

  /* a park on a Sunday morning: pitch after pitch, a game on each, friends on the touchline and trees between */
  park(o) {
    const { c, w, h, r, mark, glow } = o, { u, cx, cy, a, b } = room(o), far = Math.hypot(cx, cy) + 120 * u, dot = (x, y, q) => { c.beginPath(); c.arc(x, y, q, 0, TAU); c.fill(); };
    c.translate(cx, cy); c.rotate(-.13 + (o.seed % 3 - 1) * .05); const W = 160 * u, H = 102 * u, gx = 30 * u, gy = 38 * u, X0 = a + 8 * u, Y0 = b - 26 * u;
    const clear = (x, y, m) => Math.abs(x) > X0 + m || Math.abs(y) > Y0 + m, tree = (x, y, q) => { c.fillStyle = glow; c.globalAlpha = .35 + r() * .35; dot(x, y, q); c.globalAlpha = .5; dot(x - q * .25, y - q * .25, q * .55); c.globalAlpha = 1; };
    const n = Math.ceil(far / (H + gy)), m = Math.ceil(far / (W + gx)) + 1;
    for (let j = -n; j <= n; j++) for (let i = -m; i <= m; i++) {
      const x = i * (W + gx) + (j & 1 ? W * .5 : 0), y = j * (H + gy), wood = r() < .1; if (Math.hypot(x, y) > far) continue;
      if (Math.abs(x) < X0 + W / 2 && Math.abs(y) < Y0 + H / 2) continue;
      if (wood) { for (let t = 0; t < 34; t++) tree(x + (r() + r() - 1) * W * .55, y + (r() + r() - 1) * H * .55, (5 + r() * 9) * u); continue; }
      c.strokeStyle = mark; c.lineWidth = 1.35; const X = W / 2, Y = H / 2;
      /* the mower's stripes, then the lines */
      c.fillStyle = glow; c.globalAlpha = .2; for (let q = 0; q < 10; q += 2) c.fillRect(x - X + q * W / 10, y - Y, W / 10, H); c.globalAlpha = 1;
      c.strokeRect(x - X, y - Y, W, H); c.beginPath(); c.moveTo(x, y - Y); c.lineTo(x, y + Y); c.moveTo(x + 14 * u, y); c.arc(x, y, 14 * u, 0, TAU); for (const s of [-1, 1]) { c.rect(x + s * X, y - 30 * u, -s * 25 * u, 60 * u); c.rect(x + s * X, y - 14 * u, -s * 9 * u, 28 * u); c.rect(x + s * X, y - 6.5 * u, s * 5 * u, 13 * u); } c.stroke();
      if (r() < .14) continue;
      /* two teams drifting towards the ball, and the friends who came to watch */
      const bx = (r() - .5) * 1.3 * X, by = (r() - .5) * 1.3 * Y;
      for (let t = 0; t < 22; t++) { const g = t % 11 === 0, sd = t < 11 ? -1 : 1, k = .25 + r() * .3, px = g ? sd * X * .95 : (r() * 2 - 1) * X * .8 * (1 - k) + bx * k, py = g ? (r() - .5) * 9 * u : (r() * 2 - 1) * Y * .85 * (1 - k) + by * k; c.lineWidth = 1.5; if (t < 11) { c.fillStyle = glow; dot(x + px, y + py, 2.6 * u); dot(x + px, y + py, 2.6 * u); } else { c.beginPath(); c.arc(x + px, y + py, 2.2 * u, 0, TAU); c.stroke(); } }
      c.fillStyle = mark; dot(x + bx, y + by, 1.6 * u); for (let t = 4 + r() * 16; t > 0; t--) dot(x + (r() + r() - 1) * X * .8, y + (Y + (6 + r() * 7) * u) * (r() < .8 ? 1 : -1), 1.9 * u);
    }
    /* trees along the paths */
    for (let j = -n; j <= n; j++) { const y = (j + .5) * (H + gy); for (let x = -far; x < far; x += (15 + r() * 30) * u) { const Y = y + (r() - .5) * 9 * u; if (r() < .62 && clear(x, Y, 4 * u)) tree(x, Y, (4 + r() * 5.5) * u); } }
  },

  /* the architect's drawing: blocks, stairs, roof and the ramps at the corners */
  plan(o) {
    const { c, r, mark, glow } = o, { u, cx, cy, a, b } = room(o), E = edge(a, b, 60 * u), L = E.length(0), away = r(); c.translate(cx, cy); c.strokeStyle = mark; c.fillStyle = glow;
    /* the same share of the way round every ring, so lines cross the rings squarely */
    const P = (f, d) => { const [x, y, an] = E.at(((f % 1) + 1) % 1 * L, 0); return [x + Math.sin(an) * d * u, y - Math.cos(an) * d * u]; };
    const ring = (d, k = 1, dash) => { c.lineWidth = k; c.setLineDash(dash || []); c.beginPath(); for (let i = 0; i <= 480; i++) c[i ? 'lineTo' : 'moveTo'](...P(i / 480, d)); c.stroke(); c.setLineDash([]); };
    const line = (f, d, g, e, k = 1) => { c.lineWidth = k; c.beginPath(); c.moveTo(...P(f, d)); c.lineTo(...P(g, e)); c.stroke(); };
    const N = Math.round(L / (58 * u) / 4) * 4;
    for (let i = 0; i < N; i++) {
      const f = i / N, g = (i + 1) / N;
      for (const [d, e] of [[18, 104], [124, 236]]) { const near = Math.abs(((f - away + 1.5) % 1) - .5) < .11, m = .05 / N * 3; if (near || r() < .05) { c.beginPath(); for (let q = 0; q <= 8; q++) c[q ? 'lineTo' : 'moveTo'](...P(f + m + (g - f - 2 * m) * q / 8, d)); for (let q = 8; q >= 0; q--) c.lineTo(...P(f + m + (g - f - 2 * m) * q / 8, e)); c.fill(); } line(f + m, d, f + m, e); line(g - m, d, g - m, e); c.globalAlpha = .5; for (let q = d + 9; q < e; q += 9) { c.lineWidth = .8; c.beginPath(); for (let z = 0; z <= 6; z++) c[z ? 'lineTo' : 'moveTo'](...P(f + m + (g - f - 2 * m) * z / 6, q)); c.stroke(); } c.globalAlpha = 1; }
      /* the roof frame */
      const mid = (f + g) / 2; line(f, 262, mid, 322); line(mid, 322, g, 262); line(f, 262, f, 322); c.beginPath(); c.arc(...P(f, 344), 4 * u, 0, TAU); c.stroke(); line(f, 356, f, 520, .8); if (i % 4 === 0) line(f, 6, f, 340, 1.75);
    }
    ring(0, 1.5); ring(6); ring(18); ring(104); ring(124); ring(236, 1.5); ring(262); ring(322, 1.5); ring(344, .8, [10 * u, 6 * u]); ring(356, 1); ring(520, .8);
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const f = c, x = sx * (a + 300 * u), y = sy * (b + 300 * u); f.lineWidth = 1; for (let q = 1; q < 9; q++) { f.beginPath(); f.arc(x, y, q * 9 * u + 18 * u, 0, TAU); f.stroke(); } }
  },

  /* an old ground among its terraced streets, with people on their way to the match */
  streets(o) {
    const { c, w, h, r, mark, glow } = o, { u, cx, cy, a, b } = room(o), far = Math.hypot(cx, cy) + 80 * u; c.translate(cx, cy); c.rotate(-.11 + (o.seed % 3 - 1) * .035); c.strokeStyle = c.fillStyle = mark;
    const A = a + 26 * u, B = b + 26 * u, D = 88 * u, box = (x, y, W, H, k = 1) => { c.lineWidth = k; c.strokeRect(x, y, W, H); };
    /* four stands, each under its own ribbed roof */
    const home = Math.floor(r() * 4), roof = (x, y, W, H, i) => { c.fillStyle = i === home ? glow : mark; c.globalAlpha = i === home ? .6 : .22; c.fillRect(x, y, W, H); c.globalAlpha = 1; box(x, y, W, H, 1.75); const wide = W > H; c.lineWidth = .9; c.beginPath(); for (let q = 11 * u; q < (wide ? W : H); q += 11 * u) wide ? (c.moveTo(x + q, y), c.lineTo(x + q, y + H)) : (c.moveTo(x, y + q), c.lineTo(x + W, y + q)); c.stroke(); c.lineWidth = 1.75; c.beginPath(); wide ? (c.moveTo(x, y + H / 2), c.lineTo(x + W, y + H / 2)) : (c.moveTo(x + W / 2, y), c.lineTo(x + W / 2, y + H)); c.stroke(); };
    roof(-A, -B - D, 2 * A, D, 0); roof(A + 12 * u, -B, D, 2 * B, 1); roof(-A, B, 2 * A, D, 2); roof(-A - 12 * u - D, -B, D, 2 * B, 3);
    /* floodlights in the corners */
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const x = sx * (A + 56 * u), y = sy * (B + 44 * u), q = 15 * u; box(x - q, y - q, 2 * q, 2 * q, 1.5); c.beginPath(); c.moveTo(x - q, y - q); c.lineTo(x + q, y + q); c.moveTo(x + q, y - q); c.lineTo(x - q, y + q); c.stroke(); }
    /* terraces back to back, yards between, streets all round */
    const X0 = A + D + 46 * u, Y0 = B + D + 34 * u, HW = 15 * u, HD = 23 * u, yard = 15 * u, street = 30 * u, BH = 2 * HD + yard, long = 13;
    const row0 = -Math.ceil(far / (BH + street)), BW = long * HW + 34 * u;
    for (let j = row0; j <= -row0; j++) for (let i = -Math.ceil(far / BW) - 1; i <= Math.ceil(far / BW); i++) {
      const y = j * (BH + street) - BH / 2, x = i * BW + (j & 1 ? BW * .35 : 0), park = r() < .07;
      if (park && (Math.abs(x + BW / 2) > X0 + BW / 2 || Math.abs(y + BH / 2) > Y0 + BH / 2)) { c.fillStyle = glow; for (let t = 0; t < 26; t++) { c.globalAlpha = .35 + r() * .4; c.beginPath(); c.arc(x + r() * long * HW, y + r() * BH, (4 + r() * 6) * u, 0, TAU); c.fill(); } c.globalAlpha = 1; continue; }
      for (let s = 0; s < 2; s++) for (let n = 0; n < long; n++) {
        const px = x + n * HW, py = y + s * (HD + yard), m = 8 * u; if (px + HW > -X0 && px < X0 && py + HD > -Y0 && py < Y0) continue; if (Math.hypot(px, py) > far) continue;
        c.fillStyle = mark; c.globalAlpha = .12 + r() * .4; c.fillRect(px, py, HW, HD); c.globalAlpha = .9; box(px, py, HW, HD, .9); c.beginPath(); c.moveTo(px, py + HD / 2); c.lineTo(px + HW, py + HD / 2); c.stroke(); c.globalAlpha = 1; c.fillRect(px + HW - 2 * u, py + HD / 2 - 2.5 * u, 3.4 * u, 5 * u);
        if (r() < .75) { c.globalAlpha = .5; c.beginPath(); c.moveTo(px, py + (s ? 0 : HD)); c.lineTo(px, py + (s ? -yard / 2 : HD + yard / 2)); c.stroke(); c.globalAlpha = 1; }
      }
    }
    /* the walk to the ground, busier the closer you get */
    c.fillStyle = glow; for (let n = 0; n < 1500; n++) { const j = Math.round((r() * 2 - 1) * -row0), y = j * (BH + street) + BH / 2 + street / 2 + (r() - .5) * 17 * u, x = (r() * 2 - 1) * far, dx = Math.max(0, Math.abs(x) - X0), dy = Math.max(0, Math.abs(y) - Y0); if (!dx && !dy) continue; if (r() > Math.exp(-Math.hypot(dx, dy) / (170 * u))) continue; c.beginPath(); c.arc(x, y, 2.2 * u, 0, TAU); c.fill(); }
    for (let n = 0; n < 420; n++) { const e = r() < .5, s = r() < .5 ? -1 : 1, x = e ? s * (X0 - (6 + r() * 24) * u) : (r() * 2 - 1) * X0, y = e ? (r() * 2 - 1) * Y0 : s * (Y0 - (4 + r() * 20) * u); c.beginPath(); c.arc(x, y, 2.2 * u, 0, TAU); c.fill(); }
  }
};

export function fieldArt(cv, seed) {
  let style = 'stands';
  const draw = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2), c = cv.getContext('2d'), css = getComputedStyle(cv);
    cv.width = w * d; cv.height = h * d; c.scale(d, d); c.lineJoin = 'round'; c.save();
    ART[style]({ c, w, h, seed, r: rand(seed * 7919 + 11), mark: css.getPropertyValue('--mark'), glow: css.getPropertyValue('--glow') }); c.restore();
    /* fade it softly under the contents list, so the words stay easy to read */
    const q = cv.parentNode.querySelector('.lx-side').getBoundingClientRect();
    if (q.width) { c.globalAlpha = .85; c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.shadowColor = '#000'; c.shadowBlur = 80 * d; c.shadowOffsetX = 9999 * d; const z = cv.getBoundingClientRect(); c.fillRect(q.left - z.left - 9999, q.top - z.top + 20, q.width - 10, q.height - 30); }
  };
  /* redrawn when the window or the theme changes */
  const ro = new ResizeObserver(draw), mo = new MutationObserver(draw), mq = matchMedia('(prefers-color-scheme:dark)'); ro.observe(cv); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); mq.addEventListener('change', draw);
  return { style(s) { style = s; draw(); }, stop() { ro.disconnect(); mo.disconnect(); mq.removeEventListener('change', draw); } };
}
