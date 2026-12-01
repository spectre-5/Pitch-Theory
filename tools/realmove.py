"""Build a 'Real move' replay from StatsBomb open data.

Usage:
  python3 tools/realmove.py MATCH_ID "Team name" GOAL_NUMBER [MAX_SECONDS] > move.json

The output has the shape the site expects in data/site.json under RP[manager]:
  {"v": 2, "labels": [11 role labels], "dur": s, "dt": 0.25, "P": [[team22 + opp22] per frame],
   "bdt": 0.1, "B": [[x, y, lift] per ball frame], "touch": [[t0, t1, side, idx]], "s360": bool,
   "nar": [[t, type, idx, name], ...]}
Coordinates are metres on a 105 x 68 pitch, with the chosen team attacking to the right.

Every player on the ball comes from the events (who touched it, where and when). Where StatsBomb 360 freeze-frames
exist, every visible player's position at each event comes from them too. Anyone the data doesn't place holds his
team's shape around the ball (a calm block model), and is blended smoothly into and out of each real position.
StatsBomb open data: https://github.com/statsbomb/open-data (non-commercial use, credit StatsBomb).
"""
import json, math, os, sys, urllib.request
import numpy as np
from scipy.optimize import linear_sum_assignment

BASE = 'https://raw.githubusercontent.com/statsbomb/open-data/master/data'
CACHE = '/tmp/sb'

POS = {  # StatsBomb position -> (label, default x, default y) in StatsBomb coords for a team attacking right
    'Goalkeeper': ('GK', 6, 40),
    'Left Back': ('LB', 32, 10), 'Left Wing Back': ('LWB', 48, 8),
    'Left Center Back': ('CB', 26, 28), 'Center Back': ('CB', 25, 40), 'Right Center Back': ('CB', 26, 52),
    'Right Back': ('RB', 32, 70), 'Right Wing Back': ('RWB', 48, 72),
    'Left Defensive Midfield': ('6', 42, 32), 'Center Defensive Midfield': ('6', 42, 40), 'Right Defensive Midfield': ('6', 42, 48),
    'Left Center Midfield': ('8', 55, 28), 'Center Midfield': ('8', 55, 40), 'Right Center Midfield': ('8', 55, 52),
    'Left Midfield': ('LM', 60, 10), 'Right Midfield': ('RM', 60, 70),
    'Left Attacking Midfield': ('10', 72, 28), 'Center Attacking Midfield': ('10', 72, 40), 'Right Attacking Midfield': ('10', 72, 52),
    'Left Wing': ('LW', 82, 10), 'Right Wing': ('RW', 82, 70),
    'Left Center Forward': ('9', 90, 32), 'Center Forward': ('9', 92, 40), 'Right Center Forward': ('9', 90, 48), 'Secondary Striker': ('9', 84, 40),
}
ORDER = list(POS)  # GK first, then roughly back to front, left to right


def load(kind, mid):
    os.makedirs(CACHE, exist_ok=True)
    path = f'{CACHE}/{kind}_{mid}.json'
    if not os.path.exists(path):
        urllib.request.urlretrieve(f'{BASE}/{kind}/{mid}.json', path)
    return json.load(open(path))


def secs(ts):
    h, m, s = ts.split(':')
    return int(h) * 3600 + int(m) * 60 + float(s)


def to_m(loc, flip):
    x, y = loc[0], loc[1]
    if flip:
        x, y = 120 - x, 80 - y
    return [round(x * 105 / 120, 2), round(y * 68 / 80, 2)]


def on_pitch(events, team, upto_index):
    """player id -> StatsBomb position name for `team` at event index `upto_index`."""
    pos = {}
    for e in events:
        if e['index'] > upto_index:
            break
        if e['team']['name'] != team:
            continue
        t = e['type']['name']
        if t in ('Starting XI', 'Tactical Shift'):
            pos = {p['player']['id']: p['position']['name'] for p in e['tactics']['lineup']}
        elif t == 'Substitution' and e['player']['id'] in pos:
            pos[e['substitution']['replacement']['id']] = pos.pop(e['player']['id'])
    return pos



