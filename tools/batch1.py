"""Batch 1 of the 'full treatment' for the remaining managers: Flick, Slot, Alonso, Ancelotti.
Adds step-by-step moves (SEQ), research updates (stats, sources, analyst views) and Real moves."""
import json, sys
sys.path.insert(0, 'tools')
from realmove import build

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


# ---------------------------------------------------------------- Flick (4-2-3-1: GK LB CB CB RB 6 6 10 LW 9 RW)
d['SEQ']['flick'] = {
 'build': seq('flick', 'build', 'att', 'D_HIGH', [
   st(3, '4+2 · double pivot screens', 'A 4+2: the back four and two 6s. The left-back has already pushed on while the right-back stays deeper.', spot=[5, 6]),
   st(3, 'Striker presses → 6s split', 'Their striker presses the right centre-back. The two 6s split apart, and a lane opens between them into the 10.', mv='5:32,26 6:30,48', om='10:21,42 9:24,30', spot=[3]),
   st(7, 'Pass through two lines', 'The centre-back passes straight through the first two lines into the 10, who receives between their midfield and defence.', mv='7:50,36', om='7:50,39', spot=[7]),
   st(10, 'Turn → right winger 1v1', 'The 10 turns and plays it wide to the right winger, who runs at his full-back.', mv='10:66,62', om='4:68,58', spot=[10]),
   st(10, 'Forward fast · box filled', 'Flick’s teams go forward quickly: the 9 and the left winger attack the box while the winger drives at his man.', mv='10:78,58 9:86,34 8:82,22 7:72,40', spot=[9, 8]),
 ], key=2),
 'attack': seq('flick', 'attack', 'att', 'D_LOW', [
   st(6, '2-3-5 · five behind the ball', 'A 2-3-5. The left-back is a winger, the left winger moves inside and the right-back tucks in, so five stay behind the ball.'),
   st(10, 'Right winger isolated 1v1', 'Into the right winger, isolated against his full-back with room to go either way.', mv='10:84,62', om='5:89,58', spot=[10]),
   st(10, 'He cuts inside · runners go', 'He cuts inside onto his left foot. The 10 runs beyond him, and the 9 and the left winger attack the six-yard box.', mv='10:90,52 7:96,48 9:98,36 8:96,26', om='4:95,46 9:86,50', spot=[10, 7]),
   st(8, 'Far post: left winger arrives', 'He curls it to the far post, where the left winger has come inside to finish.', spot=[8]),
   st([104.6, 31], 'Shot · five still behind', 'Shot. The two centre-backs, the right-back and both 6s stayed behind the ball the whole time.'),
 ], key=1, rest=[2, 3, 4, 5, 6]),
 'press': seq('flick', 'press', 'def', 'A_BUILD', [
   st(0, '4-2-4 · line at halfway', 'Their keeper has it. The 10 steps up beside the 9, the wingers wait on the full-backs, and the back four is up near halfway.', spot=[7, 9]),
   st(1, '10 presses · 9 screens their 6', 'Pass to a centre-back. The 10 presses him, curving his run to cut off the return pass, and the 9 screens their 6.', mv='7:90,25 9:86,34', spot=[7]),
   st(3, 'Ball to the full-back → trap', 'The pass goes to the full-back: the trigger. The left winger presses, the 6 slides across and the left-back steps up onto their winger.', mv='8:83,8 5:74,22 1:68,9', om='8:64,9', spot=[8, 1]),
   st([60, 22], 'Forced long → line steps up', 'With every short pass covered, they go long. The back four is already near halfway and steps forward to win it; any runner left behind is offside.', mv='2:60,24 3:62,38 1:64,12 4:64,52', spot=[2]),
 ], key=0, k=[0.3, 0.4]),
 'block': seq('flick', 'block', 'def', 'A_MID', [
   st(5, '4-4-2 · line held high', 'Without the ball Barcelona sit in a 4-4-2, but the back four stays high, about 40 m from their own goal.', om='8:44,12 9:44,58 10:43,36', spot=[2, 3]),
   st(7, 'Pass into midfield · line holds', 'The pass goes into their 8. Instead of dropping, the back four holds its line.', spot=[1, 2, 3, 4]),
   st(7, 'Runner goes → line steps up', 'Their striker starts a run in behind. On the cue the whole line steps up together, so he is already offside when the pass is played.', mv='1:47,16 2:46,29 3:46,40 4:48,52', om='10:36,36', zone=[[30, 18, 12, 32, 'Offside']], spot=[2, 3]),
   st([34, 36], 'Flag up · the risk', 'The ball goes in behind, but the flag is up. The risk: if one defender is a step late, the runner is clean through on goal.'),
 ], key=2),
}

