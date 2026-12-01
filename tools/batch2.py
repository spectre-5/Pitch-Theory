"""Full step-by-step moves (SEQ) for the last 15 managers.
Roles only in captions (no player names on the pitch). Coordinates: 105 x 68, team in focus attacks right.
4-2-3-1 indices: 0 GK 1 LB 2 CB 3 CB 4 RB 5 6 6 6 7 10 8 LW 9 9 10 RW
3-4-2-1 indices: 0 GK 1 CB 2 CB 3 CB 4 LWB 5 6 6 6 7 RWB 8 10 9 9 10 10
3-5-2 (Inzaghi):  0 GK 1 CB 2 CB 3 CB 4 LWB 5 8 6 6 7 8 8 RWB 9 9 10 9
4-3-3 (Postecoglou): 0 GK 1 LB 2 CB 3 CB 4 RB 5 6 6 8 7 8 8 LW 9 9 10 RW
Opponents: D_HIGH / D_LOW (they defend the right goal), A_BUILD / A_MID (they attack the left goal)."""
import json

P = 'data/site.json'
d = json.load(open(P))
M = {m['id']: m for m in d['M']}
OS = d['OS']


def seq(mid, ph, side, opp, steps, **kw):
    s = {'side': side, 'opp': OS[opp], 'base': M[mid]['ph'][ph]['p'], 'steps': steps}
    s.update(kw)
    return s


def st(b, beat, cap, **kw):
    x = {'b': b, 'beat': beat, 'cap': cap}
    x.update(kw)
    return x


# shared shapes for the out-of-possession phases, captions written per manager
def press4231(mid, c, k=(0.3, 0.4)):
    return seq(mid, 'press', 'def', 'A_BUILD', [
        st(0, c[0][0], c[0][1], spot=[7, 9]),
        st(2, c[1][0], c[1][1], mv='7:91,44 9:86,34', spot=[7, 9]),
        st(4, c[2][0], c[2][1], mv='10:80,60 4:64,58', spot=[10, 4]),
        st([79, 61], c[3][0], c[3][1]),
    ], key=1, k=list(k))


def block4231(mid, c):
    return seq(mid, 'block', 'def', 'A_MID', [
        st(5, c[0][0], c[0][1], spot=[7, 9]),
        st(3, c[1][0], c[1][1], mv='8:46,10 1:34,13', spot=[8, 1]),
        st(8, c[2][0], c[2][1], mv='1:33,11 5:39,17', spot=[1, 5]),
        st([34, 11], c[3][0], c[3][1], mv='9:60,36 7:58,26', spot=[9]),
    ], key=1)


def press3421(mid, c, k=(0.3, 0.4)):
    return seq(mid, 'press', 'def', 'A_BUILD', [
        st(0, c[0][0], c[0][1], spot=[8, 9, 10]),
        st(2, c[1][0], c[1][1], mv='10:88,46 9:86,36', spot=[10, 9]),
        st(4, c[2][0], c[2][1], mv='7:76,60 3:60,58', spot=[7, 3]),
        st([75, 61], c[3][0], c[3][1]),
    ], key=2, k=list(k))


def block3421(mid, c):
    return seq(mid, 'block', 'def', 'A_MID', [
        st(5, c[0][0], c[0][1], spot=[4, 7]),
        st(3, c[1][0], c[1][1], mv='8:44,12 4:32,10', spot=[8, 4]),
        st(8, c[2][0], c[2][1], mv='4:33,10 5:40,18', spot=[4, 5]),
        st([34, 10], c[3][0], c[3][1], mv='9:58,36', spot=[9]),
    ], key=1)


S = {}

# ------------------------------------------------------------------ Iraola
S['iraola'] = {
 'build': seq('iraola', 'build', 'att', 'D_HIGH', [
   st(3, 'No slow build-up', 'The right centre-back has it. No patient build-up: the 9 is already high and both wide forwards are on the shoulders of the full-backs.', spot=[9]),
   st(9, 'Early ball into the 9', 'Straight into the 9, who holds it up with a centre-back on his back.', mv='9:66,34', om='2:67,31', spot=[9]),
   st(7, 'Lay-off to the 10 arriving', 'He lays it off to the 10, arriving at full speed.', mv='7:58,38', spot=[7]),
   st(10, 'Wide forward in behind', 'The 10 plays the right forward in behind the full-back. The left forward is already sprinting into the box.', mv='10:80,58 8:80,16', om='4:76,56', spot=[10, 8]),
 ], key=1),
 'attack': seq('iraola', 'attack', 'att', 'D_LOW', [
   st(10, '4-2-4 · bodies in the box', 'The right forward has it wide. Four players are ready to attack the box.', spot=[8, 9, 7]),
   st(10, 'No waiting · runs start', 'He doesn’t wait for support: the 9 attacks the near post, the left forward the far post, the 10 the penalty spot.', mv='10:90,58 9:96,32 8:96,22 7:94,42', spot=[9, 8, 7]),
   st(8, 'Early cross · far post', 'An early cross to the far post, where the left forward arrives.', spot=[8]),
   st([104.6, 26], 'Shot · second ball covered', 'Shot. The two 6s and both centre-backs stayed back to win the second ball.'),
 ], key=1, rest=[2, 3, 5, 6]),
 'press': seq('iraola', 'press', 'def', 'A_BUILD', [
   st(0, 'Man for man from the goal kick', 'Their keeper has it. Every outfield opponent already has a player standing beside him.', spot=[9, 7, 2]),
   st(1, '9 presses · curved run', 'Pass to a centre-back. The 9 presses him, curving his run to cut off the pass back to the keeper.', mv='9:89,25', spot=[9]),
   st(6, 'Into the 8 → centre-back follows', 'He finds their 8 dropping, but the centre-back has followed him all the way into midfield and steps in.', mv='2:69,24', spot=[2]),
   st([69, 24], 'Won high · go', 'Won in midfield. The team goes forward at once, before they can recover.', mv='9:80,30 10:78,50', spot=[9, 10]),
 ], key=2, k=[0.3, 0.4]),
 'block': seq('iraola', 'block', 'def', 'A_MID', [
   st(5, 'Mid-high 4-4-2', 'When the press is passed they drop only into a mid-high 4-4-2, ready to press again.', spot=[7, 9]),
   st(4, 'Full-back → the trigger', 'Their full-back gets it: the trigger. The right forward jumps out and the right-back pushes up onto the winger.', mv='10:52,58 4:42,56', spot=[10, 4]),
   st(9, 'Into the winger → trapped', 'Into their winger, trapped against the touchline with the 6 covering inside.', mv='4:36,57 6:42,50', spot=[4, 6]),
   st([36, 57], 'Won → forward fast', 'Won, and the ball goes forward at once.', mv='9:60,40 7:58,30', spot=[9]),
 ], key=1),
}

