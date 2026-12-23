"""Builds ../index.html: a lesson picker and the lessons. Each lesson is written twice, as notes and as easy-read slides:
level1.py has seven lessons of Level 1 and level2.py nine of Level 2, level3.py the fourteen of Level 3, level4.py the nine of Level 4 and level5.py the five of Level 5. notes.py with slides.py has The pitch as a map and The third man. Run: python3 build.py"""
import json,pathlib,re
import facts as X
import level1 as L
import level2 as L2
import level3 as L3
import level4 as L4
import level5 as L5
from notes import third, pmap, move, grid
from slides import slides_t, slides_m
h=pathlib.Path(__file__).parent; R=lambda f:(h/f).read_text()
# fun facts by page: two a lesson at most, never on the first page
FACTS={'space-time-numbers':{3:X.seconds,4:X.shrink},'pitch-map':{3:X.halb,4:X.bumps},'centre-and-half-spaces':{2:X.wembley},'positions-and-roles':{2:X.numbers},
 'reading-a-formation':{3:X.scot,4:X.offside},'why-the-shape-keeps-changing':{3:X.lahm},'the-four-moments':{3:X.klopp},'how-to-watch-a-match':{3:X.recall},'third-man':{2:X.fourth,4:X.ten},
 'make-the-pitch-big':{4:X.stoke},'help-the-player-on-the-ball':{3:X.rondo},'when-to-go-forward':{4:X.lost37},'press-delay-cover':{3:X.streak},'compact-and-balanced':{2:X.sacchi},'offside-as-a-weapon':{3:X.nasl},
 'more-better-placed-or-better':{3:X.doku},'two-against-one':{2:X.kerb},'what-formations-give-and-cost':{4:X.wm},
 'the-spare-player':{4:X.goalkick},'through-around-or-over':{3:X.dropkick},'between-the-lines':{4:X.raum},'overload-and-switch':{4:X.forty4},'breaking-a-low-block':{2:X.parkbus},'cutbacks-and-crosses':{3:X.twelve},'high-mid-or-low':{4:X.bolt},'triggers-and-traps':{3:X.maslov},
 'man-or-zone':{},'counter-press-or-drop':{4:X.km118},'rest-defence':{2:X.neuer},'the-counter-attack':{4:X.leicester},'attacking-set-plays':{4:X.throwin},'defending-set-plays':{4:X.delap},
 'the-game-model':{4:X.duel},'positional-play':{4:X.twenty},'relational-play':{2:X.lights},'the-high-press':{4:X.tick},'control-without-the-ball':{4:X.greece},'system-against-system':{2:X.shirts},'shots-and-xg':{4:X.holiday},'choosing-the-right-number':{4:X.helmet},'how-tactics-evolved':{4:X.eight},
 'build-around-your-players':{4:X.campos},'scout-the-opponent':{4:X.lehmann},'the-plan-and-plan-b':{4:X.pub},'change-the-match':{4:X.peacock},'review-it-honestly':{4:X.justice}}
N=dict(L.N,**L2.N,**L3.N,**L4.N,**L5.N,**{'pitch-map':pmap,'third-man':third}); S=dict(L.S,**L2.S,**L3.S,**L4.S,**L5.S,**{'pitch-map':slides_m,'third-man':slides_t})
INFO=dict(L.INFO,**L2.INFO,**L3.INFO,**L4.INFO,**L5.INFO,**{'pitch-map':('The pitch as a map','How to say exactly where the ball is',grid),'third-man':('The third man','How to reach a player you can’t pass to',move)})
SHELF=(('Level 1: The pitch',('space-time-numbers','pitch-map','centre-and-half-spaces')),('Level 1: The players',('positions-and-roles','reading-a-formation','why-the-shape-keeps-changing')),('Level 1: The match',('the-four-moments','how-to-watch-a-match')),('Level 2: Attacking',('make-the-pitch-big','help-the-player-on-the-ball','when-to-go-forward')),('Level 2: Defending',('press-delay-cover','compact-and-balanced','offside-as-a-weapon')),('Level 2: Winning an advantage',('more-better-placed-or-better','two-against-one','third-man','what-formations-give-and-cost')),
 ('Level 3: Build up and move forward',('the-spare-player','through-around-or-over','between-the-lines','overload-and-switch')),('Level 3: Make chances',('breaking-a-low-block','cutbacks-and-crosses')),('Level 3: Defend as a team',('high-mid-or-low','triggers-and-traps','man-or-zone')),('Level 3: When the ball changes hands',('counter-press-or-drop','rest-defence','the-counter-attack')),('Level 3: Set plays',('attacking-set-plays','defending-set-plays')),
 ('Level 4: Ways to play',('the-game-model','positional-play','relational-play','the-high-press','control-without-the-ball')),('Level 4: Compare and judge',('system-against-system','shots-and-xg','choosing-the-right-number','how-tactics-evolved')),
 ('Level 5: Prepare',('build-around-your-players','scout-the-opponent','the-plan-and-plan-b')),('Level 5: Play and learn',('change-the-match','review-it-honestly')))
