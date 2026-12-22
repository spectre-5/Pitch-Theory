"""Drawings for Level 1. Same signs as third.py: green is your team, open circles are the other team, dashed is the ball, solid is a run."""
import math
from third import fig, line, us, them, ball, t, cone, auto, cross, ghost, path
def front(x,y,s,c='pp',arm=''): return f'<g class="{c}" transform="translate({x} {y}) scale({s})"><path d="M-5 -14L-6 0H-1L0 -12L1 0H6L5 -14Z"/>{arm}<path d="M-10 -30Q0 -36 10 -30L8 -11H-8Z"/><circle cy="-42" r="7"/></g>'
def top(x,y,r=0,c='pp'): return f'<g class="{c}" transform="translate({x} {y}) rotate({r})"><ellipse rx="7" ry="14"/><circle cx="1" r="7"/></g>'
def k(d,c='k'): return f'<path class="{c}" d="{d}"/>'
def press(x1,y1,x2,y2,b=16): return line(x1,y1,x2,y2,'chase',14,b)
def mini(x,y,w,pts,ring=None,r=3.6,opp=()):
    """A small pitch. Points are metres on 105 by 68, attacking to the right."""
    s=w/105; h=68*s; P=lambda p:(x+p[0]*s,y+p[1]*s)
    o=f'<path class="pl" d="M{x} {y}h{w}v{h:.1f}h-{w}ZM{x+w/2} {y}v{h:.1f}M{x} {y+13.8*s:.1f}h{16.5*s:.1f}v{40.3*s:.1f}h-{16.5*s:.1f}M{x+w} {y+13.8*s:.1f}h-{16.5*s:.1f}v{40.3*s:.1f}h{16.5*s:.1f}"/>'
    for i,p in enumerate(pts): a,b=P(p); o+=f'<circle class="dot" cx="{a:.1f}" cy="{b:.1f}" r="{r}"/>'+(f'<circle class="ringd" cx="{a:.1f}" cy="{b:.1f}" r="{r+4}"/>' if ring==i else '')
    for p in opp: a,b=P(p); o+=f'<circle class="them" transform="translate({a:.1f} {b:.1f})" r="{r}"/>'
    return o
sofa=lambda x,y,w:k(f'M{x} {y-34}h{w}v24h-{w}Z','k f')+k(f'M{x-8} {y-22}h12v22h-12ZM{x+w-4} {y-22}h12v22h-12ZM{x+4} {y-14}h{w-8}v14h-{w-8}Z','k w')

# ---------- 1.1 Space, time and numbers
road=fig(176, ''.join(k(f'M10 {y-26}H370M10 {y+18}H370','wall')+f'<circle class="kid" cx="46" cy="{y-4}" r="11"/>'+auto(x,y-4,180,0).replace('glass','glass dk') for y,x in((42,320),(126,112)))
    +line(292,38,70,38,'pass',4,0)+t(190,82,'Far away: plenty of time')+t(190,166,'Close: stay where you are'),
    'A person waiting to cross a road, twice. First the car is far away. Then it is close.')
gaps=fig(176, k('M10 10H370V76H10ZM10 94H370V160H10Z','pl')+us(46,38,8)+ball(60,48)+them(326,38)+press(326,38,46,38,22)+us(46,122,8)+ball(60,132)+them(104,122)+press(104,122,46,122,22)
    +t(190,66,'10 metres: about 1.4 seconds')+t(222,126,'2 metres: about 0.3 seconds'),
    'A player with the ball, twice. A defender 10 metres away takes about 1.4 seconds to arrive. One 2 metres away takes about 0.3.','A defender running at seven metres a second.')