# ---------------------------------------------------------------- Slot (4-2-3-1)
d['SEQ']['slot'] = {
 'build': seq('slot', 'build', 'att', 'D_HIGH', [
   st(2, '4+2 · one full-back deep', 'Build-up from a 4+2. The right-back stays deep as a third defender while the left-back pushes on.', spot=[4, 1]),
   st(5, '6 drops beside the centre-backs', 'The deepest midfielder drops beside the centre-backs to receive facing forward.', mv='5:24,32', om='9:24,28 10:22,40', spot=[5]),
   st(9, 'Up: into the 9 dropping', 'Their front two jump, so he plays straight up to the 9, who has dropped off the centre-backs.', mv='9:58,34', om='2:56,31', spot=[9]),
   st(7, 'Back: lay-off to the 10', 'The 9 lays it back to the 10, who is facing play.', mv='7:52,40', spot=[7]),
   st(10, 'Through: winger in behind', 'Through: the 10 plays the right winger into the space their full-back has left. Up, back and through.', mv='10:76,62', om='4:70,57', spot=[10]),
 ], key=2),
 'attack': seq('slot', 'attack', 'att', 'D_LOW', [
   st(6, 'Patient · four behind the ball', 'Liverpool circulate patiently with four behind the ball: the two centre-backs and both 6s. The right-back tucks inside.'),
   st(10, 'Into the right winger', 'Everything leans to the right winger. He receives wide, with the right-back underneath to support.', mv='10:86,62', spot=[10]),
   st(10, 'Overlap and inside run', 'The right-back runs outside him and the 10 attacks the channel inside, so their full-back has to choose.', mv='10:88,58 4:86,62 7:92,48', om='5:90,58 4:93,48', spot=[4, 7]),
   st(10, 'Inside onto his left foot', 'He takes the gap inside onto his left foot, towards the edge of the box.', mv='10:90,50', spot=[10]),
   st([104.6, 40], 'Curled shot to the far corner', 'A curled shot aimed at the far corner, the right winger’s trademark finish.'),
 ], key=1, rest=[2, 3, 5, 6]),
 'press': seq('slot', 'press', 'def', 'A_BUILD', [
   st(0, '4-2-4 · 10 jumps next to the 9', 'Their keeper has it. The 10 steps up beside the 9 to make a front four with the wingers.', spot=[7, 9]),
   st(2, '10 presses · 9 screens', 'Pass to the other centre-back. The 10 presses him while the 9 drops to screen their 6.', mv='7:91,44 9:84,33', spot=[7, 9]),
   st(7, 'Into midfield → 6 steps in', 'He plays into their 8, but the 6 behind is marking him man-to-man and steps in from behind.', mv='6:72,44', spot=[6]),
   st([72, 45], 'Won in midfield', 'Won in midfield, with the front four still high and ready to break.'),
 ], key=0, k=[0.3, 0.4]),
 'block': seq('slot', 'block', 'def', 'A_MID', [
   st(5, 'Mid-block 4-4-2 · winger stays up', 'A mid-block 4-4-2: the 10 joins the 9 and the left winger drops into midfield, but the right winger stays higher, ready to counter.', spot=[7, 9, 10]),
   st(3, 'Ball wide → double up', 'The ball goes wide. The left winger and the left-back close him down together.', mv='8:40,10 1:34,12', spot=[8, 1]),
   st(8, 'Into their winger → trapped', 'Into their winger, who is trapped against the touchline with the 6 covering inside.', mv='1:32,11 5:36,20', spot=[1, 5]),
   st([34, 16], 'Won → one pass to the counter', 'Won. The right winger stayed high and wide, so one pass starts the counter.', mv='10:60,58', spot=[10]),
 ], key=0),
}

