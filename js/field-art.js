/* The artwork behind a lesson, always drawn from two teams in their shapes. Every lesson moves the players a little differently, so each has
   its own picture. Quiet on purpose: lines in --mark, a second tone in --glow. Styles: contours (the ground each team controls), zones (the
   patch each player is nearest to), stands (the ground from above, seat by seat) and net (a goal net as the ball hits it). */
const A = [[7, 34], [26, 10], [22, 26], [22, 43], [27, 59], [45, 34], [54, 21], [55, 48], [74, 11], [78, 35], [73, 58]], B = [[98, 34], [82, 12], [86, 27], [85, 42], [81, 57], [64, 9], [67, 28], [66, 41], [63, 60], [47, 27], [50, 42]];
const rand = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

const ART = {
  contours({ c, w, h, a, b, mark, glow, k, ox, oy }) {
    const G = 9, nx = Math.ceil(w / G) + 1, ny = Math.ceil(h / G) + 1, S = 2 * 8.5 * 8.5, F = new Float32Array(nx * ny);
    /* how much of each spot belongs to one team rather than the other */
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (i * G - ox) / k, y = (j * G - oy) / k; let v = 0; for (const p of a) v += p[2] * Math.exp(-((x - p[0]) ** 2 + (y - p[1]) ** 2) / S); for (const p of b) v -= p[2] * Math.exp(-((x - p[0]) ** 2 + (y - p[1]) ** 2) / S); F[j * nx + i] = v; }
    /* the shade, drawn small and stretched */
    const s = document.createElement('canvas'); s.width = nx; s.height = ny; const sc = s.getContext('2d'); sc.fillStyle = glow; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = F[j * nx + i]; if (v > .02) { sc.globalAlpha = Math.min(1, v); sc.fillRect(i, j, 1, 1); } }
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(s, -G / 2, -G / 2, nx * G, ny * G);
    c.strokeStyle = mark;
    for (let L = -12; L <= 12; L++) {
      const t = L * .095 + .0001; c.lineWidth = L === 0 ? 2 : 1; c.beginPath();
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const p = F[j * nx + i] - t, q = F[j * nx + i + 1] - t, u = F[(j + 1) * nx + i + 1] - t, v = F[(j + 1) * nx + i] - t, n = (p > 0) + (q > 0) + (u > 0) + (v > 0); if (!n || n === 4) continue;
        const e = []; if (p > 0 !== q > 0) e.push([i + p / (p - q), j]); if (q > 0 !== u > 0) e.push([i + 1, j + q / (q - u)]); if (u > 0 !== v > 0) e.push([i + v / (v - u), j + 1]); if (v > 0 !== p > 0) e.push([i, j + p / (p - v)]);
        for (let m = 0; m + 1 < e.length; m += 2) { c.moveTo(e[m][0] * G, e[m][1] * G); c.lineTo(e[m + 1][0] * G, e[m + 1][1] * G); }
      }
      c.stroke();
    }
  },

  zones({ c, w, h, a, b, mark, glow, k, ox, oy }) {
    const P = [...a.map(p => [...p, 1]), ...b.map(p => [...p, 0])].map(p => [ox + p[0] * k, oy + p[1] * k, p[2], p[3]]);
    P.forEach((p, i) => {
      /* cut the page down to the part nearer to this player than to anybody else */
      let poly = [[-40, -40], [w + 40, -40], [w + 40, h + 40], [-40, h + 40]];
      P.forEach((q, j) => { if (i === j) return; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], side = v => (v[0] - mx) * dx + (v[1] - my) * dy, out = []; poly.forEach((v, n) => { const u = poly[(n + 1) % poly.length], s = side(v), t = side(u); if (s <= 0) out.push(v); if (s <= 0 !== t <= 0) out.push([v[0] + (u[0] - v[0]) * s / (s - t), v[1] + (u[1] - v[1]) * s / (s - t)]); }); poly = out; });
      /* rings that close in on the player, like ripples in reverse */
      for (let n = 0; n < 7; n++) { const f = 1 - n / 7; c.beginPath(); poly.forEach((v, m) => c[m ? 'lineTo' : 'moveTo'](p[0] + (v[0] - p[0]) * f, p[1] + (v[1] - p[1]) * f)); c.closePath(); if (p[3]) { c.globalAlpha = .28; c.fillStyle = glow; c.fill(); } c.globalAlpha = n ? .62 : 1; c.lineWidth = n ? 1 : 1.75; c.strokeStyle = mark; c.stroke(); }
      c.globalAlpha = 1; c.beginPath(); c.arc(p[0], p[1], 4.5, 0, 7); if (p[3]) { c.fillStyle = mark; c.fill(); } else c.stroke();
    });
  },

  stands({ c, w, h, r, mark, glow }) {
    /* rows of seats around the space where the pitch goes, with stairs between the blocks and a walkway between the tiers; some seats hold the home end */
    const u = Math.max(w / 1500, h / 900, .8), cx = w / 2, cy = h / 2, a0 = Math.min(w * .29, h * .62), b0 = h * .27, r0 = 60 * u, row = 12 * u, seat = 9.5 * u, far = Math.hypot(cx, cy), mood = [0, 0, 0].map(() => [r() * 7, 2 + Math.floor(r() * 4)]), home = r() * 6.28;
    for (let n = 0, d = 0; d < far; n++) {
      d += row; if (n % 15 === 14) { d += row * 1.7; continue; }
      const L = a0 + d, H = b0 + d, R = r0 + d, sx = L - R, sy = H - R, q = Math.PI / 2 * R, len = 4 * (sx + sy + q); if (sx < 0 || sy < 0) break;
      const N = Math.floor(len / seat);
      for (let i = 0; i < N; i++) {
        let t = i / N * len, x = 0, y = 0, an = 0;
        for (let s = 0; s < 4; s++) { const e = s % 2 ? sy : sx, E = s % 2 ? sx : sy; if (t < 2 * e) { x = t - e; y = -(E + R); an = s * Math.PI / 2; break; } t -= 2 * e; if (t < q) { const g = t / R; x = e + Math.sin(g) * R; y = -(E + Math.cos(g) * R); an = s * Math.PI / 2 + g; const sr = s * Math.PI / 2, X2 = x * Math.cos(sr) - y * Math.sin(sr), Y2 = x * Math.sin(sr) + y * Math.cos(sr); x = X2; y = Y2; s = 9; t = -1; break; } t -= q; }
        if (t >= 0) { const X2 = x * Math.cos(an) - y * Math.sin(an), Y2 = x * Math.sin(an) + y * Math.cos(an); x = X2; y = Y2; }
        const px = cx + x, py = cy + y; if (px < -9 || py < -9 || px > w + 9 || py > h + 9) continue;
        const th = Math.atan2(y / H, x / L), blk = (th + 3.1416) / 6.2832 * 44; if (blk % 1 < 13 * u / (Math.hypot(x, y) * .1428)) continue;
        let v = 0; for (const [o, f] of mood) v += Math.sin(th * f + o + d / (90 * u)); const near = Math.cos(th - home) > .62 && r() < .8;
        c.globalAlpha = near ? .75 : Math.max(.3, Math.min(1, .62 + v * .16 + (r() - .5) * .5)); c.fillStyle = near ? glow : mark;
        c.save(); c.translate(px, py); c.rotate(an); c.fillRect(-seat * .34, -row * .2, seat * .68, row * .4); c.restore();
      }
    }
    c.globalAlpha = 1;
  },

  net({ c, w, h, r, mark, glow }) {
    /* a goal net at the moment the ball hits it: the mesh stretches round each shot and hangs a little towards the ground */
    const u = Math.max(w / 1500, h / 950, .75), R = 27 * u, dx = R * Math.sqrt(3), dy = R * 1.5, spot = r() * .16, hits = [[w * (.06 + spot), h * (.62 + r() * .2), 250 * u], [w * (.86 + r() * .1), h * (.16 + r() * .2), 300 * u], [w * (.52 + r() * .1), h * (.95 + r() * .1), 230 * u]];
    for (const [x, y, s] of hits) { const g = c.createRadialGradient(x, y, 0, x, y, s * 1.5); g.addColorStop(0, glow); g.addColorStop(1, 'transparent'); c.fillStyle = g; c.fillRect(0, 0, w, h); }
    const at = (x, y) => { let X = x, Y = y + Math.sin(x / (w * .23)) * 16 * u, f = 0; for (const [a, b, s] of hits) { const g = Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (s * s)); X += (x - a) * g * .85; Y += (y - b) * g * .85; f = Math.max(f, g); } return [X, Y, f]; };
    c.strokeStyle = mark;
    for (let j = -6; j * dy < h + 6 * dy; j++) for (let i = -6; i * dx < w + 6 * dx; i++) {
      const x = i * dx + (j % 2 ? dx / 2 : 0), y = j * dy, p = [[x - dx / 2, y - R / 2], [x, y - R], [x + dx / 2, y - R / 2], [x + dx / 2, y + R / 2]].map(v => at(...v));
      c.globalAlpha = .5 + .5 * p[1][2]; c.lineWidth = (1 + 1.3 * p[1][2]) * Math.max(1, u * .9); c.beginPath(); p.forEach((v, n) => c[n ? 'lineTo' : 'moveTo'](v[0], v[1])); c.stroke();
    }
    c.globalAlpha = 1;
  }
};