toddlers=fig(196, k('M10 160H370','wall')+front(62,160,1.15,'me')+front(122,160,2,'pp','<path d="M-9 -28L-24 -22L-22 -17L-7 -21Z"/>')+front(292,160,1.15,'me','<path d="M8 -28L20 -34L22 -30L9 -22Z"/>')
    +k('M306 118h52v6h-52ZM312 124V160M352 124V160','k f')+k('M322 98h20v20h-20ZM320 93h24v6h-24Z','k w')+''.join(f'<circle class="inkf" cx="{x}" cy="{y}" r="2"/>' for x,y in((328,106),(335,111),(337,104)))
    +t(92,184,'Being watched')+t(300,184,'Free'),
    'A parent holds on to one toddler. The other toddler is alone, next to the biscuit tin.')
bothways=fig(156, k('M10 18H370M10 82H370','wall')+cone(190,108,40,52,120,13,13)+cone(190,108,340,52,120,13,13)+auto(58,50,0,0).replace('glass','glass dk')+auto(322,50,180,0).replace('glass','glass dk')+'<circle class="kid" cx="190" cy="108" r="11"/>'+t(190,142,'Left, right, then go'),
    'A person at the kerb looks left and right before crossing.')
scan=fig(156, k('M10 10H370V146H10Z','pl')+cone(200,64,92,34,122,15,13)+cone(200,64,304,98,122,15,13)+them(92,34)+them(304,98)+us(200,64,8)+ball(66,120)+line(66,120,200,64,b=20,a=8)+t(136,134,'Ball on its way','start'),
    'A midfielder looks over both shoulders while the ball is still on its way, and finds an opponent on each side.')
def seats(x,on): return ''.join(f'<circle class="{"inkf" if on else "seat"}" cx="{x+c*19}" cy="{88+r*20}" r="5.5"/>' for r in range(4) for c in range(7))
cinema=fig(190, k('M10 14H182V170H10ZM198 14H370V170H198Z','wall nf')+k('M34 34H158','win')+k('M222 34H346','wall dash')+t(96,56,'The film')+t(284,56,'No film')+seats(39,1)+seats(227,0)+'<circle class="kid" cx="284" cy="128" r="8"/>'+t(284,186,'So much room'),
    'Two cinema rooms. One is full and has the film. The other is empty, with one person sitting alone and no film.')
corner=fig(190, k('M10 10H370V170H10ZM370 42H318V138H370M190 10V170','pl')+k('M370 10v-16l-13 5l13 5','k w')+us(346,28,11)+us(90,124,6)+ball(104,134)+us(134,92,8)+them(118,136)+them(152,112)+them(168,76)+them(210,120)+t(282,32,'So much room')+t(122,162,'The game'),
    'A player stands alone by the far corner flag, while the ball and everybody else are at the other end.')
# ---------- 1.3 The centre and the half-spaces
door=fig(196, k('M10 14H160M220 14H370','wall')+k('M160 14A60 60 0 0 1 212 62','k t')+k('M160 14L208 60')+t(190,10,'')+''.join(line(x,y,190,30,'gaze',18,6).replace(' marker-end="url(#h)"','') for x,y in((76,118),(190,136),(304,118)))
    +top(76,118,-40)+top(190,136,-90)+top(304,118,-140)+t(76,160,'“I went last time”')+t(190,176,'“Not me”')+t(304,160,'“You’re closer”')+t(254,34,'Ding dong','start'),
    'A front door seen from above, with three people the same distance away. Each one thinks somebody else should answer it.')
doorway=fig(176, k('M10 14H370V160H10ZM190 14V62M190 112V160','wall nf')+cone(190,87,50,87,120,26,12)+cone(190,87,330,87,120,26,12)+'<circle class="kid" cx="190" cy="87" r="11"/>'+t(70,36,'Kitchen')+t(306,36,'Living room')+k('M26 122h40v24h-40ZM290 118h64v28h-64Z','k f'),
    'A person stands in the doorway between a kitchen and a living room, and can see into both.')