VMAX_BALL = 27.0     # m/s, about a hard shot (a pass starts a little faster and slows)
VMAX_RUN = 9.0       # m/s off the ball
VMAX_ON = 9.8        # m/s for players who touch the ball in the move
DT = 0.05            # internal grid
OUT_DT, BALL_DT = 0.25, 0.1
TOUCH = {'Pass', 'Ball Receipt*', 'Carry', 'Shot', 'Dribble', 'Ball Recovery', 'Interception', 'Clearance', 'Block',
         'Goal Keeper', 'Miscontrol', 'Dispossessed', 'Shield', '50/50', 'Foul Won', 'Error'}
GK_TOUCH = {'Shot Saved', 'Punch', 'Collected', 'Smother', 'Keeper Sweeper', 'Shot Saved Off T', 'Shot Saved To Post', 'Saved To Post'}
OPP_SAY = {'Pass': 'pass', 'Miscontrol': 'miscontrol', 'Goal Keeper': 'save', 'Ball Recovery': 'wins it', 'Interception': 'intercepts', 'Clearance': 'clears', 'Dispossessed': 'loses it', 'Block': 'block'}
KEYONLY = {'Pressure', 'Duel', 'Dribbled Past', 'Foul Committed'}


def load_360(mid):
    path = f'{CACHE}/three_{mid}.json'
    if not os.path.exists(path):
        try:
            urllib.request.urlretrieve(f'{BASE}/three-sixty/{mid}.json', path)
        except Exception:
            return {}
    return {f['event_uuid']: f['freeze_frame'] for f in json.load(open(path))}


def sstep(u):
    u = min(1.0, max(0.0, u))
    return u * u * (3 - 2 * u)