# ---------------------------------------------------------------- Alonso (3-4-2-1: GK CB CB CB LWB 6 6 RWB 10 9 10)
d['SEQ']['alonso'] = {
 'build': seq('alonso', 'build', 'att', 'D_HIGH', [
   st(2, '3+2 · wing-backs already high', 'A back three and two 6s. The wing-backs are already high and wide, and the two 10s wait in the half-spaces.', om='9:24,24 10:24,44', spot=[5, 6]),
   st(5, 'Into the 6 between their front two', 'Their front two press the centre-backs, so the 6 gets it between them and sets the tempo.', spot=[5]),
   st(1, 'Centre-back carries forward', 'Back to the left centre-back, who has space in front of him and carries the ball into midfield himself.', mv='1:34,14', spot=[1]),
   st(8, 'Into the 10 in the half-space', 'He finds the 10 in the left half-space, between their midfield and defence.', mv='8:52,22', om='5:52,14', spot=[8]),
   st(7, 'Switch to the far wing-back', 'The 10 turns and switches it to the right wing-back, high and wide on the far side.', mv='7:62,62', spot=[7]),
 ], key=3),
 'attack': seq('alonso', 'attack', 'att', 'D_LOW', [
   st(6, '3-2-5 · wing-backs as wingers', 'A 3-2-5: three centre-backs and two 6s behind, the wing-backs as wingers and two 10s in the half-spaces.'),
   st(10, 'Into the 10 between the lines', 'Into the right-sided 10, free between their midfield and defence.', mv='10:82,44', spot=[10]),
   st(7, 'Out to the right wing-back', 'Out to the right wing-back, who runs at the full-back like a winger.', mv='7:90,62', om='5:90,58', spot=[7]),
   st(7, 'Byline · far wing-back arrives', 'He reaches the byline. The 9 attacks the near post, the 10 waits for the cut-back and the left wing-back arrives at the far post.', mv='7:98,56 10:94,46 9:99,38 4:95,20', spot=[4, 10]),
   st(10, 'Cut-back to the 10', 'The cut-back finds the 10 arriving on the edge of the six-yard box.', spot=[10]),
   st([104.6, 35], 'Shot · five behind', 'Shot. Three centre-backs and two 6s stayed behind the ball.'),
 ], key=1, rest=[1, 2, 3, 5, 6]),
 'press': seq('alonso', 'press', 'def', 'A_BUILD', [
   st(0, 'Front three · 10s beside the 9', 'Their keeper has it. The two 10s join the 9 in a front three; the wing-backs wait behind.', spot=[8, 9, 10]),
   st(2, '9 presses · 10 curves', 'Pass to a centre-back. The 9 presses him and a 10 curves his run to block the pass inside.', mv='9:90,44 10:84,38', spot=[9]),
   st(4, 'Ball to the full-back → wing-back jumps', 'The pass goes to their full-back, and the right wing-back jumps all the way up to him while the right centre-back follows their winger.', mv='7:80,62 3:64,57', spot=[7, 3]),
   st([78, 60], 'Won high', 'Forced into a mistake: the ball is won about 25 m from goal.'),
 ], key=2, k=[0.3, 0.4]),
 'block': seq('alonso', 'block', 'def', 'A_MID', [
   st(5, '5-4-1 once the press is passed', 'Once the press is beaten, the wing-backs drop into a back five and the 10s become wide midfielders: a 5-4-1.', spot=[4, 7]),
   st(4, 'Ball wide → 10 and wing-back', 'The ball goes wide. The right-sided 10 presses the full-back and the wing-back holds the winger.', mv='10:44,56 7:31,58', spot=[10, 7]),
   st(9, 'Into the winger → covered', 'Into their winger. The wing-back gets tight and the right centre-back covers behind him.', mv='7:34,57 3:29,52', spot=[7, 3]),
   st([33, 56], 'Won → counter', 'Won. The 9 and the other 10 are already moving forward for the counter.', mv='9:60,40 8:56,22', spot=[9, 8]),
 ], key=0),
}