halfsee=fig(190, k('M10 10H370V180H10ZM370 52H300V138H370','pl')+k('M370 82h-12M370 108h-12','goal')+k('M10 45H370V73H10Z','b2')+cone(150,59,362,96,190,10,13)+cone(150,59,320,24,170,7,13)+us(150,59,10)+t(336,30,'Wing')+t(336,99,'Goal')+t(60,64,'Half-space'),
    'A player in the left half-space, facing forward, can see both the wing and the goal.')
bars=fig(160, ''.join(f'<rect class="{c}" x="112" y="{y}" width="{v*2.9:.0f}" height="26"/>'+t(104,y+18,n,'end')+t(112+v*2.9+8,y+18,v,'start','b') for n,v,y,c in(('Germany',72,10,'dotk'),('Spain',55,58,'dot'),('Average',38,106,'b1')))
    +t(120,28,'Out in the group stage','start','inv')+t(120,76,'Champions','start','inv')+t(112,152,'Passes into the middle per game','start','q'),
    'Passes into the middle per game at the 2023 Women’s World Cup. Germany 72, out in the group stage. Spain 55, champions. The average team 38.')
threecb=fig(190, k('M10 10H370V180H10ZM370 52H318V138H370','pl')+us(186,62,10)+ball(200,72)+them(276,56)+them(284,98)+them(276,146)+press(276,56,186,62,28)+t(236,40,'One goes')+t(236,126,'Two stay')+us(70,96,6),
    'Three centre-backs. One steps out to the 10 and the other two stay in front of goal.')
marked=fig(150, k('M10 34H176V84H10ZM204 34H370V84H204Z','b2')+us(84,59,10)+them(106,56)+us(286,59,10)+them(230,26)+them(338,26)+them(330,96)+t(93,118,'In the half-space')+t(93,136,'and marked')+t(287,118,'In the half-space')+t(287,136,'and free'),
    'Two players in the half-space. One has an opponent right next to them. The other has three opponents near, but none close.')
# ---------- 1.4 Positions and roles
kitchen=fig(186, front(110,142,1.9,'me')+front(270,142,1.9,'me')+k('M30 112H350V122H30ZM40 122V160M340 122V160','k f')+k('M86 104h52v8h-52Z','k w')+k('M94 104l22 -7l2 7M122 104v-6M128 104v-6M134 104v-6')+k('M248 96h44v16h-44Z','k w')+k('M248 102q5 5 11 0t11 0t11 0t11 0M259 96v-8M270 96v-9M281 96v-8')+t(110,178,'Chops')+t(270,178,'Bakes'),
    'Two cooks stand at the same counter. One chops and one bakes.')
twoways=fig(186, k('M10 12H370M10 12V176M370 12V176M190 12V176','pl')+us(80,70,3)+us(232,64,11)+line(80,70,336,40,'run',16,0,bend=-52)+line(80,70,196,146,'run',16,0,bend=26)+t(140,26,'Outside')+t(140,164,'Inside'),
    'A left-back with two possible runs. One goes round the outside of the winger. The other goes inside to midfield.')
daly=fig(196, k('M10 10H370V186H10ZM190 10V186M10 56H62V140H10M370 56H318V140H370','pl')+us(98,38,3)+us(304,98,9)+line(98,38,304,98,'run',17,18,bend=-12)+t(98,70,'England, 2022')+t(98,88,'Left-back')+t(262,130,'Villa, 2022–23')+t(262,148,'Striker, 22 goals'),
    'Rachel Daly was a left-back for England in 2022 and a striker for Aston Villa in 2022 to 2023, when she scored 22 goals.')
arsenal=fig(196, k('M10 10H370V186H10ZM190 10V186','pl')+ghost(96,38)+line(96,38,170,110,'run',14,17)+us(170,110,3)+us(166,148,6)+us(270,30,11)+line(270,30,346,30,'run',16,0)+t(228,114,'Zinchenko')+t(286,62,'Martinelli'),
    'Zinchenko starts at left-back and moves into midfield next to the 6. Martinelli stays wide on the left.')
