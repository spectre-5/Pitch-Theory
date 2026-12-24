/* The moment you earn a badge, and the touchline coat you get for the first one. js/course.js loads this when a badge is won (play),
   and for the coat on the course page (peg). kit: { Board, start, run, esc, Badges }.
   The reader's name is kept in pt-career, in this browser. Levels 2 to 5 will add to the same career: see NEXT. */
const NA = '#1f2a44', DK = '#17203a', LT = '#33436a', PA = '#f6ead2', TH = '#d9c296', BR = '#c5432e', TE = '#2f7c7b';
const KEY = 'pt-career', reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = x => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
let kept = {}, uid = 0;
const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || kept; } catch { return kept; } };
const save = o => { kept = { ...load(), ...o }; try { localStorage.setItem(KEY, JSON.stringify(kept)); } catch { /* private window: it lasts until the page is closed */ } };
const firstName = () => { if (load().name) return load().name; try { return (JSON.parse(localStorage.getItem('pt-rewards'))?.me?.name || '').slice(0, 16); } catch { return ''; } };
export const hasCoat = () => { try { return !!JSON.parse(localStorage.getItem('pt-learn'))?.badges?.[1] || !!sessionStorage.getItem('pt-try'); } catch { return false; } };
const NEXT = ['Your club', 'A name, a crest and colours. They come with the Level 2 badge, and they’re still being made.'];

/* what the reader saw, for the questions that can be played on the pitch; the first one they got right is shown */
const BEST = {
  '9a': 'They’d only just lost the ball, and you’d already seen who was free.', '2a': 'Three of you, two of them. You found the spare one.',
  '5a': 'The 11 came inside, and you knew whose wing it was now.', '4a': 'One defender stepped out. You were looking at the hole they left.',
  '1b': 'Everybody wanted the ball. You found the one with time to use it.', '1a': 'You saw the trouble coming before the pass was played.', '10a': 'There was no ball in the picture. You found it anyway.'
};

