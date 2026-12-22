/* The course's scene model, shared by the page (course.js) and the build check (tools/build_course.mjs).

   A scene is 22 positions and a ball. Your team (T) attacks to the right, the opponent (O) to the left. What happens after a
   choice is a list of steps, one string each:
     "b>7"        pass along the ground to your player 7        "b>o3"  the ball goes to opponent 3
     "B>9"        the same pass, but lofted                      "b>92,30"  into space
     "s>105,33"   a shot                                         "7:80,20"  your player 7 moves     "o3:70,22"  opponent 3 moves
     "| text"     the caption
   Players nobody mentions hold their place, except that the side without the ball slides a little with it. */
const lim = (v, a, b) => Math.max(a, Math.min(b, v));
export const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const pt = s => s.split(',').map(Number);

export function parseStep(str) {
  const [head, ...cap] = str.split('|'), s = { t: {}, o: {}, cap: cap.join('|').trim(), ball: null };
  head.trim().split(/\s+/).filter(Boolean).forEach(tok => {
    let m;
    if ((m = tok.match(/^([bBs])>(.+)$/))) {
      const to = m[2]; s.ball = { kind: m[1] === 's' ? 'shot' : m[1] === 'B' ? 'loft' : 'pass' };
      if (/^o?\d+$/.test(to)) s.ball.to = to; else s.ball.at = pt(to);
    } else if ((m = tok.match(/^(o?)(\d+):(.+)$/))) s[m[1] || 't'][+m[2]] = pt(m[3]);
    else throw new Error('step token ' + tok);
  });
  return s;
}
export const sideOf = h => h == null ? null : String(h)[0] === 'o' ? 'O' : 'T';
export const posOf = (st, h) => sideOf(h) === 'O' ? st.O[+h.slice(1)] : st.T[+h];

export const start = sc => { const st = { T: sc.T, O: sc.O, hold: sc.ball == null ? null : String(sc.ball), still: !!sc.view }; st.B = Array.isArray(sc.ball) ? sc.ball : posOf(st, st.hold); if (Array.isArray(sc.ball)) st.hold = null; return st; };

/* the state after one step, with the arrows that show what moved */
export function next(st, str) {
  const s = parseStep(str), T = st.T.map((p, i) => s.t[i] || p), O = st.O.map((p, i) => s.o[i] || p), n = { T, O, hold: st.hold, cap: s.cap, ball: s.ball, still: st.still };
  if (s.ball) { if (s.ball.to != null) { n.hold = s.ball.to; n.B = posOf(n, n.hold); } else { n.hold = null; n.B = s.ball.at; } }
  else n.B = st.hold != null ? posOf(n, st.hold) : st.B;
  /* the defending side slides with the ball, except at a corner, where everyone has a place */
  const def = sideOf(st.hold) === 'T' ? 'O' : sideOf(st.hold) === 'O' ? 'T' : null;
  if (def && !st.still) { const dy = lim((n.B[1] - st.B[1]) * .2, -4, 4), dx = lim((n.B[0] - st.B[0]) * .1, -2, 2), own = def === 'O' ? s.o : s.t;
    n[def] = n[def].map((p, i) => !i || own[i] || n.hold === (def === 'O' ? 'o' + i : String(i)) ? p : [lim(p[0] + dx, 1, 104), lim(p[1] + dy, 2, 66)]); }
  n.arrows = [];
  if (s.ball) n.arrows.push([...st.B, ...n.B, s.ball.kind === 'shot' ? 'shot' : 'pass']);
  for (const i in s.t) if (gap(st.T[i], T[i]) > 3) n.arrows.push([...st.T[i], ...T[i], 'run']);
  for (const i in s.o) if (gap(st.O[i], O[i]) > 3) n.arrows.push([...st.O[i], ...O[i], 'press']);
  let far = 0; [['T', st.T], ['O', st.O]].forEach(([k, a]) => a.forEach((p, i) => { far = Math.max(far, gap(p, n[k][i])); }));
  n.ms = lim(Math.max(650 + gap(st.B, n.B) * 22, 500 + far * 95), 900, 2100);
  return n;
}
export const run = (sc, steps, from) => { const out = [from || start(sc)]; (steps || []).forEach(s => out.push(next(out[out.length - 1], s))); return out; };
/* where the question is asked: after the lead-in, if there is one */
export const frozen = sc => { const l = run(sc, sc.lead); return l[l.length - 1]; };
/* a placed player: which of the marked spots did he end up in? */
export const spotFor = (pl, p) => pl.spots.map(s => ({ s, d: gap(s.at, p) / s.r })).filter(x => x.d <= 1).sort((a, b) => a.d - b.d).map(x => x.s)[0] || null;