tally=fig(160, k('M10 12H370M10 56H370M10 100H370M10 144H370','pl')+t(16,40,'Outside','start')+t(16,84,'Inside','start')+t(16,128,'Stays home','start')+''.join(k(f'M{x} {y}v20') for y,n in((24,2),(68,4),(112,1)) for x in range(130,130+n*14,14))+k('M122 86L180 70'),
    'A tally chart with three rows: outside, inside and stays home. Inside has the most marks.')
# ---------- 1.5 Reading a formation
def row(xs,y,c='pp'): return ''.join(front(x,y,1,c) for x in xs)
schoolphoto=fig(238, row((90,137,184,231),52)+k('M66 52H255V59H66Z','k f')+row((137,184),112)+k('M112 112H209V119H112Z','k f')+row((114,160,207),172)+k('M90 172H231V179H90Z','k f')+row((160,),232)+k('M10 232H320','wall')+''.join(t(300,y,n,'middle','b') for n,y in((4,34),(2,94),(3,154),(1,214))),
    'A school photo with four rows: four people at the back, then two, then three, then one.')
F442=[(6,34),(24,10),(20,26),(20,42),(24,58),(46,10),(43,26),(43,42),(46,58),(72,27),(72,41)]; F433=[(6,34),(24,10),(20,26),(20,42),(24,58),(46,17),(42,34),(46,51),(72,10),(78,34),(72,58)]
F352=[(6,34),(22,18),(20,34),(22,50),(48,6),(44,21),(42,34),(44,47),(48,62),(72,27),(72,41)]; F3241=[(8,34),(34,17),(31,34),(34,51),(50,27),(50,41),(71,6),(71,25),(71,43),(71,62),(87,34)]
three=fig(104, ''.join(mini(x,6,112,f,r=2.7)+t(x+56,96,n,'middle','b') for x,f,n in((10,F442,'4-4-2'),(134,F433,'4-3-3'),(258,F352,'3-5-2'))),
    'Three small pitches showing a 4-4-2, a 4-3-3 and a 3-5-2.')
def tbl(x): return k(f'M{x} 52h64v60h-64Z','k f')
fridge=fig(176, tbl(62)+top(94,36,90)+top(94,128,-90)+top(46,82,0)+top(142,82,180)+k('M194 20V150','pl')+tbl(222)+top(254,36,90)+top(254,128,-90)+top(206,82,0)+k('M332 14h36v34h-36Z','k f')+k('M338 14v34')+ghost(302,82)+line(302,82,346,58,'run',12,0)+top(350,66,-90,'me')+t(94,168,'One photo')+t(276,168,'A second later'),
    'A family of four round a table, then the same family a second later, with one person at the fridge.')
eng=[(34,105),(92,34),(82,82),(82,128),(92,176),(158,78),(158,132),(238,34),(234,105),(238,176),(316,105)]
england=fig(212, k('M10 10H370V200H10ZM190 10V200M10 52H66V158H10M370 52H314V158H370','pl')+''.join(us(x,y,'',f'p{i}') for i,(x,y) in enumerate(eng))+t(158,62,'Walsh')+t(158,155,'Stanway')+t(234,128,'Kirby')+t(330,88,'White'),
    'England’s 4-2-3-1, attacking to the right: four defenders, Walsh and Stanway side by side, a row of three with Kirby in the middle, and White up front.','Simplified. Only the players named in the text are labelled.')
deep=[(6,34),(20,6),(17,20),(16,34),(17,48),(20,62),(32,20),(31,34),(32,48),(46,27),(46,41)]; high=[(18,34),(66,5),(42,20),(40,34),(42,48),(66,63),(60,22),(58,34),(60,46),(84,27),(84,41)]
highlow=fig(142, mini(10,8,170,deep,r=4)+mini(200,8,170,high,r=4)+t(95,138,'5-3-2, sitting back')+t(285,138,'5-3-2, going forward'),
    'The same formation twice. On the left the team sits near its own goal. On the right the wing-backs and the back row have moved far up the pitch.')