/* ---------- the coat, seen from behind on its hanger ---------- */
const SPOT = [[200, 262, .5]];
export function coat({ name = '', badge = '', empty = false, sewn = true } = {}) {
  const i = 'c' + uid++, n = Math.max(1, [...name].length), fs = Math.min(37, 176 / (n * .56)), P = (d, c, x = '') => `<path d="${d}" fill="${c}" ${x}/>`, L = (d, c, w, x = '') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
  const arm = 'M112 112Q78 124 68 176C58 250 48 330 42 418Q66 432 92 424C98 350 108 280 116 214Z', body = 'M158 84Q130 104 104 116Q114 160 110 214C104 330 98 450 88 566Q200 590 312 566C302 450 296 330 290 214Q286 160 296 116Q270 104 242 84Q200 98 158 84Z';
  const puff = [352, 392, 432, 472, 512, 548], sleeve = [206, 250, 294, 338, 380];
  const side = `${P(arm, NA)}${sleeve.map((y, k) => P(`M${66 - k * 5} ${y}Q${88 - k * 4} ${y + 12} ${118 - k * 5} ${y}L${117 - k * 5} ${y + 9}Q${88 - k * 4} ${y + 24} ${65 - k * 5} ${y + 9}Z`, DK) + L(`M${67 - k * 5} ${y - 6}Q${84 - k * 4} ${y + 4} ${100 - k * 5} ${y - 1}`, LT, 2, 'opacity=".7"')).join('')}${P('M44 396Q68 408 94 400L92 424Q66 432 42 418Z', DK)}${L('M43 403Q68 415 93 407', BR, 4)}${L('M112 116Q104 160 112 214', DK, 3)}`;
  return `<svg class="coat" viewBox="20 0 360 600" role="img" aria-label="${empty ? 'A touchline coat in shadow' : `A long navy touchline coat${name ? `, with the name ${name.replace(/[<>&"]/g, '')} across the back` : ''}${badge ? ' and the badge sewn on' : ''}`}">
  <defs><pattern id="${i}t" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(62)"><rect width="3" height="3" fill="${PA}"/><rect width="3" height="1" fill="${TH}"/></pattern>
  <clipPath id="${i}b"><path d="${body}"/></clipPath><linearGradient id="${i}g" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".28"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".72" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient></defs>
  <g class="c-all"${empty ? ' style="filter:brightness(0)" opacity=".3"' : ''}>${L('M200 66V34Q200 28 206 26Q216 22 213 12Q209 3 199 6', '#b9bfc9', 4.5)}${P('M150 92Q200 52 250 92L246 100H154Z', '#a66a38')}
  ${side}<g transform="matrix(-1 0 0 1 400 0)">${side}</g>${P(body, NA)}
  <g clip-path="url(#${i}b)">${puff.map(y => P(`M80 ${y}Q200 ${y + 22} 320 ${y}V${y + 10}Q200 ${y + 38} 80 ${y + 10}Z`, DK) + L(`M104 ${y - 7}Q150 ${y + 6} 196 ${y + 7}`, LT, 2.4, 'opacity=".65"')).join('')}${P('M196 474Q202 530 197 590H207Q208 530 204 474Z', '#0f1830')}${L('M132 130Q126 230 134 330M268 130Q276 230 266 330', DK, 5, 'opacity=".55"')}<rect x="80" y="70" width="240" height="520" fill="url(#${i}g)"/></g>
  ${L('M108 338Q200 362 292 338', BR, 4.5)}${L('M109 331Q200 355 291 331M109 345Q200 369 291 345', TH, 1.3, 'stroke-dasharray="4 3.4" opacity=".8"')}${L('M106 117Q200 140 294 117', TH, 1.3, 'stroke-dasharray="4 3.4" opacity=".45"')}
  ${P('M156 86Q152 58 166 48Q200 36 234 48Q248 58 244 86Q200 102 156 86Z', DK)}${P('M166 50Q200 38 234 50Q231 60 200 62T166 50Z', BR)}${L('M157 78Q200 93 243 78', TH, 1.3, 'stroke-dasharray="4 3.4" opacity=".7"')}${L('M190 88Q200 82 210 88', PA, 3)}</g>
  <path id="${i}p" d="M106 180Q200 156 294 180" fill="none"/>
  <g class="c-name" font-family="Shrikhand,Georgia,serif" font-size="${fs.toFixed(1)}" text-anchor="middle"><text class="c-chalk" fill="none" stroke="#dfe6f2" stroke-width="1" stroke-dasharray="2.4 2"><textPath href="#${i}p" startOffset="50%">${esc(name)}</textPath></text>
  <text class="c-shade" fill="#0c1326" transform="translate(1.6 2.2)"><textPath href="#${i}p" startOffset="50%">${[...name].map(c => `<tspan fill-opacity="${sewn ? .6 : 0}">${esc(c)}</tspan>`).join('')}</textPath></text>
  <text class="c-sew" fill="url(#${i}t)"><textPath href="#${i}p" startOffset="50%">${[...name].map(c => `<tspan fill-opacity="${sewn ? 1 : 0}">${esc(c)}</tspan>`).join('')}</textPath></text></g>
  <g class="c-badge">${badge ? badge.replace('<svg ', `<svg x="${SPOT[0][0] - 126 * SPOT[0][2]}" y="${SPOT[0][1] - 126 * SPOT[0][2]}" width="${252 * SPOT[0][2]}" height="${258 * SPOT[0][2]}" `) : ''}</g>
  <g class="c-st" stroke="${PA}" stroke-width="1.9" stroke-linecap="round">${badge ? Array.from({ length: 46 }, (_, k) => { const a = k / 46 * Math.PI * 2 - Math.PI / 2, [x, y, s] = SPOT[0], r = 117 * s; return `<path d="M${(x + Math.cos(a) * (r - 4)).toFixed(1)} ${(y + Math.sin(a) * (r - 4)).toFixed(1)}L${(x + Math.cos(a + .03) * (r + 3.4)).toFixed(1)} ${(y + Math.sin(a + .03) * (r + 3.4)).toFixed(1)}"/>`; }).join('') : ''}</g>
  <g class="c-needle" opacity="0"><path d="M0 0L17 -25" stroke="#e8edf5" stroke-width="2.4" stroke-linecap="round"/><path d="M15 -22Q34 -34 30 -8T52 0" fill="none" stroke="${PA}" stroke-width="1.3"/></g></svg>`;
}
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* the picture on the badge moves, on the coat too */
const alive = (kit, host) => { const e = host.querySelector('.c-badge svg'); if (!e) return; const t0 = performance.now(), go = now => { if (!e.isConnected) return; if (e.checkVisibility?.() !== false) kit.Badges.tick(0, e, kit.Badges.START[0] + (now - t0) / 1000); requestAnimationFrame(go); }; kit.Badges.tick(0, e, kit.Badges.START[0]); if (!reduce) requestAnimationFrame(go); };
export function hang(kit, host, o = {}) { host.innerHTML = coat({ name: load().name || '', badge: kit.Badges.badge(0, 0, 'small'), ...o }); alive(kit, host); }

