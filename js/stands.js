/* The artwork behind the course: a stadium seen from above, seat by seat, with the page where the pitch would be. One quarter is worked out
   and mirrored, so it is always symmetrical and centred. Each lesson fills a different part of the ground with home fans. On a lesson's first page
   one wave goes round. Quiet on purpose: seats and lines in --mark, home fans in --glow. */
const rand = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const TAU = Math.PI * 2, Q = Math.PI / 2;

/* Every seat and line, for one size of screen. A place is given by a stretch of the pitch's edge (top, corner or side) and a distance out. */
function ground(w, h, seed) {
  const u = Math.max(w / 1500, h / 900, .8), a = w * .355, b = h * .325, R = Math.min(92 * u, a * .6, b * .6), sx = a - R, sy = b - R, r = rand(seed * 7919 + 11), seats = [], lines = [];
  const top = (s, d) => [s, -(b + d), 0], corner = (g, d) => [sx + Math.sin(g) * (R + d), -(sy + Math.cos(g) * (R + d)), g], side = (s, d) => [a + d, -s, Q];
  const nx = Math.max(1, Math.round(sx / (74 * u))), ny = Math.max(1, Math.round(sy / (74 * u))), row = 10.6 * u, seat = 8.6 * u, aisle = 9 * u;
  /* home fans: behind the goals, along the sides, in the corners, or the whole lower tier */
  const kind = seed % 4, home = (part, f, low) => kind === 1 ? part === 'side' || (part === 'corner' && f > .55) : kind === 2 ? part === 'corner' : kind === 3 ? part === 'top' && f < .72 : low;
  const block = (part, place, from, to, wide, d, low, n, count) => {
    const len = wide - aisle, N = Math.floor(len / seat); if (N < 1) return;
    for (let i = 0; i < N; i++) {
      const s = ((i + .5) * seat + (len - N * seat) / 2 + aisle / 2) / wide, at = from + (to - from) * s;
      /* a way in, at the middle of each upper block */
      if (!low && n > 1 && n < 5 && Math.abs(s - .5) * wide < 10 * u) continue;
      const [x, y, turn] = place(at, d), f = part === 'corner' ? at / Q : at / count, fan = home(part, f, low) && r() < .86;
      seats.push({ x, y, turn, fan, ink: fan ? .62 + r() * .38 : .34 + r() * .46 + (low ? .12 : 0) });
    }
  };
  const tier = (d0, rows, low) => {
    const wedges = low ? 3 : 5;
    for (let n = 0; n < rows; n++) {
      const d = d0 + (n + .5) * row;
      for (let i = 0; i < nx; i++) block('top', top, i * sx / nx, (i + 1) * sx / nx, sx / nx, d, low, n, sx);
      for (let i = 0; i < wedges; i++) block('corner', corner, i * Q / wedges, (i + 1) * Q / wedges, (R + d) * Q / wedges, d, low, n, 1);
      for (let i = 0; i < ny; i++) block('side', side, i * sy / ny, (i + 1) * sy / ny, sy / ny, d, low, n, sy);
    }
  };
  const ring = (d, wide = 1, ink = 1) => { const p = [top(0, d)]; for (let i = 0; i <= 24; i++) p.push(corner(i / 24 * Q, d)); p.push(side(0, d)); lines.push({ p, wide, ink }); };
  const low = 30 * u, up = low + 10 * row + 20 * u, roof = up + 12 * row + 12 * u, wall = roof + 46 * u;
  tier(low, 10, true); tier(up, 12, false);
  ring(low - 7 * u); ring(low + 10 * row + 6 * u, 1, .8); ring(up - 6 * u, 1, .8); ring(roof, 1.6); ring(wall, 1.6); ring(wall + 9 * u);
  /* the roof frame */
  const zig = (place, from, to, n) => { for (let i = 0; i < n; i++) { const s = from + (to - from) * i / n, m = from + (to - from) * (i + .5) / n, e = from + (to - from) * (i + 1) / n; lines.push({ p: [place(s, roof), place(m, wall), place(e, roof)], wide: 1, ink: .8 }, { p: [place(s, roof), place(s, wall)], wide: 1, ink: .8 }); } };
  zig(top, 0, sx, nx * 2); zig(corner, 0, Q, 12); zig(side, sy, 0, ny * 2);
  return { u, a, b, seats, lines };
}