# ---------- 1.6 Why the shape keeps changing
umbrella=fig(186, k('M26 92Q34 28 100 24Q166 28 174 92Q162 80 150 92Q138 80 125 92Q112 80 100 92Q88 80 75 92Q62 80 50 92Q38 80 26 92Z','k w')+k('M100 24V14M100 92V140q0 10 -9 10t-9 -9M100 24Q78 50 75 92M100 24Q122 50 125 92')+''.join(k(f'M{x} {y}l-4 10','k t') for x,y in((20,18),(48,8),(152,10),(184,26),(12,54),(188,58)))
    +k('M284 24L298 118H270Z','k w')+k('M284 24V14M284 118V140q0 10 -9 10t-9 -9M284 24V118')+t(100,176,'Rain: make it big')+t(284,176,'No rain: make it small'),
    'The same umbrella twice: open in the rain, and folded when it is dry.')
SMALL=[(5,34),(21,18),(19,29),(19,40),(21,51),(33,17),(31,29),(31,40),(33,52),(45,29),(45,41)]
bigsmall=fig(142, mini(10,8,170,F3241,r=4)+mini(200,8,170,SMALL,r=4)+t(95,138,'With the ball: big')+t(285,138,'Without it: small'),
    'The same team twice. With the ball they are spread across the whole pitch. Without it they are close together near their own goal.')
sofashuffle=fig(152, sofa(20,112,144)+''.join(front(x,98,.95,c) for x,c in((42,'pp'),(76,'pp'),(110,'pp'),(144,'me')))+k('M192 20V124','pl')+sofa(214,112,116)+''.join(front(x,98,.95) for x in(236,272,308))+front(356,122,.95,'me')+t(92,142,'Four on a sofa')+t(284,142,'One gets up, three move'),
    'Four people squeezed on a sofa. When one gets up, the other three spread out.')
F442b=[(8,34),(29,10),(27,26),(27,42),(29,58),(47,10),(45,26),(45,42),(47,58),(62,27),(62,41)]
city=fig(150, mini(10,8,174,[(8,34),(34,17),(31,34),(34,51),(50,27),(50,43),(71,6),(71,25),(71,43),(71,62),(87,34)],5,r=3.4)+mini(196,8,174,F442b,3,r=3.4)+t(97,136,'With the ball: 3-2-4-1')+t(283,136,'Without it: 4-4-2'),
    'Manchester City twice. With the ball they are a 3-2-4-1 with Stones in midfield. Without it they are a 4-4-2 with Stones in defence.','The ring marks John Stones.')
def frame(x,p,on=0): return f'<rect class="k {"w" if on else "f"}" x="{x}" y="34" width="62" height="50"/>'+''.join(f'<circle class="dot" cx="{x+a}" cy="{34+b}" r="3"/>' for a,b in p)
film=fig(136, k('M10 20H370V98H10Z','k f')+''.join(f'<rect class="inkf" x="{x}" y="{y}" width="8" height="5"/>' for x in range(18,366,18) for y in(24,89))
    +frame(20,((12,14),(12,36),(28,14),(28,36),(46,25)),1)+frame(90,((12,12),(14,38),(34,10),(32,30),(52,20)))+frame(160,((10,8),(12,42),(30,25),(48,8),(50,40)))+frame(230,((18,18),(18,32),(30,16),(30,34),(42,25)))+frame(300,((10,10),(20,36),(36,18),(44,40),(54,12)))+t(51,122,'The graphic')+t(230,122,'The match'),
    'A strip of film with five frames. The first is the graphic shown before kick-off. The players stand differently in every other frame.')