/* ---------- a picture to keep ---------- */
async function picture(kit, btn) {
  const was = btn.textContent; btn.disabled = true; btn.textContent = 'One moment…';
  try {
    const b64 = async u => { const a = new Uint8Array(await (await fetch(u)).arrayBuffer()); let s = ''; for (let i = 0; i < a.length; i += 8192) s += String.fromCharCode(...a.subarray(i, i + 8192)); return btoa(s); };
    const [sh, ps] = await Promise.all(['/fonts/shrikhand-latin-400-normal.woff2', '/fonts/public-sans-latin-var.woff2'].map(b64)), box = document.createElement('div'), name = load().name || '';
    box.innerHTML = coat({ name, badge: kit.Badges.badge(0, 0, 'small') }); kit.Badges.tick(0, box.querySelector('.c-badge svg'), kit.Badges.START[0]); box.querySelectorAll('.c-chalk,.c-needle').forEach(e => e.remove());
    const c = box.querySelector('.coat'); [['x', 180], ['y', 40], ['width', 720], ['height', 1130]].forEach(a => c.setAttribute(...a));
    let r = 5; const rnd = () => (r = r * 16807 % 2147483647) / 2147483647, crowd = Array.from({ length: 15 }, (_, j) => Array.from({ length: 46 }, (_, i) => `<circle cx="${i * 24 + (j % 2) * 12}" cy="${120 + j * 30}" r="${(7 + rnd() * 3).toFixed(1)}" fill="${[BR, TE, PA, LT][rnd() * 4 | 0]}" opacity="${(.1 + rnd() * .2).toFixed(2)}"/>`).join('')).join('');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350"><style>@font-face{font-family:Shrikhand;src:url(data:font/woff2;base64,${sh})}@font-face{font-family:"Public Sans";font-weight:100 900;src:url(data:font/woff2;base64,${ps})}</style><defs><radialGradient id="sp" cx=".5" cy=".42" r=".6"><stop offset="0" stop-color="#4b7a68"/><stop offset=".55" stop-color="#1b3a35"/><stop offset="1" stop-color="#0a1417"/></radialGradient></defs><rect width="1080" height="1350" fill="url(#sp)"/>${crowd}${new XMLSerializer().serializeToString(c)}<text x="540" y="1258" text-anchor="middle" font-family="Public Sans" font-weight="600" font-size="36" fill="${PA}">Eyes Up, the Level 1 badge</text><text x="540" y="1306" text-anchor="middle" font-family="Public Sans" font-weight="500" font-size="27" fill="#a9c4b6">Pitch Theory</text></svg>`;
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await im.decode(); const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const g = cv.getContext('2d'); g.drawImage(im, 0, 0);
    /* some browsers only have the fonts ready the second time round */
    await new Promise(r => setTimeout(r, 120)); g.drawImage(im, 0, 0);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png')), a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'my-touchline-coat.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); btn.textContent = 'Saved';
  } catch { btn.textContent = 'That didn’t work'; }
  setTimeout(() => { btn.disabled = false; btn.textContent = was; }, 2200);
}

