"""The drawings for The third man."""
import math, pathlib

# ---------- drawing helpers. Dashed = the ball travels, solid = a player runs (same as the course boards) ----------
def line(x1, y1, x2, y2, c='pass', a=15, b=17, bend=0, id=''):
    """Arrow from one player to another, trimmed so it never touches the discs."""
    cx, cy = (x1+x2)/2, (y1+y2)/2
    d = math.hypot(x2-x1, y2-y1); nx, ny = -(y2-y1)/d, (x2-x1)/d
    cx, cy = cx+nx*bend, cy+ny*bend
    def toward(px, py, qx, qy, r):
        k = math.hypot(qx-px, qy-py); return px+(qx-px)*r/k, py+(qy-py)*r/k
    s = toward(x1, y1, cx, cy, a); e = toward(x2, y2, cx, cy, b)
    return f'<path data-id="{id}" class="{c}" marker-end="url(#{"hr" if "bad" in c else "h"})" d="M{s[0]:.1f} {s[1]:.1f}Q{cx:.1f} {cy:.1f} {e[0]:.1f} {e[1]:.1f}"/>'
def us(x, y, n, id=''): return f'<g class="us" data-id="{id or n}" transform="translate({x} {y})"><circle r="12.5"/><text y="4.5">{n}</text></g>'
def them(x, y, id=''): return f'<circle class="them" data-id="{id}" transform="translate({x} {y})" r="11"/>'
def ghost(x, y): return f'<circle class="ghost" cx="{x}" cy="{y}" r="12"/>'
def ball(x, y): return f'<circle class="ball" data-id="b" transform="translate({x} {y})" r="5"/>'
def path(id, d): return f'<path class="none" data-id="{id}" d="{d}"/>'
def t(x, y, s, a='middle', c=''): return f'<text class="lb {c}" x="{x}" y="{y}" text-anchor="{a}">{s}</text>'
def cone(x, y, tx, ty, L=70, w=17, r=13, id=''):
    if id:
        q=math.tan(math.radians(w))*L; return f'<path class="cone" data-cone="{x},{y}" transform="translate({x} {y}) rotate({math.degrees(math.atan2(ty-y,tx-x)):.1f})" d="M{r} 0L{L} {-q:.1f}V{q:.1f}Z"/>'
    g = math.atan2(ty-y, tx-x); w = math.radians(w)
    p = [(x+math.cos(g)*r, y+math.sin(g)*r)] + [(x+math.cos(g+s*w)*L, y+math.sin(g+s*w)*L) for s in (-1, 1)]
    return '<path class="cone" d="M'+'L'.join(f'{a:.1f} {b:.1f}' for a, b in p)+'Z"/>'
def cross(x, y): return f'<path class="bad" d="M{x-6} {y-6}l12 12m0-12l-12 12"/>'
import json
def fig(h, body, alt, cap='', cls='', play=None, btn='Play'):
    if isinstance(play, list): play = {btn: play}
    ctl = '<div class="ctl">'+''.join(f"<button type='button' data-play='{json.dumps(v)}'>{k}</button>" for k,v in play.items())+'</div>' if play else ''
    return f'<figure class="{cls}"><svg viewBox="9 0 364 {h}" role="img" aria-label="{alt}">{body}</svg>' + (f'<figcaption>{cap}</figcaption>' if cap else '') + ctl + '</figure>'
def rule(s): return f'<aside><b>Rule</b><p>{s}</p></aside>'

# ---------- the drawings ----------
def desk(x, y): return f'<rect class="desk" x="{x-24}" y="{y-34}" width="48" height="17" rx="2"/>'
def head(x, y, on=1): return f'<circle class="{"kid" if on else "them"}" cx="{x}" cy="{y}" r="11"/>'
note = fig(206,
    '<path class="wall" d="M10 10H370"/><path class="win" d="M222 10H310"/>' + t(330, 29, 'Window', c='q')
    + desk(50,158)+desk(265,74)+desk(250,158)
    + '<path class="bad dash" d="M66 158H122"/>' + cross(128,158)
    + line(50,158,265,74,bend=-4,b=19,id='l1')+line(265,74,250,158,a=17,b=17,bend=-60,id='l2')+path('l0','M66 158H136')
    + head(50,158)+head(150,158,0)+head(265,74)+head(250,158)
    + t(50,190,'You')+t(150,190,'Teacher')+t(250,190,'Maya')+t(292,79,'Sam','start')
    + '<g data-id="b" transform="translate(74 140)"><rect class="k f" x="-8" y="-6" width="16" height="12"/><path class="k t" d="M-4 -1.500H4M-4 2H2"/></g>',
    'A classroom from above. The teacher stands between you and Maya. The note goes from you to Sam, then from Sam to Maya.', play={'Throw it straight':[[['b','l0']],'Caught. The teacher reads it out loud.'],'Hand it to Sam':[[['b','l1']],[['b','l2']],'Delivered. The teacher was always one line behind.']})