# ---------- 1.7 The four moments
remote=fig(186, sofa(60,150,260)+front(104,132,1.6,'me','<path d="M6 -28L26 -34L27 -29L7 -21Z"/>')+front(276,132,1.6,'pp','<path d="M-6 -28L-26 -34L-27 -29L-7 -21Z"/>')+'<g transform="translate(190 70) rotate(-18)"><rect class="k f" x="-20" y="-7" width="40" height="14" rx="4"/><circle class="inkf" cx="-12" r="2.4"/><circle class="inkf" cx="-4" r="2.4"/><circle class="inkf" cx="4" r="2.4"/></g>'+t(190,42,'Whose is it?')+t(104,176,'You')+t(276,176,'Your sister'),
    'Two people on a sofa, both reaching for the same TV remote.')
def arc(a,b):
    R=62;p=lambda d:(190+R*1.7*math.cos(math.radians(d)),96+R*math.sin(math.radians(d))); s,m,e=p(a),p((a+b)/2),p(b); cx,cy=2*m[0]-(s[0]+e[0])/2,2*m[1]-(s[1]+e[1])/2
    return f'<path class="run" marker-end="url(#h)" d="M{s[0]:.0f} {s[1]:.0f}Q{cx:.0f} {cy:.0f} {e[0]:.0f} {e[1]:.0f}"/>'
circle=fig(196, arc(200,250)+arc(-70,-20)+arc(20,70)+arc(110,160)+t(76,101,'We have it','middle','b')+t(190,37,'We lose it','middle')+t(306,101,'They have it','middle','b')+t(190,165,'We win it','middle')+t(190,101,'Round and round','middle','q'),
    'A circle with four stops: we have it, we lose it, they have it, we win it.')
def busv(x,d=0): return k(f'M{x} 40h92v52h-92Z','k w')+k(f'M{x+6} 48h16v18h-16ZM{x+28} 48h16v18h-16ZM{x+50} 48h16v18h-16Z','k f')+k(f'M{x+72} 48h14v44h-14Z','k '+('f' if d else ''))+''.join(f'<circle class="k f" cx="{c}" cy="94" r="8"/>' for c in(x+20,x+60))
bus=fig(146, k('M10 102H176M204 102H370','wall')+busv(18,1)+front(148,102,1.15,'me')+line(142,80,118,80,'run',0,0)+busv(268)+front(220,102,1.15,'me')+k('M264 60h-12M264 74h-18M264 88h-12','k t')+t(93,132,'Doors open: run')+t(287,132,'Too late: wait'),
    'A bus with its doors open and a person running to it. Then a bus driving off, while the person stays at the stop.')
chasedrop=fig(196, k('M10 10H370V186H10ZM10 56H62V140H10M190 10V186','pl')+k('M10 84h-6v28h6','goal')+them(262,84)+ball(250,94)+us(206,96,6)+line(206,96,262,84,'run',14,18)+us(196,150,8)+line(196,150,84,118,'run',16,0)+t(240,60,'Chase it')+t(140,164,'Drop back'),
    'Your team has just lost the ball. One player chases it. Another runs back towards their own goal.')
spain=fig(252, k('M10 10H362V242H10ZM362 58H282V194H362M362 94H334V158H362','pl')+k('M362 110H372V144H362','goal')
    +line(148,140,214,68,id='l1')+line(214,68,298,64,b=18,id='l2',bend=6)+line(298,64,364,141,a=15,b=0,id='l3')+line(104,30,298,64,'run',14,18,bend=-34,id='run')+path('p1','M104 30Q210 6 298 64')+ghost(104,30)
    +''.join(f'<g class="nm"><circle cx="{x}" cy="{y}" r="8.5"/><text x="{x}" y="{y+4.4}">{n}</text></g>' for x,y,n in((166,94,1),(254,84,2),(346,92,3)))
    +''.join(f'<circle class="usd" data-id="{i}" transform="translate({x} {y})" r="8"/>' for i,x,y in(('ba',148,140),('cal',214,68),('ca',298,64)))+them(176,150)+ball(158,148)
    +t(130,162,'Batlle')+t(204,50,'Caldentey')+t(80,50,'Carmona')+t(206,166,'Bronze'),
    'The goal drawn from above. Batlle has the ball in the middle, next to Bronze. She plays it left to Caldentey, who slides it on to Carmona, running past on the outside. Carmona shoots into the far corner.',
    'Simplified, with positions placed by eye. Spain attack to the right.',play=[[['b','l1']],[['b','l2'],['ca','p1']],[['b','l3']],'1–0.'],btn='Play the goal')