/* ---------- the ground at night: one canvas ---------- */
function night(cv) {
  const g = cv.getContext('2d'); let w, h, hz, fans = [], raf = 0, last = 0; const S = { lamp: [0, 0, 0, 0], up: 0, dim: 0, tape: [], flash: 0, led: 0, on: true };
  const size = () => {
    const d = Math.min(2, devicePixelRatio || 1); w = innerWidth; h = innerHeight; cv.width = w * d; cv.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); hz = h * .5; fans = [];
    const phone = w < 700, rows = phone ? 12 : 15, gap = (hz * .74) / rows; let s = 11; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let j = 0; j < rows; j++) { const z = .62 + .38 * j / rows, step = gap * 1.12 * z, n = Math.ceil(w / step) + 2; for (let i = 0; i < n; i++) { const x = (i - .5 + (j % 2) / 2) * step + (r() - .5) * 2; if (Math.abs(((x / w * 6) % 1) - .5) > .475 || r() < .03) continue; fans.push({ x, y: hz * .2 + j * gap + gap * .8, r: gap * .3 * z, c: [BR, TE, PA, '#3d6480', '#e08c68', BR][r() * 6 | 0], k: ['#8f573a', '#6f3f2a', '#c98f68', '#e0b08c'][r() * 4 | 0], p: r() * 6.3, q: r(), d: Math.abs(x / w - .5) * .9 + r() * .25 }); } }
  };
  const draw = now => {
    const t = now / 1000, lit = S.lamp.reduce((a, b) => a + b, 0) / 4, L = .22 + .78 * lit;
    g.globalAlpha = 1; g.fillStyle = '#060a10'; g.fillRect(0, 0, w, h);
    const sky = g.createLinearGradient(0, 0, 0, hz * .3); sky.addColorStop(0, '#0a1220'); sky.addColorStop(1, `rgba(52,84,98,${.25 + .5 * lit})`); g.fillStyle = sky; g.fillRect(0, 0, w, hz * .3);
    /* the stand, its roof and everybody in it */
    g.fillStyle = '#101a24'; g.fillRect(0, hz * .16, w, hz * .84); g.fillStyle = '#0a1118'; g.beginPath(); g.moveTo(0, hz * .09); g.lineTo(w, hz * .09); g.lineTo(w, hz * .185); g.lineTo(0, hz * .185); g.fill(); g.strokeStyle = 'rgba(160,185,190,.28)'; g.lineWidth = 1.2; g.beginPath(); for (let x = 0; x < w; x += 34) { g.moveTo(x, hz * .185); g.lineTo(x + 17, hz * .1); g.lineTo(x + 34, hz * .185); } g.stroke();
    for (const f of fans) {
      const up = ease(clamp(S.up * 1.9 - f.d)), y = f.y - up * f.r * (1.5 + Math.abs(Math.sin(t * 5.2 + f.p)) * 1.1), r = f.r; g.globalAlpha = .16 + .84 * L * (.72 + f.q * .28);
      g.fillStyle = f.c; g.beginPath(); g.ellipse(f.x, y + r * 1.9, r * 1.35, r * 1.5, 0, Math.PI, 0); g.fill(); if (up > .3) { g.strokeStyle = f.c; g.lineWidth = r * .55; g.lineCap = 'round'; const s = Math.sin(t * 5.2 + f.p) * r * .5; g.beginPath(); g.moveTo(f.x - r * 1.1, y + r * 1.2); g.lineTo(f.x - r * 1.6 + s, y - r * 1.5 * up); g.moveTo(f.x + r * 1.1, y + r * 1.2); g.lineTo(f.x + r * 1.6 + s, y - r * 1.5 * up); g.stroke(); }
      g.fillStyle = f.k; g.beginPath(); g.arc(f.x, y, r * .82, 0, 7); g.fill();
    }
    g.globalAlpha = 1;
    /* cameras in the crowd */
    if (S.flash > 0 && fans.length) for (let i = 0; i < 3; i++) if (Math.random() < S.flash * .5) { const f = fans[Math.random() * fans.length | 0], R = 16 + Math.random() * 22, q = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, R); q.addColorStop(0, 'rgba(255,255,255,.95)'); q.addColorStop(.2, 'rgba(225,238,255,.45)'); q.addColorStop(1, 'rgba(225,238,255,0)'); g.fillStyle = q; g.fillRect(f.x - R, f.y - R, 2 * R, 2 * R); }
    /* the pitch, mown towards you, and the boards along it */
    const n = 14; for (let i = -n; i < n; i++) { g.fillStyle = i % 2 ? '#235a41' : '#1d4f39'; g.beginPath(); const a = w / 2 + i * w / 11, b = w / 2 + i * w / 3.4; g.moveTo(a, hz); g.lineTo(a + w / 11 + 1, hz); g.lineTo(b + w / 3.4 + 1, h); g.lineTo(b, h); g.fill(); }
    const low = g.createLinearGradient(0, hz, 0, h); low.addColorStop(0, `rgba(190,230,200,${.16 * lit})`); low.addColorStop(.5, 'rgba(0,0,0,.05)'); low.addColorStop(1, 'rgba(0,0,0,.5)'); g.fillStyle = low; g.fillRect(0, hz, w, h - hz); g.fillStyle = `rgba(4,8,12,${.84 * (1 - lit)})`; g.fillRect(0, hz, w, h - hz);
    const bh = Math.max(22, h * .036); g.fillStyle = '#0b1519'; g.fillRect(0, hz - bh, w, bh); g.fillStyle = `rgba(246,234,210,${.12 + .5 * lit})`; g.fillRect(0, hz - 1.5, w, 1.5);
    if (S.led) { g.save(); g.globalAlpha = S.led; g.beginPath(); g.rect(0, hz - bh, w, bh); g.clip(); g.font = `700 ${bh * .62}px "Public Sans",sans-serif`; g.textBaseline = 'middle'; const m = 'EYES UP     LEVEL 1     ', mw = g.measureText(m).width; for (let x = -((t * 46) % mw); x < w; x += mw) { g.fillStyle = '#ffd98a'; g.fillText(m, x, hz - bh / 2); } g.restore(); }
    /* floodlights */
    [[.07, 0], [.93, 1], [.3, 2], [.7, 3]].forEach(([x, i]) => { const X = x * w, Y = hz * (i < 2 ? .1 : .055), v = S.lamp[i], u = Math.max(5, Math.min(w, 1200) * .0065); g.fillStyle = '#0a1118'; g.fillRect(X - u * 4.4, Y - u * 2.4, u * 8.8, u * 4.8); for (let a = 0; a < 5; a++) for (let b = 0; b < 2; b++) { g.fillStyle = v > .02 ? `rgba(255,250,232,${v})` : '#26323c'; g.beginPath(); g.arc(X + (a - 2) * u * 1.6, Y + (b - .5) * u * 1.9, u * .62, 0, 7); g.fill(); }
      if (v > .02) { g.globalCompositeOperation = 'lighter'; const R = Math.max(w, h) * .3, q = g.createRadialGradient(X, Y, 0, X, Y, R); q.addColorStop(0, `rgba(255,246,218,${.6 * v})`); q.addColorStop(.12, `rgba(240,240,215,${.2 * v})`); q.addColorStop(1, 'rgba(220,235,220,0)'); g.fillStyle = q; g.fillRect(X - R, Y - R, 2 * R, 2 * R); g.globalCompositeOperation = 'source-over'; } });
    /* the lights go down for the coat, except one */
    if (S.dim) { const c = S.at || [w / 2, h / 2], q = g.createRadialGradient(c[0], c[1], h * .1, c[0], c[1], h * .75); q.addColorStop(0, `rgba(5,10,14,${.3 * S.dim})`); q.addColorStop(1, `rgba(5,10,14,${.93 * S.dim})`); g.fillStyle = q; g.fillRect(0, 0, w, h);
      const R = Math.min(w * .62, h * .62), p = g.createRadialGradient(c[0], c[1], 0, c[0], c[1], R); p.addColorStop(0, `rgba(255,232,178,${.36 * S.dim})`); p.addColorStop(.5, `rgba(180,205,180,${.13 * S.dim})`); p.addColorStop(1, 'rgba(150,190,170,0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = p; g.fillRect(c[0] - R, c[1] - R, 2 * R, 2 * R); g.globalCompositeOperation = 'source-over'; }
    /* torn paper from the stands */
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; S.tape = S.tape.filter(p => p.y < h + 20); S.tape.forEach(p => { p.y += p.v * dt; p.x += Math.sin(t * p.s + p.o) * 26 * dt; g.save(); g.translate(p.x, p.y); g.rotate(p.o + t * p.s * .8); g.scale(1, Math.cos(t * p.s * 1.7 + p.o)); g.fillStyle = p.c; g.fillRect(-p.w / 2, -2.4, p.w, 4.8); g.restore(); });
  };
  const loop = now => { if (!S.on) return; draw(now); raf = requestAnimationFrame(loop); };
  const fit = () => { size(); if (reduce) draw(0); }; size(); addEventListener('resize', fit); if (!reduce) raf = requestAnimationFrame(loop); else draw(0);
  S.redraw = () => reduce && draw(0); S.rain = n => { if (!reduce) for (let i = 0; i < n; i++) S.tape.push({ x: Math.random() * w, y: -20 - Math.random() * h * 1.1, v: 90 + Math.random() * 110, s: 1.4 + Math.random() * 2, o: Math.random() * 6, w: 9 + Math.random() * 13, c: [PA, '#fffaf0', '#d9e6da', TE, BR][Math.random() * 5 | 0] }); };
  S.stop = () => { S.on = false; cancelAnimationFrame(raf); removeEventListener('resize', fit); };
  /* change a value over time */
  S.go = (f, ms) => { if (reduce) { f(1); S.redraw(); return; } const t0 = performance.now(), k = now => { const u = clamp((now - t0) / ms); f(ease(u)); if (u < 1 && S.on) requestAnimationFrame(k); }; requestAnimationFrame(k); };
  return S;
}