# ------------------------------------------------------------------ Maresca
S['maresca'] = {
 'build': seq('maresca', 'build', 'att', 'D_HIGH', [
   st(0, 'The 3-box', 'The keeper has it. The left-back has stayed back as a third centre-back and the right-back has stepped inside next to the 6: a 3-2 base with two midfielders just ahead.', spot=[1, 4]),
   st(2, 'Three against two', 'Into the centre-back. Their front two can’t cover three defenders, so one is always free.', om='9:18,28', spot=[2]),
   st(1, 'Free man steps forward', 'The free man is the left-back playing as a centre-back. He steps forward with the ball.', mv='1:30,14', spot=[1]),
   st(7, 'Into the box midfielder', 'Into the left-sided midfielder of the box, between their lines.', mv='7:48,24', om='5:52,14', spot=[7]),
   st(10, 'Switch to the wide winger', 'He turns and switches to the right winger holding the touchline.', mv='10:62,62', spot=[10]),
 ], key=0),
 'attack': seq('maresca', 'attack', 'att', 'D_LOW', [
   st(5, 'Patience · five behind', 'Possession in front of a deep block, with five players behind the ball.'),
   st(7, 'Free 10 in the right half-space', 'Into the free 10, who has drifted into the right half-space between the lines.', spot=[7]),
   st(10, 'Winger and 10 combine', 'He plays the right winger and keeps running, so the full-back has to choose.', mv='10:92,60 7:90,46', om='5:94,56', spot=[10, 7]),
   st(7, 'Return pass inside the box', 'The return pass finds the 10 inside the box.', mv='7:97,44', spot=[7]),
   st([104.6, 38], 'Shot · rest defence unmoved', 'Shot. The five behind the ball never moved.'),
 ], key=1, rest=[1, 2, 3, 4, 5]),
 'press': press4231('maresca', [
   ('10 beside the 9', 'Their keeper has it. The 10 steps up beside the 9; the rest hold a mid-high shape.'),
   ('10 presses · 9 screens', 'Pass to a centre-back. The 10 presses him and the 9 screens their 6.'),
   ('Wide → winger jumps', 'Out to their full-back. The right winger jumps, and the right-back follows their winger.'),
   ('Won · structure intact', 'Won high, with the box shape still behind the ball.'),
 ]),
 'block': block4231('maresca', [
   ('Compact mid-block 4-4-2', 'A compact mid-block. The two forwards screen their 6.'),
   ('Ball wide → block slides', 'The ball goes wide and the whole block slides across together.'),
   ('Into the winger → doubled', 'Into their winger, doubled by the left-back and the 6.'),
   ('Won → build again', 'Won. No rush: secure it and build again.'),
 ]),
}