# ---------------------------------------------------------------- Ancelotti (4-3-1-2: GK LB CB CB RB 6 8 8 10 9 9)
d['SEQ']['ancelotti'] = {
 'build': seq('ancelotti', 'build', 'att', 'D_HIGH', [
   st(2, 'Playmaker drops to the left', 'Build-up. The deep playmaker drops to the left of the centre-backs so the left-back can push on.', spot=[5]),
   st(5, 'Into him, wide of their press', 'Into the playmaker, wide of their front two, where he has time to look up.', spot=[5]),
   st(9, 'Long pass into the left forward', 'One long pass forward into the left forward, who has drifted wide to receive against his full-back.', mv='9:60,8', om='1:64,10', spot=[9]),
   st(9, 'He runs at his man · 10 arrives', 'He runs at his man while the 10 and the other forward race up in support.', mv='9:76,14 8:72,30 10:84,40', spot=[9, 8]),
 ], key=2),
 'attack': seq('ancelotti', 'attack', 'att', 'D_LOW', [
   st(6, 'Star-led · left forward isolated', 'Possession is built to find the left forward isolated against his full-back.'),
   st(9, 'Left forward 1v1', 'Into the left forward, one against one.', mv='9:86,10', om='1:90,12', spot=[9]),
   st(9, 'Cuts inside · 10 attacks the box', 'He cuts inside while the left-back overlaps behind him and the 10 runs into the box from deep.', mv='9:92,22 1:82,8 8:96,38 10:98,46', spot=[9, 8]),
   st(8, 'Cut-back to the arriving 10', 'The pass finds the 10 arriving late in the box.', spot=[8]),
   st([104.6, 36], 'Shot', 'Shot. The 10’s late runs gave this team goals from midfield.'),
 ], key=1, rest=[2, 3, 5]),
 'press': seq('ancelotti', 'press', 'def', 'A_BUILD', [
   st(0, 'No chase · 4-4-2 at halfway', 'Their keeper has it. Real Madrid do not chase: a 4-4-2 waits around halfway with the front two screening their midfield.', spot=[8, 9]),
   st(1, 'Centre-backs left alone', 'The centre-backs are allowed to bring it forward.'),
   st(6, 'Into midfield → squeeze', 'Only when the ball comes into midfield do they squeeze: the front two drop onto their 6 and the midfield steps up.', mv='5:66,26 9:74,30', spot=[5]),
   st([66, 25], 'Won → counter', 'Won, with the two forwards already in position to break.'),
 ], key=0, k=[0.25, 0.4]),
 'block': seq('ancelotti', 'block', 'def', 'A_MID', [
   st(5, 'Mid-to-low 4-4-2', 'A mid-to-low 4-4-2. The forwards save their legs for the counter.', spot=[8, 9]),
   st(4, 'Ball wide → right side doubles', 'The ball goes wide. The right-sided midfielder and the right-back close him down together.', mv='10:40,56 4:29,54', spot=[10, 4]),
   st(9, 'Into the winger → trapped', 'Into their winger, who is trapped against the touchline.', mv='4:32,56 7:36,50', spot=[4, 7]),
   st([31, 55], 'Won → straight to the forwards', 'Won, and the ball goes long straight away into the front two, who stayed up.', mv='9:60,30 8:62,42', spot=[9, 8]),
 ], key=0),
}