gokeep=fig(142, mini(10,8,170,[(40,34),(60,14),(62,52),(74,32)],0,r=4,opp=[(30,20),(36,54),(56,30),(88,24)])+mini(200,8,170,[(24,34),(66,34)],0,r=4,opp=[(82,14),(84,28),(84,42),(82,56),(60,22),(60,46)])+t(95,138,'They’re spread out: go')+t(285,138,'They’re back: keep it'),
    'Two moments after winning the ball. In the first the other team is spread out, with gaps. In the second they are all back in place against one attacker.')
# ---------- 1.8 How to watch a match
party=fig(190, ''.join(front(x,118,1.3) for x in(84,122,196,234))+k('M30 104H300V114H30ZM42 114V160M288 114V160','k f')+k('M142 86h36v18h-36Z','k w')+k('M150 86v-10M160 86v-11M170 86v-10M142 94q4 4 9 0t9 0t9 0t9 0')
    +k('M262 100q6 -8 12 0t12 0t12 0')+'<g transform="translate(318 160)"><path class="k w" d="M-4 -34Q14 -40 32 -32L34 -2H27V-14H6V-2H-1V-26Z"/><path class="k w" d="M-6 -56L-18 -50L-22 -42L-6 -38L4 -36L8 -50L4 -60Z"/><path class="k" d="M33 -30Q44 -38 42 -48M-22 -44L-30 -60M-28 -58q6 -5 10 0"/><circle class="inkf" cx="-7" cy="-49" r="1.8"/></g>'
    +k('M30 160H370','wall')+t(160,30,'Everyone looks here')+k('M160 38V66','gaze')+t(306,182,'Nobody looks here'),
    'A birthday party. Everybody behind the table looks at the cake. At the far end a dog is taking the sausages.')
crowd=fig(196, k('M10 10H370V186H10ZM370 52H318V144H370','pl')+us(170,40,11)+ball(184,50)+them(208,34)+them(196,76)+them(146,72)+them(236,64)+them(222,104)+us(286,100,9)+them(304,88)+us(264,164,7)+t(98,44,'Everyone')+t(98,60,'looks here')+t(190,169,'Nobody looks here'),
    'Five defenders have gathered near the ball on the left wing. On the far side the 7 is all alone.')
shopping=fig(160, k('M30 12H190V148H30Z','k f')+k('M30 36H190','pl')+t(110,30,'Shopping','middle','b')+''.join(k(f'M46 {y-10}h11v11h-11Z')+t(70,y,w,'start') for y,w in((62,'Milk'),(90,'Eggs'),(118,'Bread')))+k('M48 57l3 4l7 -10','run')+k('M222 40h16l16 60h70l14 -44H243','k')+k('M250 72H332M258 100L252 114H330M270 56V100M292 56V100M314 56V100','k t')+'<circle class="k f" cx="264" cy="126" r="7"/><circle class="k f" cx="320" cy="126" r="7"/>',
    'A shopping list with three things on it, and one ticked off, next to a trolley.')