# ------------------------------------------------------------------ Mourinho
S['mourinho'] = {
 'build': seq('mourinho', 'build', 'att', 'D_HIGH', [
   st(3, '4+2 · two screens', 'A 4+2: the back four and two holding midfielders. The full-backs hold their positions.', spot=[5, 6]),
   st(5, 'Into the deep 6', 'Into the deeper midfielder, who has time to look up.', mv='5:28,32', spot=[5]),
   st(10, 'Long diagonal', 'A long diagonal to the right winger, past their press in one ball.', mv='10:64,62', om='4:66,58', spot=[10]),
   st(10, 'Run at the full-back', 'He runs at his full-back while the 9 and the 10 break forward to support.', mv='10:76,58 9:80,36 7:66,40', spot=[10, 9]),
 ], key=2),
 'attack': seq('mourinho', 'attack', 'att', 'D_LOW', [
   st(8, 'Counter · three go, six hold', 'A counter-attack. The left winger carries, the 9 and the right winger sprint, and six players hold their positions.', spot=[8]),
   st(8, 'Carry at speed', 'He carries at speed; the 9 runs in behind, pinning the centre-backs.', mv='8:82,20 9:92,36 10:88,54', spot=[8, 9]),
   st(10, 'Switch to the far runner', 'He switches to the right winger, arriving unmarked on the far side.', mv='10:92,48', spot=[10]),
   st([104.6, 40], 'Shot · six still back', 'Shot, with six players still behind the ball.'),
 ], key=0, rest=[1, 2, 3, 4, 5, 6]),
 'press': seq('mourinho', 'press', 'def', 'A_BUILD', [
   st(0, 'No high press · wait', 'Their keeper has it. No high press: a compact 4-4-1-1 waits around halfway.', spot=[9, 7]),
   st(1, 'Centre-backs left alone', 'The centre-backs are allowed to bring it out.'),
   st(6, 'Into midfield → squeeze', 'When the ball comes into midfield, a holding midfielder and the 10 squeeze him.', mv='5:66,26 7:72,28', spot=[5, 7]),
   st([69, 25], 'Won → counter', 'Won, and the front players are already running for the counter.', mv='9:80,40 8:70,12 10:70,56', spot=[9]),
 ], key=0, k=[0.25, 0.4]),
 'block': seq('mourinho', 'block', 'def', 'A_MID', [
   st(5, 'Low 4-4-1-1', 'A low block: two banks of four, with the 10 dropping in front of the midfield.', spot=[7]),
   st(6, 'Into their 8 → closed', 'Into their 8: the 10 and a holding midfielder close him from both sides.', mv='7:46,28 5:34,26', spot=[7, 5]),
   st(8, 'Forced wide', 'He has to go wide, into the winger, where the full-back and the wide midfielder are waiting.', mv='1:30,12 8:34,13', spot=[1, 8]),
   st([31, 11], 'Won → straight to the 9', 'Won, and the first pass goes forward to the 9 at once.', mv='9:66,40 10:60,56', spot=[9]),
 ], key=0),
}

# ------------------------------------------------------------------ Inzaghi (3-5-2)
S['inzaghi'] = {
 'build': seq('inzaghi', 'build', 'att', 'D_HIGH', [
   st(2, '3+2 · regista in the middle', 'Three centre-backs and the regista. The wing-backs are already high and the two strikers wait.', spot=[6]),
   st(6, 'Into the regista', 'Into the regista, between their front two. He sets the tempo.', om='9:24,30 10:24,40', spot=[6]),
   st(1, 'Left centre-back carries', 'Back to the left centre-back, who has space and carries the ball into midfield.', mv='1:30,14', spot=[1]),
   st(4, 'Into the wing-back · keep running', 'He finds the left wing-back and keeps running.', mv='4:56,6 1:44,12', om='5:56,10', spot=[4, 1]),
   st(1, 'Centre-back overlaps · 8 covers', 'The centre-back has overlapped down the line, and the left 8 drops into his spot.', mv='1:66,10 5:34,16', spot=[1, 5]),
 ], key=4),
 'attack': seq('inzaghi', 'attack', 'att', 'D_LOW', [
   st(6, 'Rotations on the left', 'The left centre-back has overlapped into the channel; the 8 has dropped to cover him.', spot=[1, 5]),
   st(1, 'Into the centre-back in the channel', 'The ball finds the centre-back in the channel.', mv='1:88,16', om='6:84,18', spot=[1]),
   st(1, 'Two strikers attack the box', 'The two strikers attack the near and far posts; the right wing-back arrives late.', mv='1:94,14 9:98,30 10:96,40 8:94,56', spot=[9, 10, 8]),
   st(10, 'Low cross → second striker', 'A low cross finds the second striker.', spot=[10]),
   st([104.6, 38], 'Shot', 'Shot. The regista and two centre-backs stayed back.'),
 ], key=1, rest=[2, 3, 5, 6]),
 'press': seq('inzaghi', 'press', 'def', 'A_BUILD', [
   st(0, 'Two strikers block the centre-backs', 'Their keeper has it. The two strikers block the centre-backs; the midfield three watch their midfielders.', spot=[9, 10]),
   st(3, 'Full-back → wing-back jumps', 'It goes out to their full-back. The left wing-back jumps forward to press him, and the left centre-back follows their winger.', mv='4:78,8 1:60,12', spot=[4, 1]),
   st(8, 'Into the winger → followed', 'Into their winger, but the centre-back has followed him.', mv='1:59,10', spot=[1]),
   st([59, 9], 'Won', 'Won high on the left, with five still behind the ball.'),
 ], key=1, k=[0.3, 0.4]),
 'block': seq('inzaghi', 'block', 'def', 'A_MID', [
   st(5, '5-3-2 mid-block', 'Without the ball the wing-backs drop into a back five: a compact 5-3-2.', spot=[4, 8]),
   st(7, 'Midfield three slides', 'Into their 8: the midfield three slides across.', mv='7:46,44 6:42,40', spot=[7]),
   st(9, 'Wing-back steps out', 'Out to their winger. The right wing-back steps out, with three centre-backs still inside.', mv='8:34,58', spot=[8]),
   st([35, 58], 'Won → two strikers', 'Won, and the two strikers are ready for the counter.', mv='9:62,30 10:62,42', spot=[9, 10]),
 ], key=0),
}