/* ---------- a crowd made of noise: only if the reader asks for it ---------- */
function crowd() {
  const A = new (window.AudioContext || window.webkitAudioContext)(), len = A.sampleRate * 4, buf = A.createBuffer(1, len, A.sampleRate), d = buf.getChannelData(0); let b = 0; for (let i = 0; i < len; i++) { b = .97 * b + .03 * (Math.random() * 2 - 1); d[i] = b * 9; }
  const all = A.createGain(); all.gain.value = .5; all.connect(A.destination); const vox = [[420, .8, 1], [880, 1.1, .7], [1500, 1.6, .3]].map(([hz, q, v], i) => { const s = A.createBufferSource(), f = A.createBiquadFilter(), g = A.createGain(), lfo = A.createOscillator(), a = A.createGain(); s.buffer = buf; s.loop = true; s.playbackRate.value = 1 + i * .23; f.type = 'bandpass'; f.frequency.value = hz; f.Q.value = q; g.gain.value = 0; lfo.frequency.value = .7 + i * .9; a.gain.value = 60; lfo.connect(a).connect(f.frequency); s.connect(f).connect(g).connect(all); s.start(); lfo.start(); return [g, v]; });
  const level = (v, s) => vox.forEach(([g, k]) => { const t = A.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(v * k, t, s / 3); });
  const thud = (hz, v) => { const o = A.createOscillator(), g = A.createGain(), t = A.currentTime; o.frequency.setValueAtTime(hz, t); o.frequency.exponentialRampToValueAtTime(hz * .4, t + .16); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .24); o.connect(g).connect(all); o.start(); o.stop(t + .26); };
  return { level, thud, roar(v = 1.5) { level(v, .5); clearTimeout(this.k); this.k = setTimeout(() => level(.35, 5), 2600); }, stop() { clearTimeout(this.k); level(0, .6); setTimeout(() => A.close(), 900); } };
}