grass = fig(206,
    '<path class="pl" d="M10 10H370V200H10Z"/><path class="pl" d="M95 10V200"/>'
    + '<path class="bad dash" d="M72 158H122"/>' + cross(128,158)
    + line(50,158,265,74,bend=-4,id='l1')+line(265,74,250,158,bend=-60,id='l2')
    + us(50,158,6)+them(150,158)+us(265,74,9)+them(293,66)+us(250,158,8)+ball(66,146)
    + line(263,158,340,158,'run',2,0,id='run')
    + t(150,190,'Opponent')+t(250,190,'Third man')+t(300,46,'Defender'),
    'The same drawing on a pitch. An opponent stands between the 6 and the 8. The ball goes from the 6 to the 9, then from the 9 to the 8, who runs on.',
    'The same drawing, on grass. A dashed line is the ball, a solid line is a run.', play=[[['b','l1']],[['b','l2']],[['8','run'],['b','run',14,10]]], btn='Play the move')

def cup(x, y): return f'<path class="cup" d="M{x-17} {y-38}H{x+17}L{x+24} {y}H{x-24}Z"/>'
def eye(x, y, tx, ty):
    g = math.atan2(ty-y, tx-x); return f'<path class="eye" d="M{x-15} {y}Q{x} {y-14} {x+15} {y}Q{x} {y+14} {x-15} {y}Z"/><circle class="pup" cx="{x+math.cos(g)*4:.1f}" cy="{y+math.sin(g)*2.6:.1f}" r="4"/>'
cups = fig(196,
    ''.join(f'<path class="gaze" d="M{x} 154L{190+d} 72"/>' for x, d in ((110,-12),(190,0),(270,12)))
    + '<path class="wall" d="M60 112H360"/><circle class="ball" data-id="b" transform="translate(342 105)" r="6"/>'+cup(100,112)+'<g data-id="c">'+cup(190,60)+'</g>'+cup(280,112)+path('up','M0 52V0')+path('dn','M0 0V52')+path('in','M342 105H280') + '<path class="run" marker-end="url(#h)" d="M334 105H310"/>'
    + eye(110,168,190,60)+eye(190,168,190,60)+eye(270,168,190,60)
    + t(222,36,'The cup you watch','start')+t(342,92,'Ball'),
    'Three cups. Three eyes all look at the lifted middle cup while the ball slides under the cup on the right.', play=[[['c','up'],['b','in']],[['c','dn']],'Did you see the ball go?'], btn='Lift the cup')
eyes = fig(214,
    '<path class="pl" d="M10 10H370V204H10Z"/><path class="pl" d="M370 62H320V152H370"/>'
    + cone(128,118,203,64,80,id=1)+cone(262,44,203,64,42,20,id=1)+cone(282,122,203,64,76,id=1)+line(36,96,215,52,id='l1',b=19)
    + line(70,172,240,172,'run',15,0) + ghost(70,172)
    + them(128,118)+them(262,44)+them(282,122)+us(36,96,6)+us(215,52,9)+ball(201,62)+us(95,172,8)+path('run','M70 172H255')+path('l0','M52 100L201 62')
    + t(180,193,'Nobody is looking here')+t(200,30,'Everybody is looking here'),
    'Three defenders all look at the 9, who has the ball. The 8 runs behind their backs.',
    'The shaded wedges show where each defender is looking.', play=[[['b','l0','cones']],[['8','run']]], btn='Pass to the 9')

face = fig(150,
    '<path class="pl" d="M182 12V104M372 12V104"/>'
    '<path class="pl" d="M182 38H172V78H182M372 38H362V78H372"/>'
    + cone(100,58,20,58,84,30)+them(127,58)+us(100,58,9)+ball(84,58)
    + cone(232,58,360,58,122,24)+us(232,58,8)+ball(250,58)
    + t(92,128,'The 9 sees')+t(92,145,'their own half')+t(290,128,'The 8 sees')+t(290,145,'the goal and every run'),
    'Left: the 9 has their back to the goal and a defender behind them. Right: the 8 faces the goal and sees everything.')
relay = fig(92,
    '<path class="wall" d="M10 22H370M10 66H370"/>'
    + '<circle class="kid" cx="60" cy="44" r="11"/><path class="baton" d="M76 44H94"/>'
    + line(94,44,150,44,'pass',5,0) + ghost(196,44) + '<circle class="kid" cx="236" cy="44" r="11"/>' + line(236,44,330,44,'run',14,0)
    + t(60,86,'Baton on its way')+t(262,86,'Already running'),
    'A relay track. The next runner has already left the starting mark while the baton is still on its way.')