# ------------------------------------------------------------------ Gasperini (3-4-2-1)
S['gasperini'] = {
 'build': seq('gasperini', 'build', 'att', 'D_HIGH', [
   st(2, '3+2 · wing-backs high', 'A back three and two 6s, with the wing-backs high and wide.', spot=[5, 6]),
   st(3, 'Right centre-back carries', 'The right centre-back has space and carries the ball forward into midfield.', mv='3:40,56', spot=[3]),
   st(7, 'Into the wing-back · keep going', 'He plays it to the right wing-back and keeps running inside him.', mv='7:62,62 3:52,54', spot=[7, 3]),
   st(3, 'Centre-back in the half-space', 'The return finds the centre-back himself in the half-space: an extra attacker nobody marked.', mv='3:64,50', om='4:68,52', spot=[3]),
 ], key=1),
 'attack': seq('gasperini', 'attack', 'att', 'D_LOW', [
   st(7, 'Centre-back joins the attack', 'The right centre-back has joined the attack; the wing-back is high and wide.', spot=[3]),
   st(3, 'Overlap into the channel', 'The centre-back overlaps into the channel and receives.', mv='3:88,52', om='9:86,50', spot=[3]),
   st(3, 'Byline · box attacked', 'He reaches the byline: the 9, a 10 and the far wing-back attack the box.', mv='3:96,52 9:99,36 10:96,44 4:96,18', spot=[9, 4]),
   st(4, 'Far wing-back', 'The cross goes to the far wing-back.', spot=[4]),
   st([104.6, 22], 'Shot', 'Shot, from a move started and finished by defenders.'),
 ], key=1, rest=[1, 2, 5, 6]),
 'press': seq('gasperini', 'press', 'def', 'A_BUILD', [
   st(0, 'Every player has a man', 'Their keeper has it. Every outfield player is standing next to his direct opponent.', spot=[8, 9, 10]),
   st(1, 'Pass → marker presses', 'Pass to a centre-back: his marker presses straight away.', mv='8:91,24', spot=[8]),
   st(10, 'Long to their 9 → followed', 'Forced long into their striker, but the centre-back has followed him into midfield.', mv='2:55,34', spot=[2]),
   st([55, 34], 'Duel won', 'Duel won. One lost duel would leave no spare man; this one is won.'),
 ], key=0, k=[0.3, 0.4]),
 'block': seq('gasperini', 'block', 'def', 'A_MID', [
   st(5, 'Still man to man', 'Even deeper, the marking is man to man, so the shape copies the opponent’s.', spot=[2]),
   st(10, 'Striker drops → followed', 'Their striker drops into midfield, and the centre-back follows him.', om='10:42,34', mv='2:39,34', spot=[2]),
   st([41, 34], 'Won from behind', 'The centre-back wins it from behind before he can turn.', mv='9:60,34 8:66,26', spot=[2]),
 ], key=1),
}

# ------------------------------------------------------------------ Conte
S['conte'] = {
 'build': seq('conte', 'build', 'att', 'D_HIGH', [
   st(2, '3+2 · looking vertical', 'A back three and two 6s, looking for one pass: into the striker.', spot=[9]),
   st(9, 'Vertical into the 9', 'Straight into the 9, who drops off his marker to receive.', mv='9:54,34', om='2:58,32', spot=[9]),
   st(8, 'Lay-off · 10s already running', 'He lays it off first time to the left 10; the other 10 is already running beyond.', mv='8:62,24 10:66,46', spot=[8, 10]),
   st(10, 'Through ball', 'Through ball for the runner, past their midfield and at the defence.', mv='10:76,44', om='3:74,42', spot=[10]),
 ], key=1),
 'attack': seq('conte', 'attack', 'att', 'D_LOW', [
   st(4, 'Wing-backs give the width', 'The left wing-back has it high and wide. The far wing-back is already moving.', spot=[4, 7]),
   st(4, 'Runs into the box', 'The 9 attacks the near post, a 10 the middle, and the right wing-back runs to the back post.', mv='4:90,8 9:98,32 10:96,42 7:94,58', spot=[7]),
   st(7, 'Back post', 'The cross goes over everyone to the far wing-back.', spot=[7]),
   st([104.6, 40], 'Shot', 'Shot from the back post, the signature finish.'),
 ], key=2, rest=[1, 2, 3, 5, 6]),
 'press': press3421('conte', [
   ('Mid-height 3-4-3', 'Their keeper has it. A mid-height 3-4-3: the front three block the centre-backs and the 6.'),
   ('10 presses · 9 screens', 'Pass to a centre-back: the right 10 presses, the 9 screens their 6.'),
   ('Wide → wing-back jumps', 'Out to the full-back: the right wing-back jumps and the right centre-back follows their winger.'),
   ('Won', 'Won by the wing-back, high up the pitch.'),
 ]),
 'block': block3421('conte', [
   ('5-4-1', 'The wing-backs drop into a back five: a narrow, deep 5-4-1.'),
   ('Wide → 10 and wing-back', 'Out to the full-back: the left 10 and the wing-back close in.'),
   ('Into the winger → doubled', 'Into their winger, doubled, with three centre-backs still inside.'),
   ('Won → vertical into the 9', 'Won, and the first pass goes vertically into the 9.'),
 ]),
}

