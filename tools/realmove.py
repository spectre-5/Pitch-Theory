"""Build a 'Real move' replay from StatsBomb open data.

Usage:
  python3 tools/realmove.py MATCH_ID "Team name" GOAL_NUMBER [MAX_SECONDS] > move.json

The output has the shape the site expects in data/site.json under RP[manager]:
  {"labels": [11 role labels], "frames": [[t, [bx, by], team22, opp22], ...], "nar": [[t, type, idx, name], ...]}
Coordinates are metres on a 105 x 68 pitch, with the chosen team attacking to the right.

Only the ball and players on the ball come from the data. Every other position in the frames is the
player's average position in that half; js/replay.js models how they really move.
StatsBomb open data: https://github.com/statsbomb/open-data (non-commercial use, credit StatsBomb).
"""
import json, math, os, sys, urllib.request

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


VMAX = 30.0


def build(match_id, team, goal_no=1, max_len=30.0):
    ev = sorted(load('events', match_id), key=lambda e: e['index'])
    lineups = load('lineups', match_id)
    nick = {p['player_id']: (p.get('player_nickname') or p['player_name']) for t in lineups for p in t['lineup']}
    teams = {e['team']['name'] for e in ev}
    opp = next(t for t in teams if t != team)
    goals = [e for e in ev if e['type']['name'] == 'Shot' and e['team']['name'] == team and e['shot']['outcome']['name'] == 'Goal']
    g = goals[goal_no - 1]
    period, poss, tg = g['period'], g['possession'], secs(g['timestamp'])
    seq = [e for e in ev if e['period'] == period and e['possession'] == poss and 'location' in e and secs(e['timestamp']) >= tg - max_len]
    t0 = secs(seq[0]['timestamp'])

    slots = {}
    for side, name in (('team', team), ('opp', opp)):
        pos = on_pitch(ev, name, g['index'])
        ids = sorted(pos, key=lambda pid: (ORDER.index(pos[pid]) if pos[pid] in ORDER else 99))
        slots[side] = (ids, pos)

    # average position in this half (the frames' estimate for anyone not on the ball)
    def mean_pos(pid, flip, default):
        pts = [e['location'] for e in ev if e['period'] == period and e.get('player', {}).get('id') == pid and 'location' in e]
        if len(pts) < 3:
            return to_m(default, flip)
        return to_m([sum(p[0] for p in pts) / len(pts), sum(p[1] for p in pts) / len(pts)], flip)

    shape = {}
    for side, flip in (('team', False), ('opp', True)):
        ids, pos = slots[side]
        shape[side] = [mean_pos(pid, flip, POS.get(pos[pid], ('', 60, 40))[1:]) for pid in ids]

    # keyframes for the ball and for players on the ball
    ball, keys = [], {}
    def key(pid, t, p):
        keys.setdefault(pid, []).append((t, p))
    for e in seq:
        flip = e['team']['name'] != team
        t = round(secs(e['timestamp']) - t0, 2)
        p = to_m(e['location'], flip)
        typ = e['type']['name']
        pid = e.get('player', {}).get('id')
        if typ in ('Pressure', 'Duel', 'Block', 'Dribbled Past', 'Foul Committed') and flip:
            key(pid, t, p)
            continue
        ball.append((t, p))
        if pid:
            key(pid, t, p)
        dur = float(e.get('duration') or 0)
        for k in ('pass', 'carry', 'shot'):
            if k in e and 'end_location' in e[k]:
                end = to_m(e[k]['end_location'], flip)
                te = round(t + max(dur, 0.6 if k == 'shot' else 0.3), 2)
                ball.append((te, end))
                if k == 'carry' and pid:
                    key(pid, te, end)
    ball.sort(key=lambda b: b[0])

    # A ball can't travel faster than about 30 m/s (a hard shot), but event timestamps and locations don't always
    # agree. Where they would make it faster, stretch the clock from that point on (ball, players and narration alike).
    shifts, fixed, acc = [], [ball[0]], 0.0
    for (ta, a), (tb, b) in zip(ball, ball[1:]):
        need = math.dist(a, b) / VMAX
        if tb - ta < need:
            shifts.append((tb, need - (tb - ta)))
            acc += need - (tb - ta)
        fixed.append((round(tb + acc, 2), b))
    def shift(tt):
        return round(tt + sum(d for at, d in shifts if tt >= at - 1e-9), 2)
    ball = fixed
    keys = {pid: [(shift(tk), p) for tk, p in ks] for pid, ks in keys.items()}
    end_t = ball[-1][0]

    def interp(pts, t):
        if t <= pts[0][0]:
            return pts[0][1]
        for (ta, a), (tb, b) in zip(pts, pts[1:]):
            if ta <= t <= tb:
                w = 0 if tb == ta else (t - ta) / (tb - ta)
                return [round(a[0] + (b[0] - a[0]) * w, 2), round(a[1] + (b[1] - a[1]) * w, 2)]
        return pts[-1][1]

    def player_at(pid, side_shape, i, t):
        ks = sorted(keys.get(pid, []))
        for (ta, a), (tb, b) in zip(ks, ks[1:]):
            if ta <= t <= tb and tb - ta <= 3.0:
                w = 0 if tb == ta else (t - ta) / (tb - ta)
                return [round(a[0] + (b[0] - a[0]) * w, 2), round(a[1] + (b[1] - a[1]) * w, 2)]
        for tk, p in ks:
            if abs(tk - t) < 0.05:
                return p
        return side_shape[i]

    times = sorted({round(k * 0.4, 2) for k in range(int(end_t / 0.4) + 1)} | {b[0] for b in ball} | {end_t})
    frames = []
    for t in times:
        row = [t, interp(ball, t)]
        for side in ('team', 'opp'):
            ids, _ = slots[side]
            flat = []
            for i, pid in enumerate(ids):
                flat += player_at(pid, shape[side], i, t)
            row.append([round(v, 1) for v in flat])
        frames.append(row)

    ids, pos = slots['team']
    labels = [POS.get(pos[pid], ('?',))[0] for pid in ids]
    names = {'Pass': 'Pass', 'Shot': 'Shot', 'Ball Recovery': 'Ball Recovery', 'Interception': 'Ball Recovery'}
    nar = []
    for e in seq:
        if e['team']['name'] == team and e['type']['name'] in names and e.get('player', {}).get('id') in ids:
            nar.append([round(shift(round(secs(e['timestamp']) - t0, 2)), 1), names[e['type']['name']], ids.index(e['player']['id']), nick[e['player']['id']]])
    return {'labels': labels, 'frames': frames, 'nar': nar, 'minute': g['minute'], 'scorer': nick[g['player']['id']]}


if __name__ == '__main__':
    mid, team, n = int(sys.argv[1]), sys.argv[2], int(sys.argv[3])
    mx = float(sys.argv[4]) if len(sys.argv) > 4 else 30.0
    json.dump(build(mid, team, n, mx), sys.stdout)
