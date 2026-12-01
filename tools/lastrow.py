"""Build a 'Real move' from Last Row tracking data (Friends of Tracking): real positions for every tracked player,
20 times a second, instead of events plus a modelled shape.

Data: https://github.com/Friends-of-Tracking-Data-FoTD/Last-Row (liverpool_2019.csv: 19 Liverpool goals from 2019,
collected from broadcast video by Ricardo Tavares, @lastrowview). Free to use with credit to the source.
The data includes every player near the ball; the few it leaves out (usually a keeper or a far-side defender)
hold their team's shape, as in tools/realmove.py.

  python3 tools/lastrow.py "Bayern 0 - [1] Liverpool"      prints a summary; used from tools/batch3_real.py
"""
import csv, json, math, os, re, sys
import numpy as np
from scipy.optimize import linear_sum_assignment

CSV = os.environ.get('LASTROW_CSV', '/tmp/lr_data/liverpool_2019.csv')
FPS = 20
DT, BDT = 0.25, 0.1
W, H = 105.0, 68.0
VMAX = 10.5   # m/s, players
# Liverpool shirt numbers in 2019 -> name (names appear only in the text list, never on the pitch)
LIV = {1: 'Alisson', 13: 'Adrián', 66: 'Trent Alexander-Arnold', 4: 'Virgil van Dijk', 32: 'Joël Matip', 12: 'Joe Gomez',
       6: 'Dejan Lovren', 26: 'Andrew Robertson', 3: 'Fabinho', 14: 'Jordan Henderson', 5: 'Georginio Wijnaldum',
       7: 'James Milner', 15: 'Alex Oxlade-Chamberlain', 20: 'Adam Lallana', 8: 'Naby Keïta', 11: 'Mohamed Salah',
       9: 'Roberto Firmino', 10: 'Sadio Mané', 27: 'Divock Origi', 23: 'Xherdan Shaqiri', 18: 'Takumi Minamino'}
# 4-3-3 slots for a team attacking right (x, y in metres), in the site's label order
LAB = ['GK', 'LB', 'CB', 'CB', 'RB', '6', '8', '8', 'LW', '9', 'RW']
SLOT = [(5, 34), (40, 8), (25, 26), (25, 42), (40, 60), (45, 34), (58, 22), (58, 46), (80, 9), (86, 34), (80, 59)]
NUMSLOT = {1: 0, 13: 0, 26: 1, 4: 2, 6: 2, 32: 3, 12: 3, 66: 4, 3: 5, 14: 6, 5: 7, 8: 6, 7: 7, 15: 7, 20: 6,
           10: 8, 9: 9, 27: 9, 11: 10, 23: 10, 18: 9}
OSLOT = [(100, 34), (88, 58), (90, 42), (90, 26), (88, 10), (78, 50), (76, 34), (78, 18), (66, 58), (64, 34), (66, 10)]