timing = '<figure class="timing"><svg viewBox="9 0 364 196" role="img" aria-label="You are the 8. The 4 will pass to the 9. Press Run at the right moment.">'+('<path class="pl" d="M10 10H370V186H10ZM370 46H318V150H370M96 10V186"/>'
    + '<path class="run hide" data-id="run" marker-end="url(#h)" d="M152 150H262"/>'
    + them(94,130)+them(270,56,'cb')+them(312,142,'c2')+us(38,100,4)+us(244,66,9)+us(134,150,8)+ball(54,107))+'</svg><div class="ctl"><p aria-live="polite">You are the 8, and the 4 is about to pass to the 9. Press Run when you think it’s time.</p><button type="button">Start</button></div></figure>'

final = fig(262,
    '<path class="pl" d="M10 10H362V252H10Z"/><path class="pl" d="M362 62H282V200H362M362 98H334V164H362"/><path class="goal" d="M362 114H372V148H362"/>'
    + line(72,170,158,214,id='l1')+line(158,214,250,150,b=18,id='l2')+line(250,150,304,84,b=18,id='l3')+line(304,84,364,124,a=15,b=0,id='l4')+path('m','M84 112Q165 139 250 150')+path('d','M168 42L304 84')
    + line(84,112,250,150,'run',13,17,bend=8)+line(168,42,304,84,'run',13,17)
    + ghost(84,112)+ghost(168,42)
    + ''.join(f'<g class="nm"><circle cx="{x}" cy="{y}" r="8.5"/><text x="{x}" y="{y+4.4}">{n}</text></g>' for x,y,n in ((108,200,1),(214,192,2),(262,112,3)))
    + ''.join(f'<circle class="usd" data-id="{i}" transform="translate({x} {y})" r="8"/>' for i,x,y in (('me',72,170),('al',158,214),('mac',250,150),('di',304,84)))+ball(84,178)
    + t(56,152,'Messi')+t(158,240,'Álvarez')+t(100,92,'Mac Allister')+t(214,34,'Di María','start'),
    'The goal drawn from above. Messi plays to Álvarez, Álvarez plays first time to Mac Allister, who has run through the middle and slides it across to Di María, who scores.',
    'Simplified, with positions placed by eye. Argentina attack to the right.', play=[[['b','l1']],[['b','l2'],['mac','m']],[['b','l3'],['di','d']],[['b','l4']],'2–0.'], btn='Play the goal')
lost = fig(186,
    '<path class="pl" d="M10 10H370V176H10Z"/><path class="pl" d="M10 48H50V138H10"/>'
    + line(222,66,72,92,'bad',14,0,id='go')+path('p','M124 128L208 72')
    + them(222,66,'x')+us(248,74,9)+ball(208,72)+us(312,128,8)+us(112,136,6)+them(180,120)
    + t(306,160,'Gone past the ball')+t(118,56,'Straight at your goal'),
    'An opponent has won the ball from the 9 in the centre and runs at your goal, while the 8 is on the wrong side of the ball.', play=[[['b','p']],[['x','go'],['b','go',-14,6]]], btn='Play the mistake')
def tap(x, y, n): return f'<g class="us tap" data-id="{n}" data-k="{n}" transform="translate({x} {y})"><circle class="hit" r="22"/><circle class="ring" r="17"/><circle r="12.5"/><text y="4.5">{n}</text></g>'
quiz = fig(230,
    '<path class="pl" d="M10 10H370V220H10Z"/><path class="pl" d="M370 62H314V168H370"/>'
    + line(45,125,190,72,id='l1') + '<g id="ans">' + line(190,72,212,168,id='l2') + line(226,168,306,150,'run',2,0,id='run') + '</g>'
    + them(217,62)+them(126,146)+them(322,48)+them(330,190)
    + us(45,125,4)+ball(61,114)+us(190,72,10)+tap(80,40,'A')+tap(292,50,'B')+tap(212,168,'C')+tap(300,194,'D'),
    'The 4 has the ball and passes to the 10, who has a defender behind them. A is level with the 4 on the wing, B is marked up front, C is behind an opponent facing the goal, D is marked on the far wing.', cls='quiz')

def auto(x, y, r, on=1): return f'<g transform="translate({x} {y}) rotate({r})"><rect class="{"car on" if on else "car"}" x="-24" y="-12" width="48" height="24" rx="7"/><path class="glass" d="M8 -8Q12 0 8 8M-13 -8V8"/></g>'
cars = fig(120,
    '<path class="wall" d="M10 18H172M10 72H172M200 18H362M200 72H362"/>'
    + cone(126,45,60,45,70,9,24)+auto(126,45,0)+line(98,45,34,45,'pass',4,0)
    + cone(236,45,360,45,118,13,26)+auto(236,45,0)+line(264,45,336,45,'run',4,0)
    + t(91,94,'Backwards')+t(91,111,'You see a little')+t(281,94,'Forwards')+t(281,111,'You see it all'),
    'The same street twice. A car reversing sees a narrow strip behind it. A car driving forwards sees the whole street.')
