"""Rebuild the Real moves made with realmove.py (frames and narration only; titles and notes stay as they are)."""
import json, sys, os
sys.path.insert(0, os.path.dirname(__file__))
from realmove import build

P = os.path.join(os.path.dirname(__file__), '..', 'data', 'site.json')
MOVES = {'alonso': (3895232, 'Bayer Leverkusen', 2, 30), 'flick': (3857263, 'Germany', 1, 30), 'ancelotti': (18241, 'Real Madrid', 2, 30)}
d = json.load(open(P))
for mid, (match, team, n, mx) in MOVES.items():
    r = build(match, team, n, mx)
    d['RP'][mid] = {'labels': r['labels'], 'frames': r['frames'], 'nar': r['nar']}
json.dump(d, open(P, 'w'), ensure_ascii=False, indent=1)
open(P, 'a').write('\n')
print('real moves rebuilt')