# ------------------------------------------------------------------ Tuchel
S['tuchel'] = {
 'build': seq('tuchel', 'build', 'att', 'D_HIGH', [
   st(2, '3+2 · double pivot', 'A back three with the double pivot in front.', spot=[5, 6]),
   st(5, 'Into the pivot', 'Into one of the two 6s, between their front two.', spot=[5]),
   st(9, 'False 9 drops → followed', 'The false 9 drops into midfield, and a centre-back follows him.', mv='9:50,34', om='3:55,36', spot=[9]),
   st(8, 'Into the gap he left', 'The left 10 runs into the gap the centre-back left behind.', mv='8:70,30', spot=[8]),
 ], key=2),
 'attack': seq('tuchel', 'attack', 'att', 'D_LOW', [
   st(7, 'Wing-backs high · 10s inside', 'Wing-backs high and wide, two 10s in the half-spaces, the false 9 between them.', spot=[8, 10]),
   st(9, 'False 9 drops to link', 'The false 9 drops to receive between the lines.', mv='9:82,36', spot=[9]),
   st(10, '10 arrives in the half-space', 'He finds the right 10 arriving in the half-space.', mv='10:94,44', spot=[10]),
   st([104.6, 40], 'Shot · five behind', 'Shot. The back three and both 6s stayed behind.'),
 ], key=1, rest=[1, 2, 3, 5, 6]),
 'press': seq('tuchel', 'press', 'def', 'A_BUILD', [
   st(0, 'Mid-high 3-4-3', 'Their keeper has it. The front three block the centre-backs and the 6.', spot=[8, 9, 10]),
   st(1, 'Left 10 presses', 'Pass to a centre-back: the left 10 presses with a curved run.', mv='8:90,26', spot=[8]),
   st(3, 'Wide → wing-back jumps', 'Out to their full-back: the left wing-back jumps.', mv='4:78,8 1:60,12', spot=[4]),
   st([79, 8], 'Won', 'Won high on the left.'),
 ], key=1, k=[0.3, 0.4]),
 'block': seq('tuchel', 'block', 'def', 'A_MID', [
   st(5, '5-2-3 · front three stay up', 'A back five and a midfield two; the front three stay high, blocking their centre-backs and midfield.', spot=[8, 9, 10]),
   st(3, 'Wide → wing-back steps', 'Out to their full-back: the left wing-back steps out.', mv='4:40,10', spot=[4]),
   st(8, 'Into the winger → covered', 'Into their winger, with the left centre-back covering.', mv='4:35,10 1:30,16', spot=[4, 1]),
   st([35, 10], 'Won → front three ready', 'Won, and the front three, who stayed high, can counter at once.', mv='9:66,36', spot=[9]),
 ], key=0),
}

# ------------------------------------------------------------------ De Zerbi
S['de-zerbi'] = {
 'build': seq('de-zerbi', 'build', 'att', 'D_HIGH', [
   st(0, 'Keeper waits on the ball', 'The keeper has the ball at his feet and waits. The centre-backs split wide; the wingers stay pinned high.', spot=[0]),
   st(0, 'Bait → they commit', 'He keeps waiting until their front two and both central midfielders commit to the press.', om='9:13,26 10:13,42 6:27,30 7:27,40', spot=[0]),
   st(5, 'Into the 6 · pressed', 'Into a 6, with an opponent right behind him.', spot=[5]),
   st(7, 'Third man: the 10 is free', 'He lays it off first time to the 10, now free behind their press.', mv='7:40,30', spot=[7]),
   st(8, 'Winger 1v1 in space', 'The 10 turns and finds the left winger, one against one with space behind the press.', mv='8:66,6', om='1:68,10', spot=[8]),
 ], key=1),
 'attack': seq('de-zerbi', 'attack', 'att', 'D_LOW', [
   st(8, 'Left winger 1v1', 'The left winger has it, one against one with his full-back.', spot=[8]),
   st(8, 'Beats him inside', 'He shifts inside past his man.', mv='8:92,18', om='1:92,12', spot=[8]),
   st(9, 'Low ball across', 'A low ball across the six-yard box to the 9.', mv='9:98,36 7:94,30 10:96,52', spot=[9]),
   st([104.6, 36], 'Shot', 'Shot. Six stayed behind the ball.'),
 ], key=1, rest=[1, 2, 3, 4, 5, 6]),
 'press': press4231('de-zerbi', [
   ('Mid-high 4-4-2', 'Their keeper has it. The 10 steps up beside the 9 in a mid-high 4-4-2.'),
   ('10 presses · 9 screens', 'Pass to a centre-back. The 10 presses and the 9 screens their 6.'),
   ('Wide → winger jumps', 'Out to the full-back. The right winger jumps and the right-back follows their winger.'),
   ('Won → attack the gap', 'Won, and straight at the gap their build-up left.'),
 ]),
 'block': block4231('de-zerbi', [
   ('Mid-block 4-4-2', 'A mid-block 4-4-2: defending is not the centre of this team, but the shape is compact.'),
   ('Ball wide → shift', 'The ball goes wide and the block shifts across.'),
   ('Into the winger → doubled', 'Into their winger, doubled by the left-back and the 6.'),
   ('Won → build again', 'Won. Back to the keeper to start the bait again.'),
 ]),
}