ORDER=[k for _,ks in SHELF for k in ks]
# the levels that have a challenge, their first and last lessons, and their questions
LEVELS={n:[k for t,ks in SHELF if t.startswith(f'Level {n}') for k in ks] for n in (1,2,3,4,5)}; CLOSES={ks[-1]:n for n,ks in LEVELS.items()}
QS={n:json.loads(R(f'questions{n if n>1 else ""}.json')) for n in LEVELS}; FINAL=json.loads(R('final.json'))
for q in sum(QS.values(),[]): assert q['idea'] in ORDER,f"{q['id']} asks about {q['idea']}, which isn't a lesson"
# a formation, a score or “counter-press” never breaks across two lines: a word joiner goes in after each hyphen, in the text but not in the drawings
join=lambda p:''.join(q if q.startswith('<svg') else re.sub(r'>[^<]+',lambda m:re.sub(r'\b\d(?:-\d){2,3}\b|\b\d–\d\b|ounter-(?=press|attack)',lambda f:re.sub('[-–]',lambda g:f'\u2060{g[0]}\u2060',f[0]),m[0]),q) for q in re.split(r'(<svg.*?</svg>)',p,flags=re.S))
N,S=({k:[join(p) for p in v] for k,v in d.items()} for d in (N,S))
def book(k,title,notes,slides,f):
    n=''.join(f'<div class="leaf"><article class="sheet">'+(f'<header><span>{title}</span><span>{i}</span></header>' if i>1 else '')+p+f'<footer>Page {i} of {len(notes)}</footer></article>{f.get(i,"")}</div>' for i,p in enumerate(notes,1))
    s=''.join(f'<div class="leaf" data-t="{i}"><article class="sheet">{p}<footer>{i} of {len(slides)}</footer></article></div>' for i,p in enumerate(slides,1))
    i=ORDER.index(k)+1; n_=CLOSES.get(k); nx=f'<a class="next" href="#level-{n_}-challenge"><span>You’ve read all of Level {n_}</span><b>Take the Level {n_} challenge</b></a>' if n_ else f'<a class="next" href="#{ORDER[i]}"><span>Next lesson</span><b>{INFO[ORDER[i]][0]}</b></a>' if i<len(ORDER) else ''
    return f'<main data-k="{k}" hidden><div class="notes">{n}</div><div class="slides">{s}</div>{nx}</main>'
marks=R('marks.svg')
card=lambda k:f'<a href="#{k}"><svg viewBox="0 0 230 120" aria-hidden="true">{INFO[k][2]}</svg><h3>{INFO[k][0]}</h3><p>{INFO[k][1]}{"" if INFO[k][1].endswith("?") else "."}</p><span class="read">Read ✓</span></a>'
# a challenge closes each level, and the five badges sit under the lessons (challenge.js fills both in)
CHAL=lambda n:f'<a class="chal" data-lv="{n}" href="#level-{n}-challenge"><span data-pin></span><span><h3>The Level {n} challenge</h3><p></p></span><span class="go2"></span></a>'
MINE='<section class="mine"><h2>Your badges</h2><p>One for each level. They are kept in this browser.</p><ul></ul></section>'
shelf=''.join(f'<h2>{t}</h2><div>'+''.join(map(card,ks))+'</div>'+(CHAL(CLOSES[ks[-1]]) if ks[-1] in CLOSES else '') for t,ks in SHELF)
# the challenge's code goes in just before the page decides what to show
notes_js=R('notes.js').replace('const V=[',f"const QS={json.dumps(QS,ensure_ascii=False)},FINAL={json.dumps(FINAL)},FIRST={json.dumps({n:ks[0] for n,ks in LEVELS.items()})},TITLES={json.dumps({k:INFO[k][:2] for k in ORDER},ensure_ascii=False)};\n{R('badges.js')}{R('challenge.js')}const V=[",1)
html=f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pitch Theory visual notes</title>
<meta name="claude:search" content="A preview of forty-six football lessons for Pitch Theory: eight in Level 1, ten in Level 2, fourteen in Level 3, nine in Level 4 and five in Level 5. A lesson picker leads to typeset notes with playable line drawings. An easy-read switch changes them to slides with one idea each. A ten-question challenge closes each level and earns an animated badge: Eyes Up, Find Space, Get Stuck In, Work It Out, then Your Shout. In Level 4 the ten questions are ten looks at one made-up team. Level 5 ends with one match against a real manager: scout, plan, play, change and review.">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Next:wght@400;700&family=Newsreader:ital,opsz,wght@0,6..72,400..700;1,6..72,400..600&family=Public+Sans:wght@400..700&family=Shrikhand&display=swap">
<script>{R("theme.js")}</script>
<style>
{R("notes.css")}{R("challenge.css")}</style></head><body data-at="start">
<canvas class="lx-bg" aria-hidden="true"></canvas>
{marks}<div class="bar"><div><a href="#lessons" id="back" hidden><span>All</span>lessons</a><button type="button" id="dark" role="switch" aria-checked="false">Dark<i></i></button><button type="button" id="easy" role="switch" aria-checked="false">Easy read<i></i></button></div></div>
<main data-k=""><section class="pick"><h1>Pick a lesson</h1><p>Football ideas, explained with things you already know.</p>{shelf}{MINE}</section></main>
{"".join(book(k,INFO[k][0],N[k],S[k],FACTS[k]) for k in ORDER)}
{"".join(f'<main data-k="level-{n}-challenge" hidden><div class="test"></div></main>' for n in LEVELS)}
<script type="module">
const M={R("moves.json").replace("</","<\\/")},L1={json.dumps({**json.loads(R("level1.json")),**json.loads(R("level2.json")),**json.loads(R("level3.json")),**json.loads(R("level4.json")),**json.loads(R("level5.json"))},ensure_ascii=False).replace("</","<\\/")};
{R("board.js")}
{R("stands.js")}
{notes_js}</script>
</body></html>'''
# only when run directly: build_site.py imports this file to make the website's course pages
if __name__=='__main__':
    (h.parent/'index.html').write_text(html)
    words=lambda s:len(re.sub(r'<(svg|button).*?</\1>|<[^>]+>',' ',s,flags=re.S).split())
    for k in ORDER: print(k,[words(x) for x in N[k]],[words(x) for x in S[k]])