/* ---------- the whole evening ---------- */
const NUM = { 8: 'Eight', 9: 'Nine', 10: 'Ten' };
export function play(kit, { questions = [], right = [], got = 8 } = {}, done = () => {}) {
  const q = Object.keys(BEST).filter(i => right.includes(i)).map(i => questions.find(x => x.id === i)).find(Boolean) || null, back = document.activeElement;
  const M = document.createElement('div'); M.className = 'mo'; M.setAttribute('role', 'dialog'); M.setAttribute('aria-modal', 'true'); M.setAttribute('aria-label', 'You earned the Eyes Up badge');
  M.innerHTML = `<div class="mo-in"><canvas aria-hidden="true"></canvas><div class="mo-pitch"><div></div></div><div class="mo-two"><div class="mo-coat"></div><div class="mo-side" aria-live="polite"></div></div><p class="mo-cap" aria-live="polite"></p></div>
  <div class="mo-door"><div><p>${NUM[got] || 'Eight'} out of ten.</p><h2>They’re waiting for you.</h2><button type="button" class="big" data-w="0">Walk out</button><button type="button" data-w="1">Walk out, with crowd noise</button></div></div><button type="button" class="mo-skip">Skip</button>`;
  document.body.append(M); const wasOver = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
  const $ = s => M.querySelector(s), S = night($('canvas')), side = $('.mo-side'), cap = $('.mo-cap'); let board = null, snd = null, stage = 0, over = false, quick = false; const waits = new Set();
  const wait = ms => new Promise(r => { if (quick || reduce) return setTimeout(r, reduce ? Math.min(ms, 40) : 0); const k = { r, t: setTimeout(() => { waits.delete(k); r(); }, ms) }; waits.add(k); });
  const close = () => { if (over) return; over = true; S.stop(); board?.stop(); snd?.stop(); removeEventListener('keydown', keys, true); document.documentElement.style.overflow = wasOver; M.remove(); back?.isConnected && back.focus({ preventScroll: true }); done(); };
  /* Tab stays inside, Escape moves on */
  const keys = e => { if (e.key === 'Escape') { e.preventDefault(); skip(); } else if (e.key === 'Tab') { const f = [...M.querySelectorAll('button,input')].filter(x => x.offsetParent && !x.disabled), i = f.indexOf(document.activeElement); if (!f.length) return; if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); } } };
  addEventListener('keydown', keys, true);
  const skip = () => { if (stage >= 3) return close(); quick = true; S.lamp = [1, 1, 1, 1]; board?.stop(); waits.forEach(k => { clearTimeout(k.t); k.r(); }); waits.clear(); if (!stage) walk(); };
  $('.mo-skip').onclick = skip; $('.mo-door').onclick = e => { const x = e.target.closest('[data-w]'); if (!x) return; if (x.dataset.w === '1') try { snd = crowd(); snd.level(.22, 2); } catch { snd = null; } walk(); };
  $('.mo-door .big').focus();

  async function walk() {
    if (stage) return; stage = 1; M.classList.add('out'); $('.mo-door').inert = true; $('.mo-skip').focus({ preventScroll: true }); await wait(1500);
    for (const i of [0, 1, 2, 3]) { if (over) return; S.lamp[i] = reduce || quick ? 1 : .5; snd?.thud(150, .8); S.go(u => { S.lamp[i] = .5 + .5 * u; }, 420); await wait(i < 2 ? 560 : 380); }
    if (q && !quick) await replay(); if (over) return; S.up || S.go(u => { S.up = u; }, 900); reveal();
  }
  async function replay() {
    const host = $('.mo-pitch>div'); board = new kit.Board(host, { ...q.board, zones: {}, on: [] }, { max: innerHeight * .7 }); M.classList.add('play'); cap.textContent = BEST[q.id]; await wait(2300); if (over || quick) return;
    const steps = (q.opts.find(x => x.ok === 2) || {}).play || [], list = kit.run(q.board, steps).slice(1);
    for (const [i, st] of list.entries()) { if (over || quick) return; await board.to({ ...st, say: '' }, 1150); if (i === list.length - 1 || i === 0) { S.go(u => { S.up = Math.max(S.up, u * (i ? 1 : .5)); }, 700); snd?.level(i ? 1 : .6, .7); S.flash = .5; } await wait(650); }
    await wait(900); board?.stop();
  }
  async function reveal() {
    stage = 2; M.classList.remove('play'); cap.textContent = ''; M.classList.add('coated'); kit.Badges && hang(kit, $('.mo-coat'), { name: '', sewn: false }); /* where the coat will hang: its box, without the fall */ const box = $('.mo-coat'), two = $('.mo-two'); S.at = [two.offsetLeft + box.offsetLeft + box.offsetWidth / 2, two.offsetTop + box.offsetTop + box.offsetHeight * .42]; S.go(u => { S.dim = u; }, 900); snd?.level(.25, 1);
    const b = $('.c-badge'), st = [...M.querySelectorAll('.c-st path')], needle = $('.c-needle'); b.style.opacity = 0; st.forEach(e => { e.style.opacity = 0; }); await wait(1250); if (over) return;
    b.style.opacity = ''; if (!reduce && !quick) b.classList.add('land'); await wait(430); snd?.thud(90, 1); snd?.roar(1.6); S.flash = 1; S.led = 1; S.rain(innerWidth < 700 ? 90 : 190); S.redraw();
    side.innerHTML = `<p class="mo-k">The Level 1 badge</p><h2>Eyes Up</h2><p>${esc(kit.Badges.SAY[0])}</p>`; await wait(700); if (!reduce && !quick) needle.setAttribute('opacity', 1);
    for (let i = 0; i < st.length; i++) { if (over) return; st[i].style.opacity = ''; const m = st[i].getAttribute('d').match(/[\d.]+/g); needle.setAttribute('transform', `translate(${m[2]} ${m[3]}) rotate(${i % 2 * 8})`); if (i % 2) await wait(62); }
    needle.setAttribute('opacity', 0); S.flash = .25; await wait(900); if (!over) ask();
  }
  function ask() {
    stage = 3; quick = false; $('.mo-skip').textContent = 'Close';
    side.innerHTML = `<p class="mo-k">It’s your coat</p><h2>What name goes on it?</h2><form novalidate><label class="mo-l">Up to 16 letters<input name="n" maxlength="16" autocomplete="off" autocapitalize="words" spellcheck="false" enterkeyhint="done"></label><p class="mo-e" role="alert"></p><button class="big">Sew it on</button></form>`;
    const f = $('form'), draw = v => { $('.mo-coat').innerHTML = coat({ name: v, badge: kit.Badges.badge(0, 0, 'small'), sewn: false }); alive(kit, $('.mo-coat')); M.querySelector('.c-name').classList.add('chalked'); }; f.n.value = firstName(); draw(f.n.value); f.n.oninput = () => draw(f.n.value); f.n.focus({ preventScroll: true });
    f.onsubmit = e => { e.preventDefault(); const v = f.n.value.trim().replace(/\s+/g, ' '); if (!v) { $('.mo-e').textContent = 'A coat needs a name. A nickname is fine.'; return f.n.focus(); } save({ name: v }); f.n.blur(); sew(v); };
  }
  async function sew(v) {
    side.innerHTML = '<p class="mo-k">Hold still…</p>'; $('.mo-coat').innerHTML = coat({ name: v, badge: kit.Badges.badge(0, 0, 'small'), sewn: false }); alive(kit, $('.mo-coat')); M.querySelector('.c-name').classList.add('chalked'); await document.fonts?.ready;
    const A = [...M.querySelectorAll('.c-sew tspan')], B = [...M.querySelectorAll('.c-shade tspan')], T = $('.c-sew'), needle = $('.c-needle'); needle.setAttribute('opacity', reduce ? 0 : 1);
    for (let i = 0, at = 0; i < A.length; at += A[i].textContent.length, i++) {
      if (over) return; let p, z; try { p = T.getStartPositionOfChar(at); z = T.getEndPositionOfChar(at); } catch { p = z = { x: 200, y: 170 }; }
      const n = reduce || A[i].textContent === ' ' ? 1 : Math.max(5, 9 - A.length / 4 | 0); for (let k = 1; k <= n; k++) { const u = k / n; needle.setAttribute('transform', `translate(${p.x + (z.x - p.x) * u} ${p.y + (z.y - p.y) * u - (k % 2 ? 20 : 2)})`); A[i].setAttribute('fill-opacity', u); B[i].setAttribute('fill-opacity', u * .6); await wait(44); }
    }
    needle.setAttribute('opacity', 0); if (over) return; M.querySelector('.c-name').classList.remove('chalked'); $('.mo-coat').classList.add('proud'); snd?.roar(1.8); S.flash = 1; S.rain(innerWidth < 700 ? 70 : 150); S.go(u => { S.dim = 1 - u * .3; }, 1200); setTimeout(() => { S.flash = .15; }, 3500);
    side.innerHTML = `<p class="mo-k">Sewn on, and it’s staying on</p><h2>There you go, ${esc(v)}.</h2><p>It’s yours. It hangs on the course page now, and whatever you earn next goes with it.</p><p class="mo-b"><button type="button" class="big">Hang it up</button><button type="button" class="mo-p">Save a picture</button></p>`;
    $('.big').onclick = close; $('.mo-p').onclick = e => picture(kit, e.currentTarget); $('.big').focus({ preventScroll: true });
  }
}