# ------------------------------------------------------------------ Emery
S['emery'] = {
 'build': seq('emery', 'build', 'att', 'D_HIGH', [
   st(2, '3+1 · right-back tucks in', 'The right-back tucks in to make a back three, with one 6 in front.', spot=[4, 5]),
   st(5, 'Into the 6', 'Into the 6, between their front two.', spot=[5]),
   st(8, 'Wide player comes inside', 'Into the left wide player, who has come inside between their lines.', mv='8:54,20', om='5:52,16', spot=[8]),
   st(9, '9 runs the channel', 'He slips the 9, running into the channel between full-back and centre-back.', mv='9:74,22', om='1:70,16', spot=[9]),
 ], key=2),
 'attack': seq('emery', 'attack', 'att', 'D_LOW', [
   st(7, 'Full-backs wide · wide men inside', 'The full-backs give the width; the wide midfielders tuck inside.', spot=[8, 10]),
   st(1, 'Out to the overlapping left-back', 'Out to the left-back, overlapping.', mv='1:88,8', spot=[1]),
   st(1, 'Early cross · near post', 'He crosses early: the 9 attacks the near post and the wide midfielders arrive.', mv='1:96,10 9:98,30 10:96,40 8:94,24', spot=[9]),
   st(9, 'Near post', 'The 9 gets across his man at the near post.', spot=[9]),
   st([104.6, 31], 'Shot', 'Shot.'),
 ], key=1, rest=[2, 3, 5, 6]),
 'press': press4231('emery', [
   ('Mid-height 4-4-2', 'Their keeper has it. A mid-height 4-4-2: the 10 joins the 9.'),
   ('10 presses · 9 screens', 'Pass to a centre-back. The 10 presses, the 9 screens their 6.'),
   ('Wide → winger jumps', 'Out to the full-back: the right winger jumps and the right-back follows their winger.'),
   ('Won', 'Won on the touchline.'),
 ], k=(0.25, 0.4)),
 'block': seq('emery', 'block', 'def', 'A_MID', [
   st(5, '4-4-2 · high line', 'A 4-4-2 with the back four holding a high line.', spot=[2, 3]),
   st(7, 'Into midfield · line holds', 'Into their 8. The line holds instead of dropping.', spot=[1, 2, 3, 4]),
   st(7, 'Runner goes → line steps up', 'Their striker starts a run in behind. On the cue the whole line steps up together.', mv='1:41,16 2:41,29 3:41,40 4:43,52', om='10:33,36', zone=[[26, 18, 12, 32, 'Offside']], spot=[2, 3]),
   st([30, 36], 'Flag up', 'The pass goes in behind, but the flag is up. One defender a step late and he would be through.'),
 ], key=2),
}

# ------------------------------------------------------------------ Nagelsmann
S['nagelsmann'] = {
 'build': seq('nagelsmann', 'build', 'att', 'D_HIGH', [
   st(5, 'Playmaker drops left', 'The deep playmaker drops to the left of the centre-backs; the left-back has pushed on.', spot=[5, 1]),
   st(8, 'Into the left 10 in the half-space', 'He finds the left-sided 10 in the half-space, between their midfield and defence.', mv='8:54,22', om='5:54,14', spot=[8]),
   st(10, 'Switch to the other 10', 'He turns and finds the other 10 in the right half-space.', mv='10:62,44', spot=[10]),
   st(9, 'Through for the 9', 'Through ball for the 9, running between the centre-backs.', mv='9:78,36', om='3:74,40', spot=[9]),
 ], key=1),
 'attack': seq('nagelsmann', 'attack', 'att', 'D_LOW', [
   st(7, '3-2-5 · two 10s inside', 'A 3-2-5: the full-backs give width and the two 10s live in the half-spaces.', spot=[8, 10]),
   st(10, 'Into the right 10', 'Into the right-sided 10, receiving between the lines.', mv='10:86,46', spot=[10]),
   st(10, 'Dribble at the defence', 'He turns and dribbles at the centre-backs.', mv='10:92,42', om='4:94,42', spot=[10]),
   st(8, 'Slide to the left 10', 'A slide pass to the left-sided 10 arriving in the box.', mv='8:96,26', spot=[8]),
   st([104.6, 30], 'Shot', 'Shot.'),
 ], key=1, rest=[2, 3, 5, 6]),
 'press': press4231('nagelsmann', [
   ('High press · triggers', 'Their keeper has it. The 10 steps up beside the 9, waiting for a trigger.'),
   ('Trigger → 10 presses', 'Pass to a centre-back: the 10 presses with a curved run and the 9 screens their 6.'),
   ('Wide → trap', 'The ball goes out to the full-back: the right winger jumps and the right-back follows their winger.'),
   ('Won high → fast', 'Won high, and the attack goes forward fast.'),
 ]),
 'block': block4231('nagelsmann', [
   ('4-4-2', 'A 4-4-2 when the press is passed.'),
   ('Ball wide → shift', 'The ball goes wide and the block shifts.'),
   ('Into the winger → doubled', 'Into their winger, doubled by the left-back and the 6.'),
   ('Won → vertical', 'Won, and the ball goes forward quickly.'),
 ]),
}

