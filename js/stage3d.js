/* ======================= THE 3D CAMERA, DRAWN WITH THREE.JS (trial) =======================
   Only the drawing lives here. Where everyone is, how they stride and where the camera points all come from engine.js and
   stage.js, exactly as for the canvas version, so the two can be compared move for move. Loaded only when it is needed.
   Units are metres: x along the pitch, y across it (away from the main camera), z up. */
import * as T from './vendor/three.js';
import { clamp, dist, hex, lum, reduce, eIO, rnd } from './util.js';
import { bez, hull, GC, GR, control, circlePts, rect, PITCH_LINES } from './engine.js';

const HAIR = ['#2a1d14', '#15110e', '#4a3322', '#1d1713', '#6b4a2c'];
const colours = {}, col = c => colours[c] || (colours[c] = new T.Color(c));
const dim = (h, k) => { const id = h + k; return colours[id] || (colours[id] = new T.Color(`rgb(${hex(h).map(v => Math.round(v * k)).join()})`)); };
const X0 = -24, X1 = 129, Y0 = -16, Y1 = 84;   /* the grass runs a little past the lines */

export function Scene3(canvas) {
  const R = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
  const S = new T.Scene(); S.background = new T.Color('#07100b');
  const cam = new T.PerspectiveCamera(40, 1, .3, 320); cam.up.set(0, 0, 1);
  S.add(new T.HemisphereLight('#eaf4ee', '#4a7a5a', 2.3));
  const sun = new T.DirectionalLight('#fff6e6', 2.6); sun.position.set(-18, 12, 62); sun.target.position.set(52.5, 34, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 3.5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sun.shadow.intensity = .72;
  Object.assign(sun.shadow.camera, { left: -60, right: 60, top: 64, bottom: -64, near: 10, far: 180 }); S.add(sun, sun.target);

  /* ---------- pitch ---------- */
  const grass = document.createElement('canvas'); grass.width = 2048; grass.height = 1338;
  { const g = grass.getContext('2d'), k = 2048 / (X1 - X0); g.fillStyle = '#1f6939'; g.fillRect(0, 0, 2048, 1338);
    for (let i = -3; i < 13; i++) if (i % 2) { g.fillStyle = '#26743f'; g.fillRect((i * 10.5 - X0) * k, 0, 10.5 * k, 1338); }
    for (let i = 0; i < 26000; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,220,.035)' : 'rgba(0,20,5,.05)'; g.fillRect(rnd(i, 1) * 2048, rnd(i, 2) * 1338, 1 + rnd(i, 3) * 2, 2 + rnd(i, 4) * 5); } }
  const gt = new T.CanvasTexture(grass); gt.colorSpace = T.SRGBColorSpace; gt.anisotropy = Math.min(8, R.capabilities.getMaxAnisotropy());
  const ground = new T.Mesh(new T.PlaneGeometry(X1 - X0, Y1 - Y0), new T.MeshLambertMaterial({ map: gt })); ground.position.set((X0 + X1) / 2, (Y0 + Y1) / 2, 0); ground.receiveShadow = true; S.add(ground);

  /* everything drawn flat on the grass (lines, arrows, cover shadows, rings) goes through one list of triangles */
  function Flat(max, order, lit) {
    const pos = new Float32Array(max * 3), rgba = new Float32Array(max * 4), g = new T.BufferGeometry(); let n = 0;
    const ap = new T.BufferAttribute(pos, 3), ac = new T.BufferAttribute(rgba, 4); ap.setUsage(T.DynamicDrawUsage); ac.setUsage(T.DynamicDrawUsage);
    g.setAttribute('position', ap); g.setAttribute('color', ac);
    const o = { transparent: true, depthWrite: false, vertexColors: true, side: T.DoubleSide }, m = new T.Mesh(g, new T.MeshBasicMaterial(o));
    m.frustumCulled = false; m.renderOrder = order; S.add(m);
    const z = .012 * order, v = (p, c, a) => { if (n >= max) return; pos[n * 3] = p.x; pos[n * 3 + 1] = p.y; pos[n * 3 + 2] = z; rgba[n * 4] = c.r; rgba[n * 4 + 1] = c.g; rgba[n * 4 + 2] = c.b; rgba[n * 4 + 3] = a; n++; };
    const f = {
      begin: () => { n = 0; }, end: () => { g.setDrawRange(0, n); ap.needsUpdate = ac.needsUpdate = true; },
      tri: (a, b, c, k, al, bl = al, cl = al) => { v(a, k, al); v(b, k, bl); v(c, k, cl); },
      fan: (pts, k, al) => { for (let i = 1; i < pts.length - 1; i++) f.tri(pts[0], pts[i], pts[i + 1], k, al); },
      /* a line of even width with mitred joins; dash = [on, off] in metres */
      line: (pts, w, k, al, dash) => {
        const P = pts.filter((p, i) => !i || dist(p, pts[i - 1]) > 1e-3), N = P.length; if (N < 2) return;
        const L = [], shut = dist(P[0], P[N - 1]) < .01;
        for (let i = 0; i < N; i++) {
          const a = i ? P[i - 1] : shut ? P[N - 2] : P[0], b = i < N - 1 ? P[i + 1] : shut ? P[1] : P[N - 1], c = P[i];
          let ux = c.x - a.x, uy = c.y - a.y, vx = b.x - c.x, vy = b.y - c.y; const lu = Math.hypot(ux, uy) || 1, lv = Math.hypot(vx, vy) || 1; ux /= lu; uy /= lu; vx /= lv; vy /= lv;
          if (!i && !shut) { ux = vx; uy = vy; } if (i === N - 1 && !shut) { vx = ux; vy = uy; }
          let mx = -(uy + vy), my = ux + vx; const lm = Math.hypot(mx, my) || 1; mx /= lm; my /= lm;
          const h = w / 2 / Math.max(.45, mx * -uy + my * ux); L.push([{ x: c.x + mx * h, y: c.y + my * h }, { x: c.x - mx * h, y: c.y - my * h }]);
        }
        const mix = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t }); let s = 0;
        for (let i = 1; i < N; i++) {
          const A = L[i - 1], B = L[i], len = dist(P[i - 1], P[i]);
          const quad = (t0, t1) => { const a = mix(A[0], B[0], t0), b = mix(A[1], B[1], t0), c = mix(A[0], B[0], t1), d = mix(A[1], B[1], t1); f.tri(a, b, c, k, al); f.tri(b, d, c, k, al); };
          if (!dash) quad(0, 1); else { const per = dash[0] + dash[1]; for (let q = Math.floor(s / per) * per; q < s + len; q += per) { const t0 = clamp((q - s) / len, 0, 1), t1 = clamp((q + dash[0] - s) / len, 0, 1); if (t1 > t0) quad(t0, t1); } }
          s += len;
        }
      }
    };
    return f;
  }
  const lines = Flat(6000, 1); lines.begin(); PITCH_LINES.slice(0, 9).forEach(p => lines.line(p, .16, col('#ffffff'), .82));
  [[11, 34], [94, 34], [52.5, 34]].forEach(([x, y]) => lines.fan(circlePts(x, y, .2, 0, Math.PI * 2, 12), col('#ffffff'), .82)); lines.end();
  const marks = Flat(24000, 3);

  /* who controls which space, as a soft wash instead of tiles */
  const px = new Uint8Array(GC * GR * 4), sm = new Float32Array(GC * GR), st = new T.DataTexture(px, GC, GR); st.colorSpace = T.SRGBColorSpace; st.magFilter = st.minFilter = T.LinearFilter;
  const wash = new T.Mesh(new T.PlaneGeometry(105, 68), new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false })); wash.position.set(52.5, 34, .008); wash.renderOrder = 0; wash.visible = false; S.add(wash);

  /* ---------- stands: hidden when the camera is standing in them ---------- */
  const M = new T.Matrix4(), Q = new T.Quaternion(), va = new T.Vector3(), vb = new T.Vector3(), vc = new T.Vector3(), up = new T.Vector3(0, 1, 0);
  const stands = [[52.5, 74, 0, 150], [52.5, -6, Math.PI, 150], [113, 34, -Math.PI / 2, 76], [-8, 34, Math.PI / 2, 76]].map(([x, y, a, w], n) => {
    const g = new T.Group(), rake = Math.atan2(17, 32), deck = new T.Mesh(new T.PlaneGeometry(w, 36.2), new T.MeshLambertMaterial({ color: '#131a21' }));
    deck.position.set(0, 16, 8.5 + .9); deck.rotation.x = rake; g.add(deck);
    const wall = new T.Mesh(new T.PlaneGeometry(w, 1), new T.MeshLambertMaterial({ color: '#12352a' })); wall.rotation.x = Math.PI / 2; wall.position.set(0, -.02, .5); g.add(wall);
    const cols = Math.floor(w / 1.25), rows = 12, crowd = new T.InstancedMesh(new T.OctahedronGeometry(.27, 1), new T.MeshLambertMaterial(), cols * rows), heads = new T.InstancedMesh(new T.OctahedronGeometry(.15, 1), new T.MeshLambertMaterial(), cols * rows); let k = 0;
    const faces = ['#6d5747', '#5c483a', '#453529'].map(c => new T.Color(c)), tones = ['#43222a', '#454d55', '#284838', '#2b3540', '#222b33', '#352e2a'].map(c => new T.Color(c));
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const yy = 1.4 + r * 2.5, u = rnd(c + n * 200, r); const xx = (c - cols / 2 + .5) * 1.25 + (r % 2) * .6 + rnd(r, c) * .3, zz = yy / 32 * 17 + 1.35; M.makeScale(1, .8, 1.35); M.setPosition(xx, yy, zz); crowd.setMatrixAt(k, M); M.makeScale(1, 1, 1.1); M.setPosition(xx, yy, zz + .46); heads.setMatrixAt(k, M); heads.setColorAt(k, faces[Math.floor(rnd(r, c + 7) * 3)]); crowd.setColorAt(k++, tones[Math.floor(u * 6)]); }
    g.add(crowd, heads); g.position.set(x, y, 0); g.rotation.z = a; S.add(g);
    return { g, seen: c => n === 0 ? c.y < 74 : n === 1 ? c.y > -6 : n === 2 ? c.x < 113 : c.x > -8 };
  });

  /* ---------- goals ---------- */
  const post = new T.MeshLambertMaterial({ color: '#ffffff', emissive: '#555555' }), YA = 30.34, YB = 37.66;
  const bar = (a, b, r) => { const m = new T.Mesh(new T.CylinderGeometry(r, r, 1, 10), post); va.set(...a); vb.set(...b); m.position.copy(va).add(vb).multiplyScalar(.5); vc.copy(vb).sub(va); m.scale.y = vc.length(); m.quaternion.setFromUnitVectors(up, vc.normalize()); m.castShadow = true; S.add(m); };
  const nets = [[0, -1], [105, 1]].map(([gx, d]) => {
    const back = gx + d * 2; bar([gx, YA, 0], [gx, YA, 2.5], .07); bar([gx, YB, 0], [gx, YB, 2.5], .07); bar([gx, YA - .07, 2.44], [gx, YB + .07, 2.44], .07);
    const seg = [], add = (a, b) => seg.push(...a, ...b), ny = 24, nz = 7, bz = k => k * 2 / nz;
    /* the back can move, so its points are remembered by where they sit */
    for (let j = 0; j <= ny; j++) for (let k = 0; k <= nz; k++) { const y = YA + j * 7.32 / ny; if (k < nz) add([back, y, bz(k)], [back, y, bz(k + 1)]); if (j < ny) add([back, y, bz(k)], [back, y + 7.32 / ny, bz(k)]); }
    const nBack = seg.length;
    for (let j = 0; j <= ny; j++) { const y = YA + j * 7.32 / ny; add([gx, y, 2.44], [back, y, 2]); }
    for (let k = 1; k < 7; k++) { const u = k / 7, x = gx + d * 2 * u, z = 2.44 - .44 * u; add([x, YA, z], [x, YB, z]); [YA, YB].forEach(y => add([x, y, 0], [x, y, z])); }
    for (let k = 0; k <= nz; k++) [YA, YB].forEach(y => add([gx, y, bz(k)], [back, y, bz(k)]));
    const rest = new Float32Array(seg), g = new T.BufferGeometry(), at = new T.BufferAttribute(rest.slice(), 3); g.setAttribute('position', at);
    const m = new T.LineSegments(g, new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: .3, depthWrite: false })); m.frustumCulled = false; m.renderOrder = 4; S.add(m);
    let moved = false;
    return { gx, ripple: nt => { if (!nt && !moved) return; moved = !!nt; for (let i = 0; i < nBack; i += 3) { const dd = nt ? Math.hypot(rest[i + 1] - nt.y, rest[i + 2] - nt.z) : 0; at.array[i] = rest[i] + (nt ? d * nt.amp * Math.exp(-dd * dd / 5) * Math.cos(nt.age / 75 - dd * .9) : 0); } at.needsUpdate = true; } };
  });

  /* ---------- people ---------- */
  const bag = (geo, max) => { const m = new T.InstancedMesh(geo, new T.MeshLambertMaterial(), max); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; m.instanceMatrix.setUsage(T.DynamicDrawUsage); m.setColorAt(0, col('#ffffff')); S.add(m); let n = 0; return { begin: () => { n = 0; }, put: c => { if (n >= max) return; m.setMatrixAt(n, M); m.setColorAt(n++, c); }, end: () => { m.count = n; m.instanceMatrix.needsUpdate = m.instanceColor.needsUpdate = true; } }; };
  const tube = bag(new T.CylinderGeometry(1, 1, 1, 12, 1, true), 420), orb = bag(new T.SphereGeometry(1, 16, 12), 620), chest = bag(new T.CylinderGeometry(1, .82, 1, 18, 1, false), 24);
  /* a marker is one turned piece, like a counter on a tactics table */
  const peg = bag(new T.LatheGeometry([[0, 0], [.33, 0], [.4, .05], [.43, .14], [.43, 1.12], [.41, 1.27], [.34, 1.4], [.22, 1.48], [0, 1.51]].map(p => new T.Vector2(...p)), 22).rotateX(Math.PI / 2), 24);
  const bags = [tube, orb, chest, peg];
  const limb = (a, b, r, c, cap = 3) => { va.set(...a); vb.set(...b); vc.copy(vb).sub(va); const l = vc.length() || 1e-4; Q.setFromUnitVectors(up, vc.divideScalar(l)); va.add(vb).multiplyScalar(.5); vb.set(r, l, r); M.compose(va, Q, vb); tube.put(c); if (cap & 1) ball(a, r, c); if (cap & 2) ball(b, r, c); };
  const ball = (p, r, c) => { M.makeScale(r, r, r); M.setPosition(...p); orb.put(c); };
  const fv = new T.Vector3(), sv = new T.Vector3(), uv = new T.Vector3();
  function marker(q, k, c, skin) {
    const f = k.f || 0, tip = k.amp * .17 * k.back; uv.set(Math.cos(f) * tip, Math.sin(f) * tip, 1).normalize(); fv.set(Math.cos(f), Math.sin(f), 0); sv.crossVectors(uv, fv).normalize(); fv.crossVectors(sv, uv);
    M.makeBasis(fv, sv, uv); M.setPosition(q.x, q.y, 0); peg.put(c); ball([q.x + uv.x * 1.78, q.y + uv.y * 1.78, uv.z * 1.78], .31, skin);
    marks.line(circlePts(q.x, q.y, 1.3, f - .6, f + .6, 10), .13, col('#ffffff'), .6);
  }
  function figure(q, k, i, mine, c, skin, K) {
    const s = K ? 1.03 : 1.36, amp = k.amp, ph = k.ph, f = k.f || 0, dv = K && K.dive && K.dive.i === i && !K.dive.mine === !mine ? K.dive : null, face = dv ? dv.f : f, cf = Math.cos(face), sf = Math.sin(face), tilt = dv ? dv.a : 0, ct = Math.cos(tilt), sn = Math.sin(tilt), ox = q.x + (dv ? dv.x : 0), oy = q.y + (dv ? dv.y : 0);
    const J = (a, b, z) => { a *= s; b *= s; z *= s; const b2 = b * ct + z * sn, z2 = Math.max(.03, z * ct - b * sn); return [ox + cf * a - sf * b2, oy + sf * a + cf * b2, z2]; };
    const lean = amp * .2 * k.back, bob = amp * .05 * Math.abs(Math.cos(ph)), hz = .9 - amp * .05 + bob, top = 1.42 + bob;
    let sw = null; const km = K ? (K.who === i && mine && !K.head ? K.kick : null) : k.kick; if (km !== null && km !== undefined && km < 380) { const t = Math.max(km, -260); sw = t > 0 ? -1.05 * clamp(1 - t / 380, 0, 1) : -1.05 + 2.1 * eIO(clamp(-t / 150, 0, 1)) - clamp((-t - 150) / 110, 0, 1) * .9; }
    const hx = typeof c === 'string' ? c : '#ffffff', kit = col(hx), short = dim(hx, lum(hx) > .6 ? .78 : .62), sk = col(skin), boot = col('#15191c'), mid = (a, b, u) => a.map((v, n) => v + (b[n] - v) * u);
    [1, -1].forEach(d => {
      const o = ph + (d > 0 ? 0 : Math.PI); let th = amp * .82 * Math.sin(o) + (amp < .15 ? .06 * d : 0), bd = .12 + amp * 1.35 * Math.max(0, Math.cos(o) * .8 + .2); if (sw !== null && d > 0) { th = sw; bd = sw < 0 ? .9 * -sw : .1; }
      const kx = .46 * Math.sin(th), kz = hz - .46 * Math.cos(th), ax = kx + .46 * Math.sin(th - bd), az = Math.max(.07, kz - .46 * Math.cos(th - bd)), fl = th - bd;
      const H = J(0, .1 * d, hz), N = J(kx, .115 * d, kz), A = J(ax, .115 * d, az), toe = J(ax + .17 * Math.cos(fl), .125 * d, Math.max(.05, az - .03 + .17 * Math.sin(fl)));
      limb(H, mid(H, N, .72), .125 * s, short, 1); limb(mid(H, N, .6), N, .082 * s, sk, 2); limb(N, mid(N, A, .22), .07 * s, sk, 0); limb(mid(N, A, .2), A, .066 * s, kit, 3); limb(A, toe, .055 * s, boot, 3);
      const sh = J(lean * .9, .2 * d, top - .03); let el, ha;
      if (dv) { el = J(.1, .25 * d - dv.up * .1, top + .3 * dv.up); ha = J(.12, .16 * d, top + .62 * dv.up); }
      else { const t2 = -amp * .9 * Math.sin(o), ex = lean * .9 + .27 * Math.sin(t2), ez = top - .03 - .28 * Math.cos(t2), bend = t2 + .3 + amp * 1.1; el = J(ex, .27 * d, ez); ha = J(ex + .24 * Math.sin(bend), .24 * d, ez - .25 * Math.cos(bend)); }
      limb(sh, mid(sh, el, .8), .073 * s, kit, 1); limb(mid(sh, el, .7), el, .05 * s, sk, 2); limb(el, ha, .044 * s, sk, 0); ball(ha, .055 * s, sk);
    });
    const lo = J(0, 0, hz), hi = J(lean, 0, top); uv.set(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]); const h = uv.length(); uv.divideScalar(h);
    sv.set(-sf * ct, cf * ct, -sn); fv.crossVectors(sv, uv).normalize(); sv.crossVectors(uv, fv);
    /* shorts, chest and shoulders: ovals, wider than they are deep */
    const slab = (p, a, b, z, k2, into) => { M.makeBasis(va.copy(fv).multiplyScalar(a * s), vb.copy(sv).multiplyScalar(b * s), vc.copy(uv).multiplyScalar(z)); M.setPosition(...p); into(k2); };
    slab(mid(lo, hi, .02), .135, .2, .15 * s, short, c2 => orb.put(c2));
    { const a = .13 * s, b = .2 * s; M.makeBasis(va.copy(sv).multiplyScalar(b), vb.copy(uv).multiplyScalar(h * .86), vc.copy(fv).multiplyScalar(a)); M.setPosition(...mid(lo, hi, .53)); chest.put(kit); }
    slab(mid(lo, hi, .95), .13, .2, .085 * s, kit, c2 => orb.put(c2));
    const nk = J(lean * 1.1, 0, top + .13), hd = J(lean * 1.25 + .03, 0, 1.73 + bob); limb(hi, nk, .055 * s, sk, 0);
    slab(hd, .115, .1, .14 * s, sk, c2 => orb.put(c2)); slab(J(lean * 1.25 - .005, 0, 1.768 + bob), .12, .108, .115 * s, col(HAIR[(i * 7 + (mine ? 0 : 3)) % HAIR.length]), c2 => orb.put(c2));
  }

  /* ---------- ball ---------- */
  const bt = document.createElement('canvas'); bt.width = 256; bt.height = 128;
  { const g = bt.getContext('2d'); g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#20262b'; [[20, 40], [72, 40], [123, 40], [174, 40], [225, 40], [46, 88], [97, 88], [148, 88], [199, 88], [250, 88], [-6, 88]].forEach(([x, y]) => { g.beginPath(); for (let k = 0; k < 5; k++) g.lineTo(x + 12 * Math.sin(k * 1.257), y - 10 * Math.cos(k * 1.257)); g.fill(); }); g.fillRect(0, 0, 256, 7); g.fillRect(0, 121, 256, 7); }
  const bx = new T.CanvasTexture(bt); bx.colorSpace = T.SRGBColorSpace;
  const foot = new T.Mesh(new T.SphereGeometry(1, 20, 14), new T.MeshLambertMaterial({ map: bx, emissive: '#3a3a3a' })); foot.castShadow = true; S.add(foot);
  let lx = null, ly = 0, tick = 0, w0 = 0, h0 = 0;

  function arrow(a, u, al) {
    if (dist(a.a, a.z) < 3.6 || u <= 0 || al <= 0) return;
    const n = 26, pts = Array.from({ length: n + 1 }, (_, k) => bez(a.a, a.c, a.z, u * k / n)), c = col(a.kind === 'run' ? '#8ff0b4' : a.kind === 'pass' ? '#ffffff' : a.kind === 'orun' ? '#c9d3cd' : '#ff5a4f'), w = a.kind === 'pass' ? .2 : .27;
    const e = pts[n], q = pts[n - 3], ang = Math.atan2(e.y - q.y, e.x - q.x), h = Math.min(1.7, dist(pts[0], e) * .4), body = pts.slice(0, n);
    const at = (r, t) => ({ x: e.x + Math.cos(ang + t) * r, y: e.y + Math.sin(ang + t) * r });
    marks.line(pts, w * 3.6, c, .1 * al); marks.line(body, w, c, .95 * al, a.kind === 'pass' ? [1.15, .7] : null);
    if (h > .3) { marks.line([at(h, Math.PI - .5), e, at(h, Math.PI + .5)], w * 1.1, c, .95 * al); }
  }

  const api = {
    /* C, aim: camera and what it looks at; fov in degrees; the rest is the stage's own state */
    draw({ X, F, K, C, aim, fov, now, K22, kb, models, w, h }) {
      if (w !== w0 || h !== h0) { R.setSize(w, h, false); w0 = w; h0 = h; cam.aspect = w / h; }
      cam.fov = fov; cam.position.set(C.x, C.y, C.z); cam.lookAt(aim.x, aim.y, aim.z); cam.updateProjectionMatrix();
      stands.forEach(s => { s.g.visible = s.seen(C); });
      const dc = K ? {} : X.decor, p = (now - X.t0) / (X.info.T || 1500), mint = col('#8ff0b4'), white = col('#ffffff');
      bags.forEach(b => b.begin()); marks.begin();
      (dc.zones || []).forEach(([x, y, a, b]) => { const r = rect(x, y, a, b).slice(0, 4); marks.fan(r, mint, .12); marks.line([...r, r[0]], .16, mint, .8, [1, .75]); });
      const defT = dc.side === 'def' ? F.T : F.O;
      if (!K && X.shadow && defT) defT.forEach((q, i) => {
        const dB = dist(q, F.B), al = Math.min(clamp((27 - dB) / 7, 0, 1), clamp((dB - .8) / 1.6, 0, 1)); if (!i || al <= 0) return;
        const ang = Math.atan2(q.y - F.B.y, q.x - F.B.x), at = t => ({ x: q.x + Math.cos(ang + t) * 13, y: q.y + Math.sin(ang + t) * 13 });
        for (let k = 0; k < 6; k++) marks.tri(q, at(-.36 + k * .12), at(-.24 + k * .12), white, .3 * al, 0, 0);
      });
      if ((dc.rest || []).length >= 3) marks.fan(hull(dc.rest.map(i => F.T[i])), mint, .13);
      if (!K && X.trail && X.trail.length > 1) marks.line(X.trail, .16, white, .7, [1, .7]);
      if (!K && X.old && !reduce) { const al = 1 - (now - X.old.t) / 420; if (al > 0) X.old.arrows.forEach(a => arrow(a, 1, al * .7)); else X.old = null; }
      (dc.arrows || []).forEach(a => { const pass = a.kind === 'pass', s = pass ? X.info.passFrac || 0 : 0, u = clamp((p - s) / (pass ? Math.max(.12, X.info.passDur || .5) : .6), 0, 1); arrow(a, reduce ? 1 : pass ? u * (1.28 - .28 * u) : eIO(u), 1); });
      (dc.spot || []).forEach(i => { const q = F.T[i]; if (!q) return; const u = reduce ? 1 : clamp(p / .6, 0, 1); if (u > 0) { const r = circlePts(q.x, q.y, 2.3, -1.2, -1.2 + Math.PI * 2 * u, 40); marks.line(r, .7, mint, .14); marks.line(r, .2, mint, .95); } });
      (dc.float || []).forEach(i => { const q = F.T[i]; if (q) marks.line(circlePts(q.x, q.y, 2.3), .14, mint, .8, [.8, .6]); });
      const kit = X.team.kit, put = (q, i, mine) => { const c = mine ? (i ? kit : X.team.gk) : (i ? X.team.opp3 : '#f2c300'), k = K22[mine ? i : i + 11], skin = mine ? '#e9bd9a' : '#d3a985'; models ? figure(q, k, i, mine, c, skin, K) : marker(q, k, col(c), col(skin)); };
      F.T.forEach((q, i) => put(q, i, true)); (F.O || []).forEach((q, i) => put(q, i, false));
      marks.end(); bags.forEach(b => b.end());
      wash.visible = !!(X.space && F.O && !K);
      if (wash.visible && tick++ % 3 === 0) {
        const g = control(F.T, F.O), light = lum(kit) > .6, k = light ? [120, 170, 255] : hex(kit);
        /* soften it twice, so the edge reads as a front and not as squares */
        for (let k2 = 0; k2 < 2; k2++) { sm.set(g); for (let y = 0; y < GR; y++) for (let x = 0; x < GC; x++) { let t = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) t += sm[clamp(y + b, 0, GR - 1) * GC + clamp(x + a, 0, GC - 1)]; g[y * GC + x] = t / 9; } }
        for (let n = 0; n < g.length; n++) { const v = g[n], a = Math.abs(v - .5) * 2, m = v > .5; px[n * 4] = m ? k[0] : 240; px[n * 4 + 1] = m ? k[1] : 244; px[n * 4 + 2] = m ? k[2] : 248; px[n * 4 + 3] = a * (m ? 125 : 66); } st.needsUpdate = true;
      }
      nets.forEach(n => n.ripple(K && K.net && K.net.gx === n.gx ? K.net : null));
      const B = K ? K.ball : { x: F.B.x, y: F.B.y, z: .11 + F.lift * 5 }, r = K ? .13 : .24; foot.scale.setScalar(r); foot.position.set(B.x, B.y, B.z - .11 + r);
      if (lx !== null) { const dx = B.x - lx, dy = B.y - ly, d = Math.hypot(dx, dy); if (d > .001 && d < 4) { va.set(-dy / d, dx / d, 0); Q.setFromAxisAngle(va, d / r * .45); foot.quaternion.premultiply(Q); } } lx = B.x; ly = B.y;
      R.render(S, cam);
    },
    dispose: () => R.dispose()
  };
  return api;
}