# ---------------------------------------------------------------- research updates
f = M['flick']
f['honours'] = 'Bayern: sextuple 2020. Barcelona: La Liga, Copa del Rey and Spanish Super Cup 2024–25.'
f['views'] = [
 ['Coaches’ Voice', 'Barcelona’s build-up under Flick searches for the 8s and the front three in a 4-3-3, or the 10 in a 4-2-3-1.', 'https://learning.coachesvoice.com/cv/hansi-flick-tactics-barcelona/'],
 ['Opta Analyst', 'Argues the high line is the essence of the system: “Without it, this wouldn’t be Flick’s Barcelona.”', 'https://theanalyst.com/articles/barcelona-hansi-flick-flaw-clasico-tactics'],
 ['The Purist', 'Argues Flick’s Barcelona “isn’t just a machine”: the Pedri–De Jong pair controls games while the wingers and creators get real freedom.', 'https://x.com/ThePurist_'],
]
f['stats'] = {'title': 'La Liga 2024–25', 'rows': [['Finish', '1st (champions)'], ['Record', 'W28 D4 L6'], ['Points', '88'], ['Goals', '102 for, 39 against'], ['Trophies', 'Domestic treble']], 'note': 'No team in Europe’s top five leagues scored more league goals that season.'}
f['src'] = [
 ['Coaches’ Voice: Hansi Flick’s Barcelona tactics', 'https://learning.coachesvoice.com/cv/hansi-flick-tactics-barcelona/'],
 ['Opta Analyst: the flaw in Flick’s Barcelona', 'https://theanalyst.com/articles/barcelona-hansi-flick-flaw-clasico-tactics'],
 ['Opta Analyst: Barcelona’s high line and offside trap in numbers', 'https://theanalyst.com/articles/barcelona-high-line-offside-trap-stats'],
 ['SI: Barcelona’s 2024–25 La Liga title by the numbers', 'https://www.si.com/soccer/barcelona-2024-25-la-liga-title-by-the-numbers-'],
 ['Sports Mole: Barcelona 2024–25 season review', 'https://www.sportsmole.co.uk/football/barcelona/feature/barcelona-2024-25-season-review-flick-guides-catalan-giants-to-three-trophies-in-standout-campaign_573112.html'],
]

s = M['slot']
s['now'] = 'Out of work since leaving Liverpool in May 2026'
s['ph']['build']['t'] = 'A 4+2 that turns lopsided: one full-back stays deep and the deepest midfielder drops beside the centre-backs. When pressed, Liverpool go “up, back and through”: into the 9, back to a midfielder, then in behind.'
s['roles'] = [
 ['Lopsided full-backs', 'One helps build, the other attacks.'],
 ['Deep 6', 'Gravenberch, converted into the holding midfielder in the double pivot.'],
 ['Pressing 10', 'Szoboszlai as the first presser, often swapping with the 6s.'],
 ['Right-sided focal point', 'Salah stayed high on the right to receive and finish.'],
]
s['views'] = [
 ['Coaches’ Voice', 'From an initial 4-2-3-1, the wingers kept the width while Gravenberch played as the deepest pivot, supporting the centre-backs in the build.', 'https://learning.coachesvoice.com/cv/arne-slot-liverpool-tactics/'],
 ['Premier League', 'Adrian Clarke: the switch from Klopp’s 4-3-3 to a 4-2-3-1 added a layer of protection through the Gravenberch–Mac Allister double pivot.', 'https://www.premierleague.com/news/4292537'],
]
s['stats'] = {'title': 'Premier League 2024–25', 'rows': [['Finish', '1st (champions)'], ['Record', 'W25 D9 L4'], ['Points', '84'], ['Goals', '86 for, 41 against'], ['Title sealed', 'With 4 games to spare']], 'note': 'He was sacked a year later after a fifth-place finish.'}
s['src'] = [
 ['Coaches’ Voice: Arne Slot’s Liverpool tactics', 'https://learning.coachesvoice.com/cv/arne-slot-liverpool-tactics/'],
 ['Premier League: the tactical tweaks that won the title for Liverpool', 'https://www.premierleague.com/news/4292537'],
 ['Premier League: how Slot’s changes put Liverpool on the front foot', 'https://premierleague.com/news/4083517'],
 ['Sports Mole: Liverpool 2024–25 season review', 'https://www.sportsmole.co.uk/football/liverpool/feature/liverpool-2024-25-season-review-reds-back-on-their-perch-as-slot-succeeds-klopp_573610.html'],
 ['AP: Slot fired a year after winning the title', 'https://www.ksat.com/sports/2026/05/30/arne-slot-fired-as-liverpool-manager-a-year-after-winning-premier-league-title/'],
]