timeline=fig(160, f'<rect class="dot" x="10" y="56" width="40" height="16"/><rect class="b2" x="50" y="56" width="320" height="16"/>'+k('M10 56H370V72H10Z','pl')+k('M30 56V40M196 56V40M300 72V98M150 72V98','k t')+t(12,32,'What shape?','start')+t(196,32,'Who has room?')+t(225,116,'What changed?')+t(225,134,'After each goal or substitution','middle','q')+t(10,90,'10 minutes','start','q'),
    'A match as a bar. In the first ten minutes ask what shape. For the rest ask who has room. After every goal or substitution ask what changed.')
wideman=fig(212, k('M10 10H370V200H10ZM190 10V200M370 52H314V158H370','pl')+us(268,32,11)+us(256,132,'')+ghost(150,144)+line(150,144,256,132,'run',14,17)+us(196,44,'')+ghost(98,46)+line(98,46,196,44,'run',14,17)+them(292,72)+t(298,30,'Di María','start')+t(256,158,'Midfielder')+t(196,68,'Full-back')+t(366,99,'France’s right-back','end'),
    'Di María waits wide on the left. A midfielder runs inside and a full-back runs forward, so France’s right-back has nobody to help.','Simplified, with positions placed by eye. Argentina attack to the right.')
glass=fig(160, k('M20 62H132V70H20ZM30 70V124M122 70V124M10 124H176M204 124H370M214 62H326V70H214ZM224 70V124M316 70V124')+k('M112 34h22l-3 28h-16Z','k w')+k('M334 122l8 -14l6 8l10 -10l4 16Z','k w')+k('M326 124q18 -6 40 0','k t')+t(93,150,'Ten seconds earlier')+t(287,150,'The replay'),
    'A glass standing right on the edge of a table. Then the same glass broken on the floor.')

# ---------- small drawings beside each title, also used on the lesson cards (230 by 120)
TITLE={
'space':'<circle class="b2" cx="96" cy="62" r="50"/><circle class="ghost" cx="96" cy="62" r="50"/>'+us(96,62,8)+ball(110,72)+them(206,36)+line(206,36,150,48,'chase',14,0),
'half':'<path class="b2" d="M96 6h54v108h-54Z"/>'+''.join(them(170,y) for y in(18,48,78,106))+''.join(them(76,y) for y in(26,62,98))+us(122,40,10),
'roles':us(40,64,3)+line(40,64,196,22,'run',16,0,bend=-22)+line(40,64,160,104,'run',16,0,bend=14),
'rows':''.join(f'<circle class="dot" cx="{x}" cy="{y}" r="8"/>' for x,y in((30,16),(24,46),(24,76),(30,106),(84,46),(84,76),(144,16),(144,61),(144,106),(202,61))),
'shape':'<g>'+''.join(f'<circle class="dot" cx="{x}" cy="{y}" r="6"/>' for x,y in((12,20),(12,100),(38,60),(74,14),(74,106),(98,60)))+''.join(f'<circle class="dot" cx="{x}" cy="{y}" r="6"/>' for x,y in((178,44),(178,62),(178,80),(200,44),(200,62),(200,80)))+'</g>'+line(116,60,160,60,'run',0,0),
'moments':'<path class="run" marker-end="url(#h)" d="M66 44Q88 14 118 14"/><path class="run" marker-end="url(#h)" d="M134 14Q168 18 180 46"/><path class="run" marker-end="url(#h)" d="M180 76Q166 104 134 106"/><path class="run" marker-end="url(#h)" d="M116 106Q84 104 68 78"/><circle class="dot" cx="58" cy="60" r="11"/><circle class="them" transform="translate(186 60)" r="11"/>',
'watch':'<path class="eye" d="M20 60Q74 10 128 60Q74 110 20 60Z"/><circle class="dot" cx="92" cy="60" r="18"/><circle class="inkf" cx="98" cy="60" r="7"/>'+'<circle class="ball" transform="translate(8 104)" r="6"/>'+line(132,60,190,60,'gaze',0,0).replace(' marker-end="url(#h)"','')+us(208,60,7),
}