def build(match_id, team, goal_no=1, max_len=30.0, lead=1.0):
    ev = sorted(load('events', match_id), key=lambda e: e['index'])
    lineups = load('lineups', match_id)
    ff = load_360(match_id)
    nick = {p['player_id']: (p.get('player_nickname') or p['player_name']) for t in lineups for p in t['lineup']}
    opp = next(t for t in {e['team']['name'] for e in ev} if t != team)
    goals = [e for e in ev if e['type']['name'] == 'Shot' and e['team']['name'] == team and e['shot']['outcome']['name'] == 'Goal']
    g = goals[goal_no - 1]
    period, poss, tg = g['period'], g['possession'], secs(g['timestamp'])
    seq = [e for e in ev if e['period'] == period and e['possession'] == poss and 'location' in e
           and tg - max_len <= secs(e['timestamp']) <= tg + 3]
    t0 = secs(seq[0]['timestamp']) - lead

    # who is on the pitch, in role order (GK first)
    ids, pos = {}, {}
    for side, name in ((0, team), (1, opp)):
        p = on_pitch(ev, name, g['index'])
        ids[side] = sorted(p, key=lambda pid: (ORDER.index(p[pid]) if p[pid] in ORDER else 99))
        pos.update(p)
    slot = {pid: (s, i) for s in (0, 1) for i, pid in enumerate(ids[s])}

    # ---- events in our frame (team attacks right), retimed so the ball never beats 30 m/s ----
    E = []
    for e in seq:
        flip = e['team']['name'] != team
        typ = e['type']['name']
        pid = e.get('player', {}).get('id')
        if pid not in slot:
            continue
        if typ == 'Ball Receipt*' and e.get('ball_receipt', {}).get('outcome', {}).get('name') == 'Incomplete':
            continue   # the pass never reached him
        if typ == 'Goal Keeper' and e['goalkeeper'].get('type', {}).get('name') not in GK_TOUCH:
            continue   # 'Goal Conceded', 'Shot Faced': he never touched it
        if secs(e['timestamp']) > tg + 1e-6 and e is not g:
            continue   # nothing after the goal
        x = {'t': secs(e['timestamp']) - t0, 'typ': typ, 'pid': pid, 'loc': to_m(e['location'], flip),
             'dur': float(e.get('duration') or 0), 'end': None, 'high': False, 'ff': None, 'goal': e is g}
        for k in ('pass', 'carry', 'shot'):
            if k in e and 'end_location' in e[k]:
                x['end'] = to_m(e[k]['end_location'], flip)
                x['kind'] = k
                if k == 'pass':
                    x['high'] = e['pass'].get('height', {}).get('name') == 'High Pass'
        if e['id'] in ff:
            x['ff'] = []
            for q in ff[e['id']]:
                mine = q['teammate'] != flip   # teammate of the event's team, seen from our side
                x['ff'].append((0 if mine else 1, to_m(q['location'], flip), q.get('actor'), q.get('keeper')))
        E.append(x)
    E.sort(key=lambda x: x['t'])

    # ball keypoints: (t, pos, owner pid or None)
    def ball_points(E):
        pts = []
        tt = [x for x in E if x['typ'] in TOUCH]
        for n_, x in enumerate(tt):
            pts.append([x['t'], x['loc'], x['pid'], x])
            if x['end'] is not None:
                te = x['t'] + max(x['dur'], 0.25)
                nxt = next((y['t'] for y in tt[n_ + 1:] if y['t'] > x['t'] + 1e-6 and y is not x), None)
                if x['kind'] == 'carry':
                    pts.append([min(te, nxt) if nxt is not None else te, x['end'], x['pid'], x])
                elif nxt is None or nxt > te + 1e-6:
                    pts.append([te, x['end'], None, x])   # the ball's own end point only if nobody touches it first
        pts.sort(key=lambda p: p[0])
        return pts
    pts = ball_points(E)
    shift_at = []
    for a, b in zip(pts, pts[1:]):
        need = math.dist(a[1], b[1]) / VMAX_BALL
        if b[0] - a[0] < need:
            shift_at.append((b[0], need - (b[0] - a[0]), b[3]))
    if shift_at:
        for x in E:
            add = sum(d for at, d, ex in shift_at if x['t'] > at - 1e-9 or x is ex)
            x['t'] += add
        pts = ball_points(E)
        # one more pass catches equal-time pairs that the shift moved together
        acc = 0
        for k in range(1, len(pts)):
            pts[k][0] += acc
            need = math.dist(pts[k - 1][1], pts[k][1]) / VMAX_BALL
            if pts[k][0] - pts[k - 1][0] < need:
                acc += need - (pts[k][0] - pts[k - 1][0]); pts[k][0] = pts[k - 1][0] + need
    shot = next(x for x in E if x['goal'])
    dur = max(p[0] for p in pts) + 1.2
    N = int(round(dur / DT)) + 1
    T = np.arange(N) * DT

    # held intervals: consecutive ball points with the same owner
    touch = []
    for a, b in zip(pts, pts[1:]):
        if a[2] is not None and a[2] == b[2]:
            touch.append([a[0], b[0], a[2]])
    for p in pts:
        if p[2] is not None and not any(t0_ <= p[0] <= t1_ and o == p[2] for t0_, t1_, o in touch):
            touch.append([p[0], p[0], p[2]])
    touch.sort()

    # ---- smoothed ball for the team shapes ----
    bx = np.interp(T, [p[0] for p in pts], [p[1][0] for p in pts])
    by = np.interp(T, [p[0] for p in pts], [p[1][1] for p in pts])
    sx, sy = bx.copy(), by.copy()
    # a team shifts as a unit at a jog or a run, not at the speed of a pass
    a = 1 - math.exp(-DT / 0.8)
    for k in range(1, N):
        sx[k] = sx[k - 1] + np.clip((bx[k] - sx[k - 1]) * a, -5.0 * DT, 5.0 * DT)
        sy[k] = sy[k - 1] + np.clip((by[k] - sy[k - 1]) * a, -4.0 * DT, 4.0 * DT)

    # ---- calm team-shape model ----
    def role_base(pid, side):
        d = POS.get(pos[pid], ('', 60, 40))
        return to_m(d[1:], side == 1)
    base = {pid: role_base(pid, s) for s in (0, 1) for pid in ids[s]}
    # personalise with where he actually played this half (half weight, needs a few touches)
    for s, name in ((0, team), (1, opp)):
        for pid in ids[s][1:]:
            loc = [to_m(e['location'], s == 1) for e in ev if e['period'] == period and e.get('player', {}).get('id') == pid and 'location' in e]
            if len(loc) >= 6:
                mx, my = np.mean([l[0] for l in loc]), np.mean([l[1] for l in loc])
                b = base[pid]
                if s == 0:   # our mean position is taken in possession and out; lift it toward an attacking shape
                    base[pid] = [b[0] * 0.6 + mx * 0.4, b[1] * 0.5 + my * 0.5]
                else:
                    base[pid] = [b[0] * 0.6 + mx * 0.4, b[1] * 0.5 + my * 0.5]
    model = {}
    for pid in ids[0]:
        X, Y = np.zeros(N), np.zeros(N)
        bxp, byp = base[pid]
        u = min(1, max(0, (bxp - 20) / 60))
        L = np.clip(sx - 22, 12, 60)
        F = np.clip(sx + 22, L + 30, 99)
        if pid == ids[0][0]:
            X = np.clip(L - 22, 3, 25); Y = 34 + (sy - 34) * 0.15
        else:
            X = L + u * (F - L); Y = np.clip(34 + (byp - 34) * 1.05 + (sy - 34) * 0.2, 2, 66)
        model[pid] = np.stack([X, Y], 1)
    for pid in ids[1]:
        bxp, byp = base[pid]
        gdist = 105 - bxp
        u = min(1, max(0, (gdist - 20) / 60))
        dL = np.clip((105 - sx) * 0.5 + 5, 7, 42)
        S = np.clip(24 + dL * 0.3, 24, 36)
        if pid == ids[1][0]:
            X = 105 - np.clip(dL * 0.3, 2, 14); Y = 34 + (sy - 34) * 0.3
        else:
            X = 105 - (dL + u * S); Y = np.clip(34 + (byp - 34) * 0.7 + (sy - 34) * 0.45, 2, 66)
        model[pid] = np.stack([X, Y], 1)

    # ---- real positions: event keys for players involved, 360 freeze frames for everyone visible ----
    keys = {pid: [] for pid in slot}
    for x in E:
        keys[x['pid']].append((x['t'], x['loc'], 'ev'))
        if x['end'] is not None and x.get('kind') == 'carry':
            keys[x['pid']].append((x['t'] + max(x['dur'], 0.25), x['end'], 'ev'))
    for p in pts:   # receivers stand where the ball arrives
        if p[2] is not None:
            keys[p[2]].append((p[0], p[1], 'ev'))
    s360 = any(x['ff'] for x in E)
    if s360:
        last, vel_of = {}, {}
        for x in E:
            if not x['ff']:
                continue
            k = min(N - 1, int(round(x['t'] / DT)))
            for side in (0, 1):
                fixed = set()
                pts_s = [q for q in x['ff'] if q[0] == side]
                free = []
                for q in pts_s:
                    if q[2] and slot[x['pid']][0] == side:
                        fixed.add(x['pid'])
                    elif q[3]:
                        gk = ids[side][0]; keys[gk].append((x['t'], q[1], '360')); last[gk] = (x['t'], q[1]); fixed.add(gk)
                    else:
                        free.append(q[1])
                cand = [pid for pid in ids[side][1:] if pid not in fixed]
                if not free or not cand:
                    continue
                def anchors(pid):
                    # where we know he was: the last 360 match, and his own event positions up to 4 s either side
                    out_ = []
                    if pid in last and x['t'] - last[pid][0] < 8.0:
                        out_.append(last[pid])
                    for tk, pk, src_ in keys[pid]:
                        if src_ == 'ev' and abs(tk - x['t']) < 8.0:
                            out_.append((tk, pk))
                    return out_
                def cost(f, pid):
                    an = anchors(pid)
                    if not an:
                        d_ = math.dist(f, model[pid][k]); return (d_ / 14.0) ** 2 if d_ < 14.0 else 50.0
                    c_ = 0.0
                    for tk, pk in an:
                        reach_ = 2.5 + 7.0 * abs(x['t'] - tk); d_ = math.dist(f, pk)
                        if d_ > reach_:
                            return 50.0
                        c_ += (d_ / reach_) ** 2
                    return c_ / len(an)
                C = np.array([[cost(f, pid) for pid in cand] for f in free])
                Cg = np.hstack([C, np.full((len(free), len(free)), 1.0)])
                r, c = linear_sum_assignment(Cg)
                for ri, ci in zip(r, c):
                    if ci < len(cand) and Cg[ri, ci] < 1.0:
                        pid = cand[ci]
                        if pid in last and x['t'] > last[pid][0]:
                            dtv = x['t'] - last[pid][0]
                            vel_of[pid] = ((free[ri][0] - last[pid][1][0]) / dtv, (free[ri][1] - last[pid][1][1]) / dtv)
                        keys[pid].append((x['t'], free[ri], '360')); last[pid] = (x['t'], free[ri])

    # drop any 360 position that would need a player to cover ground faster than ~8 m/s on average
    for pid in slot:
        ks = sorted(keys[pid], key=lambda q: q[0])
        changed = True
        while changed:
            changed = False
            for a_, b_ in zip(ks, ks[1:]):
                if math.dist(a_[1], b_[1]) > 2.5 + 8.0 * (b_[0] - a_[0]):
                    bad = b_ if b_[2] == '360' else a_ if a_[2] == '360' else None
                    if bad is not None:
                        ks.remove(bad); changed = True; break
        keys[pid] = ks

    # residuals against the model, blended in time
    involved = {p[2] for p in pts if p[2] is not None} | {x['pid'] for x in E}
    held_by = {}
    for t0_, t1_, o in touch:
        held_by.setdefault(o, []).append((t0_, t1_))
    out = {}
    for pid in slot:
        M = model[pid]
        ks = sorted(keys[pid], key=lambda q: q[0])
        # merge keys closer than 0.1 s
        mk = []
        for q in ks:
            if mk and q[0] - mk[-1][0] < 0.1:
                if q[2] == 'ev':
                    mk[-1] = q
            else:
                mk.append(q)
        R = np.zeros((N, 2))
        if mk:
            kt = np.array([q[0] for q in mk])
            kr = np.array([np.array(q[1]) - M[min(N - 1, int(round(q[0] / DT)))] for q in mk])
            for n in range(N):
                t = T[n]
                j = np.searchsorted(kt, t)
                prv, nxt = (j - 1 if j > 0 else None), (j if j < len(kt) else None)
                if prv is not None and nxt is not None:
                    gap = kt[nxt] - kt[prv]
                    carried = any(a_ - 0.05 <= kt[prv] and kt[nxt] <= b_ + 0.05 for a_, b_ in held_by.get(pid, []))
                    if gap <= 8.0 or carried:
                        w = (t - kt[prv]) / gap if gap > 0 else 1
                        R[n] = kr[prv] + (kr[nxt] - kr[prv]) * w
                        continue
                acc = np.zeros(2)
                if prv is None and kt[0] < 3.0:      # already in place when the clip starts
                    R[n] = kr[0]; continue
                if nxt is None and kt[-1] > T[-1] - 3.0:   # stays put to the end of the clip
                    R[n] = kr[-1]; continue
                if prv is not None:
                    acc += kr[prv] * (1 - sstep((t - kt[prv]) / 2.0))
                if nxt is not None:
                    tin = max(2.0, np.linalg.norm(kr[nxt]) / 6.0)
                    acc += kr[nxt] * (1 - sstep((kt[nxt] - t) / tin))
                R[n] = acc
        # 360 positions jitter by a metre or two: smooth the offsets, then pin the event positions back exactly
        sig = int(round(0.35 / DT)); w = np.exp(-0.5 * (np.arange(-3 * sig, 3 * sig + 1) / sig) ** 2); w /= w.sum()
        Rs = np.stack([np.convolve(np.pad(R[:, c], 3 * sig, mode='edge'), w, mode='valid') for c in (0, 1)], 1)
        for q in mk:
            if q[2] != 'ev':
                continue
            kk = min(N - 1, int(round(q[0] / DT))); dlt = (np.array(q[1]) - M[kk]) - Rs[kk]
            tri = np.clip(1 - np.abs(T - q[0]) / 0.6, 0, 1)
            Rs += tri[:, None] * dlt[None, :]
        P = M + Rs
        out[pid] = P

    # offside: nobody without a real position this moment is beyond the second-last defender (or the ball)
    oppX = np.stack([out[pid][:, 0] for pid in ids[1]], 1)
    second = np.sort(oppX, 1)[:, -2]
    line = np.maximum(second, bx) + 0.3
    for pid in ids[0][1:]:
        near = np.zeros(N, bool)
        for q in keys[pid]:
            near |= np.abs(T - q[0]) < 0.6
        P = out[pid]
        P[:, 0] = np.where(near, P[:, 0], np.minimum(P[:, 0], line))

    # speed limits and a light low-pass for anyone not on the ball
    for pid in slot:
        P = out[pid]; vmax = (VMAX_ON if pid in involved else VMAX_RUN) * DT
        for n in range(1, N):
            d = P[n] - P[n - 1]; m = np.linalg.norm(d)
            if m > vmax:
                P[n] = P[n - 1] + d * vmax / m
        P[:, 0] = np.clip(P[:, 0], 0.8, 104.2); P[:, 1] = np.clip(P[:, 1], 0.8, 67.2)

    # ---- the ball: at the feet of whoever has it, flying between players otherwise ----
    def player_at(pid, t):
        k = min(N - 1, max(0, int(round(t / DT))))
        return out[pid][k]
    BX, BY, BL = np.zeros(N), np.zeros(N), np.zeros(N)
    goalward = lambda p: np.array([0.7, 0.0]) if slot[p][0] == 0 else np.array([-0.7, 0.0])
    def held_pos(pid, t):
        return player_at(pid, t) + goalward(pid)
    # segments between consecutive ball points
    for k in range(N):
        t = T[k]
        hold = next((o for a_, b_, o in touch if a_ - 1e-6 <= t <= b_ + 1e-6), None)
        if hold is not None:
            p = held_pos(hold, t)
        else:
            j = max(0, np.searchsorted([q[0] for q in pts], t) - 1)
            a_, b_ = pts[j], pts[min(j + 1, len(pts) - 1)]
            pa = held_pos(a_[2], a_[0]) if a_[2] is not None else np.array(a_[1])
            if a_[3]['typ'] in ('Pass', 'Shot', 'Clearance') and a_[3]['pid'] and a_[3]['end'] is not None and a_[0] == a_[3]['t']:
                pa = held_pos(a_[3]['pid'], a_[0])
            if t < pts[0][0]:
                p = held_pos(pts[0][2], pts[0][0]) if pts[0][2] else np.array(pts[0][1])
            elif b_ is a_ or t > pts[-1][0]:
                p = np.array(pts[-1][1])
            else:
                pb = held_pos(b_[2], b_[0]) if b_[2] is not None else np.array(b_[1])
                u = (t - a_[0]) / max(1e-6, b_[0] - a_[0])
                high = a_[3]['high'] and a_[3]['t'] == a_[0]
                uu = u if high else 1 - (1 - u) ** 1.2
                p = pa + (pb - pa) * uu
                if high:
                    BL[k] = math.sin(math.pi * u) * min(1.0, math.dist(pa, pb) / 30)
        BX[k], BY[k] = p
    # touches a fraction of a second apart can still ask a lot of the ball: let it lag a touch rather than teleport
    lim = 33.0 * DT
    for k in range(1, N):
        d_ = math.hypot(BX[k] - BX[k - 1], BY[k] - BY[k - 1])
        if d_ > lim:
            BX[k] = BX[k - 1] + (BX[k] - BX[k - 1]) * lim / d_; BY[k] = BY[k - 1] + (BY[k] - BY[k - 1]) * lim / d_
    # after the goal the ball settles in the net
    tg_ = shot['t'] + max(shot['dur'], math.dist(shot['loc'], shot['end']) / VMAX_BALL)
    # outputs
    labels = [POS.get(pos[pid], ('?',))[0] for pid in ids[0]]
    step = int(round(OUT_DT / DT)); bstep = int(round(BALL_DT / DT))
    P = [[round(float(v), 1) for s in (0, 1) for pid in ids[s] for v in out[pid][k]] for k in range(0, N, step)]
    B = [[round(float(BX[k]), 2), round(float(BY[k]), 2), round(float(BL[k]), 2)] for k in range(0, N, bstep)]
    names = {'Pass': 'Pass', 'Shot': 'Shot', 'Ball Recovery': 'Ball Recovery', 'Interception': 'Ball Recovery'}
    nar = []
    for x in E:
        s_, i_ = slot[x['pid']]
        if s_ == 0 and x['typ'] in names:
            nar.append([round(x['t'], 1), names[x['typ']], i_, nick[x['pid']]])
        elif s_ == 1 and x['typ'] in OPP_SAY:   # the other side touching it is real too: say so
            nar.append([round(x['t'], 1), 'Opp', OPP_SAY[x['typ']], nick[x['pid']]])
    tch = [[round(a_, 2), round(b_, 2), slot[o][0] + 2, slot[o][1]] for a_, b_, o in touch]
    return {'v': 2, 'labels': labels, 'dur': round(float(T[::step][-1]), 2), 'dt': OUT_DT, 'P': P, 'bdt': BALL_DT, 'B': B,
            'touch': tch, 's360': s360, 'nar': nar, 'opp': opp, 'minute': g['minute'], 'scorer': nick[g['player']['id']]}