# ------------------------------------------------------------------ Kompany
S['kompany'] = {
 'build': seq('kompany', 'build', 'att', 'D_HIGH', [
   st(2, '2+3 · full-backs inside', 'Two centre-backs, and both full-backs inside next to the 6: a midfield three.', spot=[1, 4, 5]),
   st(4, 'Into the inside full-back', 'Into the right-back, now a midfielder, between their front two and their midfield.', spot=[4]),
   st(10, 'Out to the winger', 'He finds the right winger holding the touchline.', mv='10:64,62', om='4:68,58', spot=[10]),
   st(10, 'Winger 1v1 · line pushes up', 'The winger takes on his full-back; the centre-backs push up behind the play.', mv='10:74,58 2:30,24 3:30,44', spot=[10, 2, 3]),
 ], key=1),
 'attack': seq('kompany', 'attack', 'att', 'D_LOW', [
   st(10, 'Centre-backs near halfway', 'A 2-3-5 with the centre-backs near halfway: the rest defence is very high.', spot=[2, 3]),
   st(10, 'Winger cuts inside', 'The right winger cuts inside onto his left foot.', mv='10:90,52', om='5:92,54', spot=[10]),
   st(7, 'Into the 10 between the lines', 'He finds the 10 between the lines.', mv='7:92,32', spot=[7]),
   st([104.6, 34], 'Shot', 'Shot, with the rest defence still squeezing near halfway.'),
 ], key=0, rest=[1, 2, 3, 4, 5]),
 'press': press4231('kompany', [
   ('Very high press', 'Their keeper has it. A very high press, with the back line far up behind it.'),
   ('10 presses · 9 screens', 'Pass to a centre-back: the 10 presses and the 9 screens their 6.'),
   ('Wide → winger jumps', 'Out to the full-back: the right winger jumps and the right-back follows their winger.'),
   ('Won high', 'Won high, near their box.'),
 ], k=(0.35, 0.4)),
 'block': block4231('kompany', [
   ('Line stays high', 'Even without the ball the line stays high, squeezing the space in midfield.'),
   ('Ball wide → shift', 'The ball goes wide and the block shifts.'),
   ('Into the winger → doubled', 'Into their winger, doubled by the left-back and the 6.'),
   ('Won → counter-press over', 'Won, and the team pushes straight back up.'),
 ]),
}

# ------------------------------------------------------------------ Amorim
S['amorim'] = {
 'build': seq('amorim', 'build', 'att', 'D_HIGH', [
   st(2, '3+2 · two 10s inside', 'A back three and two 6s; the two 10s wait inside, the 9 pins the centre-backs.', spot=[8, 10, 9]),
   st(6, 'Into the 6', 'Into the 6, between their front two.', spot=[6]),
   st(10, 'Into the right 10', 'Into the right 10 between their lines; the 9 keeps the centre-backs from stepping out.', mv='10:54,44', spot=[10, 9]),
   st(7, 'Out to the wing-back', 'He turns and plays the right wing-back down the line.', mv='7:64,63', spot=[7]),
 ], key=2),
 'attack': seq('amorim', 'attack', 'att', 'D_LOW', [
   st(6, '3-2-5', 'Three centre-backs and two 6s behind, five across the front.', spot=[4, 7]),
   st(8, 'Into the left 10', 'Into the left 10 in the half-space.', mv='8:86,26', spot=[8]),
   st(9, 'Into the 9 · other 10 runs', 'Into the 9, while the other 10 runs beyond him.', mv='9:88,34 10:96,40', spot=[9, 10]),
   st(10, 'Lay-off and through', 'The 9 slips the runner into the box.', mv='10:98,40', spot=[10]),
   st([104.6, 38], 'Shot', 'Shot.'),
 ], key=1, rest=[1, 2, 3, 5, 6]),
 'press': press3421('amorim', [
   ('Mid-high 3-4-3', 'Their keeper has it. A mid-high 3-4-3: the front three block the centre-backs and the 6.'),
   ('10 presses · 9 screens', 'Pass to a centre-back: the right 10 presses, the 9 screens their 6.'),
   ('Wide → wing-back jumps', 'Out to the full-back: the right wing-back jumps and the right centre-back follows their winger.'),
   ('Won', 'Won by the wing-back.'),
 ]),
 'block': block3421('amorim', [
   ('5-4-1', 'The wing-backs drop: a 5-4-1.'),
   ('Wide → 10 and wing-back', 'Out to the full-back: the left 10 and wing-back close in.'),
   ('Into the winger → doubled', 'Into their winger, doubled, with three centre-backs still inside.'),
   ('Won', 'Won, and into the 9.'),
 ]),
}

# ------------------------------------------------------------------ Glasner
S['glasner'] = {
 'build': seq('glasner', 'build', 'att', 'D_HIGH', [
   st(2, '3+1 · 9 as the target', 'A back three and one 6. The 9 is the target: no slow build-up.', spot=[9]),
   st(9, 'Early ball into the 9', 'Early ball into the 9, who holds it up.', mv='9:68,34', om='2:66,30', spot=[9]),
   st(8, 'Lay-off to the inside forward', 'He lays it off to the left inside forward, facing goal.', mv='8:62,24', spot=[8]),
   st(8, 'Run at the defence', 'He runs straight at the centre-backs, with the other inside forward alongside.', mv='8:76,28 10:78,46', spot=[8, 10]),
 ], key=1),
 'attack': seq('glasner', 'attack', 'att', 'D_LOW', [
   st(10, 'Inside forwards run at the defence', 'The right inside forward has it, running at the defence.', spot=[8, 10]),
   st(10, 'Carry · 9 pins', 'He drives at the defence; the 9 pins the centre-backs.', mv='10:92,44 9:98,32', spot=[10, 9]),
   st(8, 'Slip to the other inside forward', 'He slips it to the left inside forward arriving in the box.', mv='8:94,26', spot=[8]),
   st([104.6, 30], 'Shot', 'Shot.'),
 ], key=1, rest=[1, 2, 3, 5]),
 'press': press3421('glasner', [
   ('Mid-high · man-oriented', 'Their keeper has it. A mid-high press with man-oriented references.'),
   ('10 presses · 9 screens', 'Pass to a centre-back: the right 10 presses, the 9 screens their 6.'),
   ('Wide → wing-back jumps', 'Out to the full-back: the right wing-back jumps and the centre-back follows their winger.'),
   ('Won → go', 'Won, and the attack goes forward at once.'),
 ]),
 'block': block3421('glasner', [
   ('5-4-1', 'A compact 5-4-1 when the press is passed.'),
   ('Wide → 10 and wing-back', 'Out to the full-back: the left 10 and wing-back close in.'),
   ('Into the winger → doubled', 'Into their winger, doubled, with three centre-backs inside.'),
   ('Won → into the 9', 'Won, and the first pass goes into the 9.'),
 ]),
}