a = M['alonso']
a['views'] = [
 ['Coaches’ Voice', 'At Leverkusen he used the back three as his primary system, dropping into a 5-4-1 or 5-2-3 without the ball.', 'https://learning.coachesvoice.com/cv/xabi-alonso-tactics-bayer-leverkusen-2022-23/'],
 ['Bundesliga.com', 'In the 3–0 win over Bayern, Leverkusen switched to more of a 4-2-3-1 with the ball, with Wirtz pulling the strings behind Bayern’s holding midfielders.', 'https://www.bundesliga.com/en/bundesliga/news/tactics-how-xabi-alonso-s-bayer-leverkusen-neutralised-thomas-tuchel-s-bayern-munich-26233'],
]
a['stats'] = {'title': 'Bundesliga 2023–24', 'rows': [['Finish', '1st (unbeaten champions)'], ['Record', 'W28 D6 L0'], ['Points', '90'], ['Goals', '89 for, 24 against'], ['Unbeaten run', '51 games, a European record']], 'note': 'The first team to go a whole Bundesliga season unbeaten; they also won the DFB-Pokal.'}
a['src'] = [
 ['Coaches’ Voice: how Alonso improved Leverkusen (2022/23)', 'https://learning.coachesvoice.com/cv/xabi-alonso-tactics-bayer-leverkusen-2022-23/'],
 ['Coaches’ Voice: Xabi Alonso’s coaching career analysed', 'https://learning.coachesvoice.com/cv/xabi-alonso-bayer-leverkusen-liverpool/'],
 ['Bundesliga.com: how Leverkusen neutralised Tuchel’s Bayern', 'https://www.bundesliga.com/en/bundesliga/news/tactics-how-xabi-alonso-s-bayer-leverkusen-neutralised-thomas-tuchel-s-bayern-munich-26233'],
 ['Bundesliga.com: Leverkusen’s invincible season in numbers', 'https://bundesliga.com/en/bundesliga/news/the-incredible-numbers-behind-bayer-leverkusen-s-record-breaking-start-25633'],
 ['Chelsea FC Online: Chelsea appoint Xabi Alonso', 'https://chelseafconline.com/2026/05/chelseas-move-for-xabi-alonso-leaves-liverpool-reeling-after-sacking-slot/'],
]