MOVES = {   # manager: (match id, team, goal number among that team's shots that scored, seconds before the goal)
    'guardiola': (18236, 'Barcelona', 1, 16),
    'luis-enrique': (18242, 'Barcelona', 1, 58),
    'klopp': (3754208, 'Liverpool', 1, 20),
    'simeone': (3825787, 'Atlético Madrid', 1, 16),
    'alonso': (3895232, 'Bayer Leverkusen', 2, 22),
    'flick': (3857263, 'Germany', 1, 9),
    'ancelotti': (18241, 'Real Madrid', 2, 29),
    'mourinho': (69324, 'Real Madrid', 2, 13),
    'emery': (3825617, 'Sevilla', 1, 25),
    'nagelsmann': (3930158, 'Germany', 2, 31),
    'tuchel': (3890301, 'Borussia Dortmund', 2, 45),
    'pochettino': (3754197, 'Tottenham Hotspur', 4, 15),
    'gasperini': (3879865, 'Genoa', 3, 15),
}

if __name__ == '__main__':
    P = os.path.join(os.path.dirname(__file__), '..', 'data', 'site.json')
    d = json.load(open(P))
    only = sys.argv[1:] or list(MOVES)
    for mid in only:
        m, team, n, mx = MOVES[mid]
        r = build(m, team, n, mx)
        d['RP'][mid] = {k: r[k] for k in ('v', 'labels', 'dur', 'dt', 'P', 'bdt', 'B', 'touch', 's360', 'nar', 'opp')}
        print(mid, r['scorer'], r['minute'], 'dur', r['dur'], '360' if r['s360'] else 'events', len(json.dumps(d['RP'][mid])) // 1024, 'KB')
    json.dump(d, open(P, 'w'), ensure_ascii=False, indent=1)
    open(P, 'a').write('\n')