# ------------------------------------------------------------------ Postecoglou (4-3-3)
S['postecoglou'] = {
 'build': seq('postecoglou', 'build', 'att', 'D_HIGH', [
   st(2, '2+3 · full-backs inside', 'Two centre-backs, with both full-backs inside next to the 6.', spot=[1, 4, 5]),
   st(1, 'Into the inside left-back', 'Into the left-back, now a midfielder.', spot=[1]),
   st(8, 'Out to the winger', 'Out to the left winger on the touchline.', mv='8:62,5', om='1:66,9', spot=[8]),
   st(8, 'Five across the front', 'Five attackers push onto the last line.', mv='8:74,6 6:72,22 9:80,34 7:72,46 10:74,62', spot=[6, 7]),
 ], key=0),
 'attack': seq('postecoglou', 'attack', 'att', 'D_LOW', [
   st(10, '2-3-5 · rest defence near halfway', 'A 2-3-5 with the rest defence up near halfway.', spot=[2, 3]),
   st(10, 'Winger to the byline', 'The right winger goes outside his man to the byline.', mv='10:96,60', spot=[10]),
   st(7, 'Cut-back', 'Cut-back to the right 8, arriving at the edge of the six-yard box.', mv='7:94,42 9:99,34', spot=[7]),
   st([104.6, 38], 'Shot', 'Shot.'),
 ], key=0, rest=[1, 2, 3, 4, 5]),
 'press': seq('postecoglou', 'press', 'def', 'A_BUILD', [
   st(0, 'High press · line up', 'Their keeper has it. A high press, with the back line near halfway behind it.', spot=[9, 2, 3]),
   st(2, '9 presses · 8 jumps', 'Pass to a centre-back: the 9 presses, the right 8 jumps onto their 6.', mv='9:91,44 7:85,36', spot=[9, 7]),
   st(4, 'Wide → winger jumps', 'Out to their full-back: the right winger jumps and the right-back follows their winger.', mv='10:80,60 4:64,58', spot=[10, 4]),
   st([79, 61], 'Won high', 'Won high.'),
 ], key=0, k=[0.35, 0.4]),
 'block': seq('postecoglou', 'block', 'def', 'A_MID', [
   st(5, 'Line stays high', 'Even without the ball, the line stays high.', spot=[2, 3]),
   st(7, 'Into midfield · no drop', 'Into their 8. The back line doesn’t drop.', spot=[1, 2, 3, 4]),
   st(7, 'Runner in behind → line steps', 'Their striker runs in behind; the line steps up.', mv='1:47,16 2:46,29 3:46,40 4:48,52', om='10:38,36', spot=[2, 3]),
   st([36, 36], 'The risk', 'Offside this time. If the passer had time, he would be through on goal.'),
 ], key=2),
}

# ------------------------------------------------------------------ Pochettino
S['pochettino'] = {
 'build': seq('pochettino', 'build', 'att', 'D_HIGH', [
   st(5, '6 drops between the centre-backs', 'The 6 drops between the centre-backs, who split wide. Both full-backs push high.', spot=[5, 1, 4]),
   st(2, 'Centre-back with time', 'Into the left centre-back, wide of their front two.', spot=[2]),
   st(1, 'Long to the full-back', 'A long pass to the left-back, high on the touchline.', mv='1:56,6', om='1:62,10', spot=[1]),
   st(1, 'Full-back drives on', 'He drives on; the 9 and the 10 head for the box.', mv='1:70,8 9:78,36 7:72,30', spot=[9]),
 ], key=2),
 'attack': seq('pochettino', 'attack', 'att', 'D_LOW', [
   st(4, 'Full-backs give the width', 'Both full-backs are high and wide.', spot=[1, 4]),
   st(4, 'Early cross coming', 'The right-back crosses early: the 9 attacks the near post, the 10 arrives.', mv='4:92,60 9:98,36 7:96,30 8:94,22', spot=[9, 7]),
   st(9, 'Near post', 'The 9 attacks the near post.', spot=[9]),
   st([104.6, 35], 'Shot', 'Shot.'),
 ], key=1, rest=[2, 3, 5]),
 'press': press4231('pochettino', [
   ('High press', 'Their keeper has it. A high press from the first pass.'),
   ('10 presses · 9 screens', 'Pass to a centre-back: the 10 presses and the 9 screens their 6.'),
   ('Wide → winger jumps', 'Out to the full-back: the right winger jumps and the right-back follows their winger.'),
   ('Won high', 'Won high.'),
 ], k=(0.35, 0.4)),
 'block': block4231('pochettino', [
   ('High 4-4-1-1', 'A high 4-4-1-1 when the press is passed.'),
   ('Ball wide → shift', 'The ball goes wide and the block shifts.'),
   ('Into the winger → doubled', 'Into their winger, doubled by the left-back and the 6.'),
   ('Won → press again', 'Won, and the team pushes back up.'),
 ]),
}

for k, v in S.items():
    d['SEQ'][k] = v
json.dump(d, open(P, 'w'), ensure_ascii=False, indent=1)
open(P, 'a').write('\n')
print('moves written for', len(S), 'managers')