c = M['ancelotti']
c['now'] = 'Brazil national team (contract to 2030)'
c['ph']['build']['t'] = 'Flexible, from a 4-4-2 with a diamond. Kroos often dropped to the left of the centre-backs so the left-back could push on, and long passes found the forwards early.'
c['views'] = [
 ['Coaches’ Voice', 'With Benzema gone, the 4-3-3 was discarded for a 4-3-1-2 in which Vinícius was pushed from the left into a central-forward role.', 'https://learning.coachesvoice.com/cv/big-data-carlo-ancelotti-real-madrid-jude-bellingham/'],
 ['GOAL', 'Nominally a 4-4-2 diamond but fluid in practice: a traditional 4-4-2 out of possession, closer to a 4-2-2-2 against low blocks.', 'https://www.goal.com/en-sg/lists/carlo-ancelotti-rejecting-brazil-lead-real-madrid-new-era-unprecedented-success/bltee3ea6e6b3644e53'],
 ['Sky Sports', 'Ancelotti on the 2022 final: “If you asked me how we played the final in Paris, 4-3-3 or 4-4-2, I will tell you I do not know.”', 'https://www.skysports.com/football/news/11095/13144511/carlo-ancelottis-real-madrid-success-is-triumph-of-man-management-but-a-tactical-idea-too-in-his-own-way'],
]
c['stats'] = {'title': 'La Liga 2023–24', 'rows': [['Finish', '1st (champions)'], ['Record', 'W29 D8 L1'], ['Points', '95'], ['Goals', '87 for, 26 against'], ['Clean sheets', '21 (club record)']], 'note': 'They also won the Champions League, beating Dortmund 2–0 in the final.'}
c['src'] = [
 ['Coaches’ Voice: big data, Carlo Ancelotti and Real Madrid', 'https://learning.coachesvoice.com/cv/big-data-carlo-ancelotti-real-madrid-jude-bellingham/'],
 ['Coaches’ Voice: how Real Madrid changed system to win at Wembley', 'https://learning.coachesvoice.com/?p=75795'],
 ['Wikipedia: 2023–24 La Liga', 'https://en.wikipedia.org/wiki/2023%E2%80%9324_La_Liga'],
 ['Real Madrid magazine: 2023/24 La Liga records', 'https://magazine.realmadrid.com/senior/20240708/en-US/index-11.html'],
 ['Agência Brasil: Ancelotti’s contract extended to 2030', 'https://agenciabrasil.ebc.com.br/en/esportes/noticia/2026-05/soccer-brazil-national-team-coach-gets-contract-extension'],
]

# ---------------------------------------------------------------- real moves (StatsBomb open data)
REAL = {
 'alonso': (3895232, 'Bayer Leverkusen', 2, 30, {
   'title': 'Bayer Leverkusen 3–0 Bayern Munich', 'sub': 'Bundesliga, February 2024 · Leverkusen’s second goal',
   'note': 'The top-of-the-table game that swung the title. A forward wins the ball back in midfield, then the left wing-back plays a one-two with him on the edge of the box and finishes.'}),
 'flick': (3857263, 'Germany', 1, 30, {
   'title': 'Spain 1–1 Germany', 'sub': 'World Cup, November 2022 · Germany’s equaliser',
   'note': 'Flick’s Germany, not Barcelona. The right-back wins the ball, the attack goes forward in two passes, and the centre-forward gets to the loose ball first to finish.'}),
 'ancelotti': (18241, 'Real Madrid', 2, 30, {
   'title': 'Real Madrid 4–1 Atlético Madrid', 'sub': 'Champions League final, May 2014 · Real Madrid’s second goal (extra time)',
   'note': 'Ancelotti’s first Real Madrid side, not the 2023–24 version. Patient possession late in extra time, then a midfielder runs at the defence and shoots; the keeper saves and the winger heads in the rebound.'}),
}
for mid, (match, team, n, mx, meta) in REAL.items():
    r = build(match, team, n, mx)
    d['RP'][mid] = {'labels': r['labels'], 'frames': r['frames'], 'nar': r['nar']}
    d['REAL'][mid] = meta
    t = meta['title']
    M[mid]['matches'] = [x for x in M[mid]['matches'] if not (x[0] in t or t in x[0])] + [[meta['title'], meta['sub'].split(' · ')[0], 'Rebuilt from match data in the Real move tab.']]

json.dump(d, open(P, 'w'), ensure_ascii=False, indent=1)
open(P, 'a').write('\n')
print('batch 1 written')