export function fieldArt(cv, seed) {
  let style = 'contours';
  const draw = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2), c = cv.getContext('2d'), css = getComputedStyle(cv), k = Math.max(w / 105, h / 68), r = rand(seed * 7919 + 11), jog = P => P.map(([x, y]) => [x + (r() - .5) * 13, y + (r() - .5) * 13, .75 + r() * .5]);
    cv.width = w * d; cv.height = h * d; c.scale(d, d); c.lineCap = c.lineJoin = 'round';
    ART[style]({ c, w, h, r, a: jog(A), b: jog(B), k, ox: (w - 105 * k) / 2, oy: (h - 68 * k) / 2, mark: css.getPropertyValue('--mark'), glow: css.getPropertyValue('--glow') });
    /* fade it softly under the contents list, so the words stay easy to read */
    const q = cv.parentNode.querySelector('.lx-side').getBoundingClientRect();
    if (q.width) { c.globalAlpha = style === 'contours' ? .35 : style === 'stands' ? .88 : .7; c.globalCompositeOperation = 'destination-out'; c.fillStyle = c.shadowColor = '#000'; c.shadowBlur = 80 * d; c.shadowOffsetX = 9999 * d; c.fillRect(q.left - 9999, q.top + 20, q.width - 10, q.height - 30); }
  };
  /* redrawn when the window or the theme changes */
  const ro = new ResizeObserver(draw), mo = new MutationObserver(draw), mq = matchMedia('(prefers-color-scheme:dark)'); ro.observe(cv); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); mq.addEventListener('change', draw);
  return { style(s) { style = s; draw(); }, stop() { ro.disconnect(); mo.disconnect(); mq.removeEventListener('change', draw); } };
}