/* ---------- on the course page: the coat on its peg, and the next piece in shadow ---------- */
export function peg(kit, host, again) {
  const got = hasCoat(), name = load().name;
  host.innerHTML = `<div class="peg${got ? '' : ' none'}"><div class="peg-c"></div><div class="peg-t"><h3>${got ? name ? `${kit.esc(name)}’s coat` : 'Your coat is waiting' : 'Your coat'}</h3><p>${got ? name ? 'Eyes Up is sewn on the back. There’s room for four more.' : 'You’ve earned the badge. All it needs is a name on the back.' : 'A proper touchline coat, with the badge on the back and your name above it. You get it at the end of Level 1.'}</p>
  <p class="peg-b">${got ? `<button type="button" data-p="go">${name ? 'Live it again' : 'Put your name on it'}</button>${name ? '<button type="button" data-p="pic">Save a picture</button>' : ''}` : '<a href="/course/level-1-challenge/">Go to the Level 1 challenge</a>'}</p></div>
  <div class="peg-n"><svg viewBox="-60 -66 120 136" aria-hidden="true"><path d="M0 -58C18 -48 36 -48 50 -52V6C50 36 26 54 0 64C-26 54 -50 36 -50 6V-52C-36 -48 -18 -48 0 -58Z"/><text y="16" text-anchor="middle">?</text></svg><h3>Next: ${NEXT[0].toLowerCase()}</h3><p>${NEXT[1]}</p></div></div>`;
  hang(kit, host.querySelector('.peg-c'), got ? {} : { empty: true, badge: '', name: '' });
  host.onclick = e => { const x = e.target.closest('[data-p]'); if (!x) return; if (x.dataset.p === 'pic') picture(kit, x); else again(); };
}