def smooth(a, k=5):
    if len(a) < k:
        return a
    pad = np.concatenate([np.repeat(a[:1], k // 2, 0), a, np.repeat(a[-1:], k // 2, 0)])
    ker = np.ones(k) / k
    return np.stack([np.convolve(pad[:, j], ker, 'valid') for j in range(a.shape[1])], 1)


def cap_speed(tr, dt, vmax):
    out = tr.copy()
    for i in range(1, len(out)):
        d = out[i] - out[i - 1]; n = np.hypot(*d)
        if n > vmax * dt:
            out[i] = out[i - 1] + d / n * vmax * dt
    return out


def build(play):
    rows = [r for r in csv.DictReader(open(CSV)) if r['play'] == play]
    if not rows:
        raise SystemExit('no such play: ' + play)
    nF = max(int(r['frame']) for r in rows) + 1
    tr, team, num = {}, {}, {}
    for r in rows:
        pid = 'ball' if r['team'] == '' else r['player']
        tr.setdefault(pid, np.full((nF, 3), np.nan))
        tr[pid][int(r['frame'])] = [float(r['x']), float(r['y']), float(r['z'] or 0)]
        if pid != 'ball':
            team[pid] = r['team']
            if r['player_num']:
                num[pid] = int(float(r['player_num']))
    ball = tr.pop('ball')
    flip = np.nanmean(ball[-5:, 0]) < 50      # the scoring team must attack to the right
    for k, a in list(tr.items()) + [('ball', ball)]:
        x = a[:, 0] / 100 * W; y = (1 - a[:, 1] / 100) * H
        if flip:
            x, y = W - x, H - y
        a[:, 0], a[:, 1] = x, y
    # fill gaps (a player leaving and re-entering the picture) by holding the nearest known position
    for a in list(tr.values()) + [ball]:
        for j in range(3):
            v = a[:, j]; ok = ~np.isnan(v)
            if ok.any():
                a[:, j] = np.interp(np.arange(nF), np.flatnonzero(ok), v[ok])
    att = [p for p in tr if team[p] == 'attack']
    dfn = [p for p in tr if team[p] == 'defense']

    # ---- roles: known shirt numbers first, the rest by where they stand ----
    mean = {p: tr[p][:, :2].mean(0) for p in tr}
    slot_of, used = {}, set()
    for p in att:
        s = NUMSLOT.get(num.get(p))
        if s is not None and s not in used:
            slot_of[p] = s; used.add(s)
    rest = [p for p in att if p not in slot_of]
    free = [s for s in range(11) if s not in used]
    if rest:
        # compare shapes relative to the team's own centre, so a high or deep team still matches
        cx = np.mean([mean[p] for p in att], 0); scx = np.mean([SLOT[s] for s in range(11)], 0)
        C = np.array([[np.hypot(*((mean[p] - cx) - (np.array(SLOT[s]) - scx))) for s in free] for p in rest])
        r_, c_ = linear_sum_assignment(C)
        for i, j in zip(r_, c_):
            slot_of[rest[i]] = free[j]
    # opponents: keeper = the deepest player near his goal, the rest by shape
    oslot = {}
    gk = max(dfn, key=lambda p: mean[p][0])
    if mean[gk][0] > 88:
        oslot[gk] = 0
    rest = [p for p in dfn if p not in oslot]; free = [s for s in range(11) if s not in oslot.values()]
    cx = np.mean([mean[p] for p in rest], 0); scx = np.mean([OSLOT[s] for s in free], 0)
    C = np.array([[np.hypot(*((mean[p] - cx) - (np.array(OSLOT[s]) - scx))) for s in free] for p in rest])
    r_, c_ = linear_sum_assignment(C)
    for i, j in zip(r_, c_):
        oslot[rest[i]] = free[j]

    # ---- smoothed real tracks, resampled ----
    dur = (nF - 1) / FPS
    N = int(round(dur / DT)) + 1
    tF = np.arange(nF) / FPS; tP = np.arange(N) * DT
    res = lambda a: np.stack([np.interp(tP, tF, a[:, j]) for j in range(2)], 1)
    real = {p: res(smooth(tr[p][:, :2], 7)) for p in tr}
    # team centres over time drive the players the data leaves out
    acx = np.mean([real[p] for p in att], 0); dcx = np.mean([real[p] for p in dfn], 0)
    T, O = [None] * 11, [None] * 11
    for p, s in slot_of.items():
        T[s] = real[p]
    for p, s in oslot.items():
        O[s] = real[p]
    sc_att = np.mean([SLOT[s] for s in slot_of.values()], 0)
    for s in range(11):
        if T[s] is None:
            if s == 0:   # our keeper: deep, but follows the back line
                line = np.min(np.stack([T[k][:, 0] for k in (2, 3) if T[k] is not None] or [acx[:, 0] - 25]), 0)
                T[s] = np.stack([np.clip(line - 24, 4, 30), 34 + (acx[:, 1] - 34) * 0.15], 1)
            else:
                off = np.array(SLOT[s]) - sc_att
                T[s] = np.stack([np.clip(acx[:, 0] + off[0], 3, 100), np.clip(34 + off[1] * 1.0 + (acx[:, 1] - 34) * 0.3, 2, 66)], 1)
    so = np.mean([OSLOT[s] for s in oslot.values()], 0)
    for s in range(11):
        if O[s] is None:
            if s == 0:
                O[s] = np.stack([np.full(N, 102.0), 34 + (dcx[:, 1] - 34) * 0.25], 1)
            else:
                off = np.array(OSLOT[s]) - so
                O[s] = np.stack([np.clip(dcx[:, 0] + off[0], 5, 102), np.clip(34 + off[1] + (dcx[:, 1] - 34) * 0.4, 2, 66)], 1)
    T = [cap_speed(a, DT, VMAX) for a in T]; O = [cap_speed(a, DT, VMAX) for a in O]
    P = [[round(float(v), 1) for k in range(11) for v in T[k][i]] + [round(float(v), 1) for k in range(11) for v in O[k][i]] for i in range(N)]

    # ---- ball: real path, at the feet of whoever has it ----
    NB = int(round(dur / BDT)) + 1; tB = np.arange(NB) * BDT
    bs = smooth(ball, 3)
    B = [[round(float(np.interp(t, tF, bs[:, 0])), 2), round(float(np.interp(t, tF, bs[:, 1])), 2),
          round(float(min(1.0, np.interp(t, tF, bs[:, 2]) / 1.5)), 2)] for t in tB]

    # ---- who touched it: the nearest player within 1.6 m while the ball is low ----
    own = []
    for f in range(nF):
        if ball[f, 2] > 0.6:
            own.append(None); continue
        best, bd = None, 1.6
        for p in tr:
            d = math.dist(tr[p][f, :2], ball[f, :2])
            if d < bd:
                best, bd = p, d
        own.append(best)
    runs, cur = [], None
    for f, p in enumerate(own):
        if p is not None and (not runs or runs[-1][0] != p):
            runs.append([p, f, f])
        elif p is not None:
            runs[-1][2] = f
    runs = [r for r in runs if r[2] - r[1] >= 1 or r is runs[-1]]
    nar, touch = [], []
    for i, (p, f0, f1) in enumerate(runs):
        t = round(f1 / FPS, 1)
        if team[p] == 'attack':
            s = slot_of[p]
            last = i == len(runs) - 1 or all(team[q] != 'attack' for q, *_ in runs[i + 1:])
            nar.append([t, 'Shot' if last else 'Pass', s, LIV.get(num.get(p), '')])
            touch.append([round(f0 / FPS, 2), round(f1 / FPS, 2), 2, s])
        elif f1 - f0 >= 3 and not any(team[q] == 'attack' and math.dist(tr[q][f0, :2], ball[f0, :2]) < 1.2 for q in tr):
            nar.append([t, 'Opp', 'touch', ''])
            touch.append([round(f0 / FPS, 2), round(f1 / FPS, 2), 3, oslot[p]])
    shot = next((i for i, n in enumerate(nar) if n[1] == 'Shot'), len(nar) - 1)
    nar = nar[:shot + 1]
    # merge repeats of the same player in a row
    clean = []
    for n in nar:
        if clean and n[1] != 'Opp' and clean[-1][1] != 'Opp' and clean[-1][2] == n[2]:
            clean[-1] = n
        else:
            clean.append(n)
    return {'v': 2, 'labels': LAB, 'dur': round(dur, 2), 'dt': DT, 'P': P, 'bdt': BDT, 'B': B, 'touch': touch,
            's360': False, 'track': True, 'nar': clean, 'opp': next(t.strip() for t in re.sub(r'\[?\d+\]?', '', play).split(' - ') if t.strip() != 'Liverpool'),
            '_tracked': [len(att), len(dfn)]}


if __name__ == '__main__':
    r = build(sys.argv[1])
    print(json.dumps({k: r[k] for k in ('labels', 'dur', 'nar', 'opp', '_tracked')}, ensure_ascii=False, indent=1))