function paint(c, g, w, h, mark, glow) {
  const { u, a, b, seats, lines } = g; c.lineJoin = 'round'; c.lineCap = 'butt';
  for (const [X, Y] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) {
    c.save(); c.translate(w / 2, h / 2); c.scale(X, Y); c.strokeStyle = mark;
    for (const l of lines) { c.globalAlpha = l.ink; c.lineWidth = l.wide; c.beginPath(); l.p.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.stroke(); }
    for (const s of seats) { if (s.x > w / 2 + 9 * u || -s.y > h / 2 + 9 * u) continue; c.globalAlpha = s.ink; c.fillStyle = s.fan ? glow : mark; one(c, s, u); }
    c.restore();
  }
  /* the pitch itself */
  const x = a - 14 * u, y = b - 14 * u, q = Math.min(x, y); c.save(); c.translate(w / 2, h / 2); c.strokeStyle = mark; c.lineWidth = 1.4; c.globalAlpha = .8; c.beginPath(); c.rect(-x, -y, x * 2, y * 2); if (w < 700) { c.stroke(); c.restore(); return; } c.moveTo(0, -y); c.lineTo(0, y); c.moveTo(q * .32, 0); c.arc(0, 0, q * .32, 0, TAU);
  for (const s of [-1, 1]) { c.rect(s * x, -q * .6, -s * q * .5, q * 1.2); c.rect(s * x, -q * .28, -s * q * .17, q * .56); for (const t of [-1, 1]) { c.moveTo(s * x, t * (y - 9 * u)); c.arc(s * x, t * y, 9 * u, t > 0 ? -Q : Q, s > 0 ? Math.PI : 0, s * t > 0); } }
  c.stroke(); c.restore();
}
const one = (c, s, u, k = 1) => { const m = c.getTransform(); c.translate(s.x, s.y); c.rotate(s.turn); c.fillRect(-2.9 * u * k, -2.3 * u * k, 5.8 * u * k, 4.6 * u * k); c.setTransform(m); };

export function fieldArt(cv, seed) {
  const lx = cv.parentNode, still = document.createElement('canvas'); let frame = 0, rest = 0;
  const draw = () => {
    cancelAnimationFrame(frame); clearTimeout(rest); const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2), css = getComputedStyle(cv), mark = css.getPropertyValue('--mark'), glow = css.getPropertyValue('--glow'), g = ground(w, h, seed), s = still.getContext('2d'), c = cv.getContext('2d');
    for (const v of [still, cv]) { v.width = w * d; v.height = h * d; } s.scale(d, d); paint(s, g, w, h, mark, glow); s.globalAlpha = 1;
    /* fade it softly under the contents list, so the words stay easy to read */
    const box = lx.querySelector('.lx-side')?.getBoundingClientRect(), start = lx.dataset.at === 'start';
    if (box?.width && !start) { const z = cv.getBoundingClientRect(); s.save(); s.globalAlpha = .85; s.globalCompositeOperation = 'destination-out'; s.fillStyle = s.shadowColor = '#000'; s.shadowBlur = 80 * d; s.shadowOffsetX = 9999 * d; s.fillRect(box.left - z.left - 9999, box.top - z.top + 20, box.width - 10, box.height - 30); s.restore(); }
    c.drawImage(still, 0, 0);
    if (!start || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    /* one wave, both ways round from the bottom to the top, then stillness */
    const seats = g.seats.filter(t => t.x < w / 2 && -t.y < h / 2).flatMap(t => [[1, t], [-1, t]].map(([Y, t]) => ({ t, Y, at: Math.atan2(t.x, -t.y * -Y) / Math.PI }))), T = 3400; let T0 = performance.now() + 500;
    const step = now => {
      const p = (now - T0) / T * 1.24 - .12; c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, cv.width, cv.height); c.drawImage(still, 0, 0); if (p > 1.12) { rest = setTimeout(() => { T0 = performance.now(); frame = requestAnimationFrame(step); }, 2500); return; }
      c.fillStyle = glow; for (const { t, Y, at } of seats) { const f = 1 - Math.abs(at - p) / .1; if (f <= 0) continue; c.globalAlpha = f * f * (3 - 2 * f); for (const X of [1, -1]) { c.setTransform(d * X, 0, 0, d * Y, w / 2 * d, h / 2 * d); one(c, t, g.u, 1 + .25 * f); } }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };
  /* redrawn when the window, the theme or the kind of page changes */
  const ro = new ResizeObserver(draw), mo = new MutationObserver(draw), at = new MutationObserver(draw), mq = matchMedia('(prefers-color-scheme:dark)'); ro.observe(cv); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); at.observe(lx, { attributes: true, attributeFilter: ['data-at'] }); mq.addEventListener('change', draw);
  return () => { cancelAnimationFrame(frame); ro.disconnect(); mo.disconnect(); at.disconnect(); mq.removeEventListener('change', draw); };
}
