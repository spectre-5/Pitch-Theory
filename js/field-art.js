/* The artwork behind a lesson: two teams in their shapes, drawn as a contour map of the ground each one controls. Every lesson moves the
   players a little differently, so each has its own map. Quiet on purpose: thin lines in --mark, a soft shade in --glow. */
const A = [[7, 34], [26, 10], [22, 26], [22, 43], [27, 59], [45, 34], [54, 21], [55, 48], [74, 11], [78, 35], [73, 58]], B = [[98, 34], [82, 12], [86, 27], [85, 42], [81, 57], [64, 9], [67, 28], [66, 41], [63, 60], [47, 27], [50, 42]];
const rand = seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

export function fieldArt(cv, seed) {
  const r = rand(seed * 7919 + 11), jog = P => P.map(([x, y]) => [x + (r() - .5) * 13, y + (r() - .5) * 13, .75 + r() * .5]), a = jog(A), b = jog(B);
  const draw = () => {
    const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
    const d = Math.min(devicePixelRatio || 1, 2), c = cv.getContext('2d'), css = getComputedStyle(cv), G = 9, nx = Math.ceil(w / G) + 1, ny = Math.ceil(h / G) + 1, k = Math.max(w / 105, h / 68), ox = (w - 105 * k) / 2, oy = (h - 68 * k) / 2, S = 2 * 8.5 * 8.5;
    cv.width = w * d; cv.height = h * d; c.scale(d, d);
    /* how much of each spot belongs to one team rather than the other */
    const F = new Float32Array(nx * ny);
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const x = (i * G - ox) / k, y = (j * G - oy) / k; let v = 0; for (const p of a) v += p[2] * Math.exp(-((x - p[0]) ** 2 + (y - p[1]) ** 2) / S); for (const p of b) v -= p[2] * Math.exp(-((x - p[0]) ** 2 + (y - p[1]) ** 2) / S); F[j * nx + i] = v; }
    /* the shade, drawn small and stretched */
    const s = document.createElement('canvas'); s.width = nx; s.height = ny; const sc = s.getContext('2d'); sc.fillStyle = css.getPropertyValue('--glow'); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const v = F[j * nx + i]; if (v > .02) { sc.globalAlpha = Math.min(1, v); sc.fillRect(i, j, 1, 1); } }
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(s, -G / 2, -G / 2, nx * G, ny * G);
    c.strokeStyle = css.getPropertyValue('--mark'); c.lineCap = 'round';
    for (let L = -12; L <= 12; L++) {
      const t = L * .095 + .0001; c.lineWidth = L === 0 ? 2 : 1; c.beginPath();
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const p = F[j * nx + i] - t, q = F[j * nx + i + 1] - t, u = F[(j + 1) * nx + i + 1] - t, v = F[(j + 1) * nx + i] - t, n = (p > 0) + (q > 0) + (u > 0) + (v > 0); if (!n || n === 4) continue;
        const e = []; if (p > 0 !== q > 0) e.push([i + p / (p - q), j]); if (q > 0 !== u > 0) e.push([i + 1, j + q / (q - u)]); if (u > 0 !== v > 0) e.push([i + v / (v - u), j + 1]); if (v > 0 !== p > 0) e.push([i, j + p / (p - v)]);
        for (let m = 0; m + 1 < e.length; m += 2) { c.moveTo(e[m][0] * G, e[m][1] * G); c.lineTo(e[m + 1][0] * G, e[m + 1][1] * G); }
      }
      c.stroke();
    }
  };
  /* redrawn when the window or the theme changes */
  const ro = new ResizeObserver(draw), mo = new MutationObserver(draw), mq = matchMedia('(prefers-color-scheme:dark)'); ro.observe(cv); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] }); mq.addEventListener('change', draw);
  return () => { ro.disconnect(); mo.disconnect(); mq.removeEventListener('change', draw); };
}
