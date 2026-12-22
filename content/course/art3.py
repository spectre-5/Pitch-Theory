"""Drawings for Level 3. Same signs as art.py: green is your team, open circles are the other team, dashed is the ball, solid is a run."""
from third import fig, line, us, them, ball, t, cone, auto, cross, ghost, path
from art import front, top, k, press, mini, F442, F433
from art2 import rot, half, wide_pitch
import math
pitch=lambda b=186: k(f'M10 10H370V{b}H10Z','pl')
own=lambda b=186: pitch(b)+k(f'M10 {b//2-40}H70V{b//2+50}H10M10 {b//2-18}H34V{b//2+28}H10','pl')+k(f'M10 {b//2-9}h-6v28h6','goal')
dots=lambda pts,r=7,c='dot': ''.join(f'<circle class="{c}" cx="{x}" cy="{y}" r="{r}"/>' for x,y in pts)
op=lambda *p: ''.join(them(x,y) for x,y in p)
UP='<path d="M8 -28L14 -52L19 -51L12 -25Z"/>'; OUT='<path d="M8 -28L24 -30L24 -25L8 -22Z"/>'; BOTH='<path d="M8 -28L20 -22L18 -17L7 -21ZM-8 -28L-20 -22L-18 -17L-7 -21Z"/>'

# ---------- 3.1 The spare player
def mole(x,y,c='k w'): return k(f'M{x-13} {y}V{y-20}Q{x} {y-38} {x+13} {y-20}V{y}Z',c)+f'<circle class="inkf" cx="{x-4}" cy="{y-20}" r="1.6"/><circle class="inkf" cx="{x+4}" cy="{y-20}" r="1.6"/><ellipse class="inkf" cx="{x}" cy="{y-14}" rx="2.6" ry="1.8"/>'
moles=fig(186, k('M24 104H356L370 150H10Z','k f')+''.join(f'<ellipse class="k w" cx="{x}" cy="128" rx="30" ry="9"/>' for x in(80,190,300))+mole(190,130)+mole(300,130)+rot(80,92,-24,k('M-22 -14H22V14H-22Z','k f')+k('M22 -4H84V4H22Z','k w'))+k('M46 112l-10 6M114 112l10 6','k t')
    +t(80,174,'Got one')+t(245,174,'Two more, laughing')+t(150,32,'One hammer'),
    'A whack-a-mole game. The hammer has come down on one hole, while two other moles look out of theirs.')
camera=fig(186, k('M10 150H370','wall')+''.join(front(x,150,1.35,'pp') for x in(54,88,122,156))+front(300,150,1.4,'me',OUT.replace('8 -28L24 -30L24 -25L8 -22','-8 -28L-22 -38L-22 -32L-8 -22'))+k('M258 88h22v15h-22Z','k w')+k('M254 92h4v7h-4Z','k f')+k('M262 95.500h0','k')+cone(256,95,60,95,176,17,8)
    +t(105,174,'“Is everybody here?”')+t(300,174,'You forgot one'),
    'Four people line up for a photo. The fifth is holding the camera, so nobody counts them.')
def bk(x,pts,opp): return k(f'M{x} 26H{x+164}V158H{x}Z','pl')+k(f'M{x} 58H{x+36}V126H{x}','pl')+''.join(us(x+a,b,n,f'lv{x}{n}{b}') for a,b,n in pts)+op(*[(x+a,b) for a,b in opp])
lavolpe=fig(196, bk(10,[(46,70,4),(46,114,5),(96,92,6),(82,42,3),(82,142,2)],[(72,78),(72,106)])+bk(206,[(40,52,4),(40,132,5),(34,92,6),(118,40,3),(118,144,2)],[(72,72),(72,112)])+t(92,182,'Two against two')+t(288,182,'Three against two'),
    'The same team twice. First two centre-backs face two strikers. Then the 6 drops between them, the centre-backs move apart and the full-backs go up, so it is three against two.')
hoof=fig(186, own(176)+us(40,98,1)+line(40,98,338,60,'bad dash',16,14,bend=-46)+op((338,60),(300,96),(340,120))+us(308,56,9,'hf')+t(86,140,'“Get rid of it!”','start')+t(290,160,'Theirs again'),
    'The goalkeeper kicks the ball as far as possible. It lands among three opponents and one teammate.')
# ---------- 3.2 Through, around or over
party=fig(206, k('M10 14H370V190H10Z','wall nf')+k('M96 50H276V146H96Z','k t')+''.join(top(x,y,r) for x,y,r in((118,72,20),(150,66,100),(186,74,-40),(222,66,60),(254,74,160),(120,112,80),(152,126,10),(188,112,150),(224,126,-70),(256,112,30),(204,94,90),(140,94,-20),(238,94,200)))+top(44,98,0,'me')+k('M326 80h30v36h-30Z','k w')+t(341,134,'Cake')
    +line(44,98,341,60,'run',18,20,bend=-52)+line(44,98,326,98,'gaze',16,4).replace(' marker-end="url(#h)"','')+t(44,132,'You')+t(186,184,'Not through that lot')+t(70,34,'Round the back','start'),
    'A party from above. A crowd stands between you and the cake. An arrow goes round the outside of the crowd.')
def dog(x,y,s=1,f=1): return f'<g transform="translate({x} {y}) scale({s*f} {s})"><path class="k w" d="M-26 0V-16Q-28 -28 -14 -28H10L16 -42L22 -36L34 -34V-26L22 -22L18 -12V0H12V-12H-14L-18 0Z"/><path class="k" d="M-26 -22Q-38 -28 -36 -40"/><circle class="inkf" cx="22" cy="-31" r="1.5"/></g>'
postman=fig(186, k('M10 150H370','wall')+k('M190 150V60L255 22L320 60V150Z','k f')+k('M212 150V96H240V150M270 84H302V114H270ZM286 84V114M270 99H302')+k('M60 150V104M84 150V104M108 150V104M52 114H116M52 134H116','k')+dog(152,150,1)+front(30,150,1.3,'me')+line(36,92,282,78,'pass',4,4,bend=-52)+t(84,174,'The gate')+t(152,100,'Dog')+t(300,174,'Open window'),
    'A dog sits behind a garden gate. The window of the house is open, and a letter is thrown over the dog and through it.')
ederson=fig(212, wide_pitch(202)+us(32,106,'','ed')+ball(46,114)+''.join(us(x,y,'',f'e{i}')+them(x+18,y+6) for i,(x,y) in enumerate(((86,58),(86,152),(130,30),(130,180),(146,104))))+them(250,96)+us(268,120,'','ag')+line(32,106,300,120,'pass',16,2,bend=-60)+line(268,120,318,112,'run',14,0)
    +t(38,142,'Ederson')+t(284,146,'Agüero')+t(296,60,'Nobody here','middle','q'),
    'Manchester City’s goalkeeper has the ball. Huddersfield’s players stand next to City’s players near City’s goal. A long pass goes over all of them to Agüero, who has one defender near him.','Simplified, with positions placed by eye. City attack to the right.')
stubborn=fig(176, pitch(166)+us(60,88,5)+ball(74,96)+op((150,60),(150,88),(150,116),(126,74),(126,104))+us(220,88,6)+line(60,88,118,89,'bad dash',18,2)+cross(132,90)+us(230,28,3)+line(60,88,230,28,'pass',18,18,bend=-26)+t(300,34,'All alone','middle')+t(290,92,'“But we always','middle','q')+t(290,108,'pass to the 6!”','middle','q'),
    'The 5 tries to pass to the 6 through five opponents. The 3 is alone on the wing.')
# ---------- 3.3 Between the lines
lorry=fig(186, k('M10 30H370M10 156H370','wall')+k('M10 93H370','wall dash')+k('M118 104H270V148H118Z','k w')+k('M276 108H312V144H276Z','k f')+k('M302 112V140','k')+cone(300,126,366,126,60,24,8)+k('M288 108l-6 -7','k')+auto(180,62,0)+k('M284 100L120 34V88Z','cone')+t(194,130,'Lorry')+t(180,24,'The driver can’t see you')+t(340,86,'Sees this'),
    'A road from above. A car beside a long lorry is in the part the driver cannot see.')
surprise=fig(186, k('M26 26H172V150H26ZM208 26H354V150H208Z','wall nf')+''.join(k(f'M{x} 100H{x+70}V150H{x}Z','k w') for x in(84,266))+front(136,102,1.1,'me',UP+BOTH[:0])+k('M84 100H154V150H84Z','k w')+top(290,132,-90,'me')+k('M266 100H336V150H266Z','k f')+front(300,150,.01,'me')+front(230,150,1.25,'pp')+t(301,130,'Sofa','middle','q')+t(119,130,'Sofa','middle','q')+t(99,172,'Nobody is home yet')+t(281,172,'Wait… wait…')+t(132,46,'“Surprise!”')
    ,'Two rooms. In one, somebody jumps up from behind a sofa in an empty room. In the other, the guest has come in and everybody is still hidden.')
vini=fig(212, half()+us(60,96,'','kr')+ball(74,104)+us(196,70,'','vi')+them(214,84)+op((236,40),(232,138),(214,180),(130,60),(140,120))+line(270,62,196,70,'run',0,14)+line(196,70,300,104,'run',14,2,bend=34)+line(60,96,306,110,'pass',20,2)+t(60,130,'Kroos')+t(204,34,'').replace('','')+t(180,50,'Vinícius')+t(232,78,'Kim','start')
    ,'Vinícius comes short, and the defender Kim follows him. Then he turns and runs into the space behind, and Kroos passes to him.','Simplified, with positions placed by eye. Real Madrid attack to the right.')
statue=fig(176, pitch(166)+k('M90 20V156M250 20V156','ghost')+op((90,48),(90,88),(90,128),(250,58),(250,112),(196,74))+us(170,88,10)+k('M170 74V60M156 88H144M184 88H192','k t')+t(170,122,'Here all day')+t(204,44,'So is he')+t(90,16,'')+t(304,150,'','middle'),
    'The 10 stands still between two lines of opponents, and one of them has come to stand beside the 10.')
# ---------- 3.4 Overload and switch
def till(x,y): return k(f'M{x-14} {y}h28v26h-28Z','k w')+k(f'M{x-6} {y+6}h12v8h-12Z','k f')
tills=fig(206, ''.join(till(x,16) for x in(60,130,200,320))+''.join(top(60+(i%2)*4,64+i*24,-90) for i in range(5))+''.join(top(130+(i%2)*4,64+i*24,-90) for i in range(4))+top(200,64,-90)+top(200,88,-90)+top(200,112,-90)+top(232,140,-90,'me')+line(232,140,320,86,'run',18,4)+t(320,74,'Open')+t(108,196,'Everybody is here')+t(300,170,'You, looking up'),
    'A supermarket from above. Long queues stand at three tills on the left. One person has seen that a till on the far right is open.')
def card(x,y): return k(f'M{x} {y}h96v62h-96Z','k f')+k(f'M{x+62} {y+8}v46M{x+68} {y+30}h22M{x+68} {y+40}h22M{x+68} {y+50}h14','k t')+k(f'M{x+74} {y+8}h14v14h-14Z','k w')
postcard=fig(176, card(42,40)+t(74,64,'Party on')+t(74,80,'Friday!')+line(150,72,218,72,'pass',0,0)+k('M236 128H352V34H236Z','k f')+k('M236 56H352','k')+''.join(k(f'M{252+c*28} {72+r*22}h12','k t') for r in range(3) for c in range(4))+k('M308 88l16 14M324 88l-16 14','bad')+t(294,50,'Today: Sunday')+t(90,128,'Posted on Monday')+t(294,152,'Arrived')
    ,'A postcard inviting you to a party on Friday. The calendar says it is Sunday.')
robbo=fig(212, wide_pitch(202)+us(150,178,'','taa')+us(196,26,'','rob')+line(150,178,196,26,'pass',15,16,id='')+line(196,26,268,30,'run',14,0)+line(276,34,326,112,'pass',4,10)+us(322,120,'','sal')+op((204,136),(232,104),(236,152),(262,84),(278,130),(176,150))+t(150,205,'').replace('205','200')+t(96,182,'Alexander-Arnold').replace('x="96"','x="78"')+t(240,54,'Robertson')+t(322,150,'Salah')
    ,'A long pass from Alexander-Arnold on the right goes over to Robertson on the left. He runs on and crosses, and Salah arrives in front of goal.','Simplified, with positions placed by eye. Liverpool attack to the right.')
stay=fig(176, pitch(166)+us(70,40,3)+us(130,28,11)+us(122,84,8)+line(70,40,130,28,'pass',15,16)+line(130,28,122,84,'pass',15,16)+line(122,84,70,40,'pass',15,16)+op((96,66),(160,50),(158,100),(92,104),(186,30),(190,76))+us(320,142,7)+t(262,130,'“Hello?”')+t(116,146,'Pass number 41'),
    'Three teammates pass in a small triangle, with six opponents round them. The 7 waits alone on the other side.')
# ---------- 3.5 Breaking a low block
def jar(x,y,tilt=0): return rot(x,y,tilt,k('M-20 -34H20V-22H-20Z','k w')+k('M-16 -22V-16Q-24 -14 -24 -6V30H24V-6Q24 -14 16 -16V-22Z','k f')+k('M-24 6H24V20H-24Z','k t'))
jars=fig(176, jar(56,84)+k('M34 38Q56 26 78 38','run').replace('/>',' marker-end="url(#h)"/>')+jar(146,84)+k('M126 34V22H166V34M134 34l-2 8M146 34v8M158 34l2 8','k')+jar(236,84)+k('M206 38l14 10','k')+k('M190 22h20v12h-20Z','k w')+jar(326,84,0)+front(326,0,.01)+k('M302 40Q326 26 350 40','run').replace('/>',' marker-end="url(#h)"/>')+t(56,142,'Twist')+t(146,142,'Hot water')+t(236,142,'Tap the lid')+t(326,142,'Ask your')+t(326,158,'grandmother'),
    'Four jars with tight lids. One is twisted, one is held under hot water, one is tapped, and one is given to your grandmother.')
hedgehog=fig(176, k('M10 136H370','wall')+f'<circle class="k w" cx="96" cy="104" r="32"/>'+k(''.join(f'M{96+math.cos(a)*32:.0f} {104+math.sin(a)*32:.0f}l{math.cos(a)*11:.0f} {math.sin(a)*11:.0f}' for a in [math.radians(180+i*18) for i in range(11)]))+line(20,84,56,96,'bad',0,0)
    +k('M250 136Q248 92 292 92Q322 94 330 118L346 128Q344 136 334 136Z','k w')+k('M252 116l-11 -4M256 104l-9 -7M266 95l-6 -10M280 91l-3 -11M296 91l2 -11M310 96l6 -10')+'<circle class="inkf" cx="330" cy="124" r="2"/><circle class="inkf" cx="346" cy="129" r="2.6"/>'+line(338,146,366,146,'run',0,0)+t(96,162,'Poke it')+t(286,162,'Leave it alone'),
    'A hedgehog twice. Poked with a stick, it is a tight ball. Left alone, it has unrolled and is walking.')
kompany=fig(212, half()+us(196,120,'','ko')+line(196,120,372,86,'pass',14,0,bend=-26)+''.join(them(x,y) for x,y in((262,52),(270,88),(272,122),(262,158),(232,78),(228,150),(300,104),(336,106)))+us(120,60,'','k1')+us(110,150,'','k2')+t(172,148,'Kompany')+t(110,96,'“Don’t shoot!”')+t(100,186,'“Don’t shoot!”'),
    'Kompany shoots from outside the penalty area, over a crowd of Leicester defenders and into the top corner. His teammates shout “Don’t shoot”.','Simplified, with positions placed by eye. City attack to the right.')
lump=fig(176, k('M10 150H370','wall')+front(250,150,1.7,'pp')+front(290,150,1.7,'pp')+front(330,150,1.7,'pp')+front(210,150,1.15,'me',UP)+k('M20 128Q130 -10 288 44','pass')+f'<circle class="ball" cx="290" cy="52" r="6"/>'+t(60,60,'“Put it in the box!”','start').replace('x="60" y="60"','x="16" y="30"')+t(290,24,'Thank you very much'),
    'A high ball comes in towards three very tall defenders and one short attacker.')
# ---------- 3.6 Cutbacks and crosses
def table3(x,w): return k(f'M{x} 104H{x+w}V112H{x}ZM{x+8} 112V150M{x+w-8} 112V150','k f')
salt=fig(186, k('M10 150H370','wall')+table3(24,140)+table3(216,140)+front(18,150,1.2)+front(170,150,1.2,'me',UP)+k('M88 104V80M96 104V84M104 104V78','k')+k('M34 92Q94 -6 158 78','bad dash').replace('/>',' marker-end="url(#hr)"/>')+front(210,150,1.2)+front(362,150,1.2,'me')+k('M318 92h9v12h-9Z','k w')+line(232,98,314,98,'pass',0,0)+t(94,174,'Throw the salt')+t(286,174,'Slide the salt'),
    'Two dinner tables. At one, somebody throws the salt over the candles. At the other, they slide it along the table.')
tram=fig(186, k('M20 34H360V146H20ZM10 156H370','wall nf')+''.join(k(f'M{x} 48H{x+56}V84H{x}Z','k t') for x in(40,112,184,256))+''.join(rot(x,146,16,front(0,0,1.3)) for x in(130,186,242,298))+front(66,146,1.3,'me')+k('M330 24h24M336 18h18','k t')+line(300,22,348,22,'chase',0,0)+t(180,178,'The tram brakes. One person was ready')
    ,'Inside a tram that is braking. Everybody leans forward except one person who stands still at the back.')
def score(x,m,s,n,how): return k(f'M{x} 40H{x+112}V148H{x}Z','k f')+t(x+56,66,m,'middle','q')+t(x+56,96,s,'middle','b')+t(x+56,120,n)+t(x+56,138,how,'middle','q')
city3=fig(170, score(10,'76 minutes','1–2','Gündoğan','from a cross')+score(134,'78 minutes','2–2','Rodri','from a cutback')+score(258,'81 minutes','3–2','Gündoğan','from a low cross')+t(190,24,'Manchester City v Aston Villa, May 2022'),
    'Three scorecards. 76 minutes, 1–2, Gündoğan from a cross. 78 minutes, 2–2, Rodri from a cutback. 81 minutes, 3–2, Gündoğan from a low cross.')
odds=fig(150, ''.join(f'<circle class="{"dot" if i==30 else "seat"}" cx="{22+i%17*21}" cy="{30+i//17*28}" r="7"/>' for i in range(51))+t(190,128,'51 crosses. One goal'),
    'Fifty-one circles in three rows. One of them is green.')
# ---------- 3.7 High, mid or low
salesman=fig(196, k('M10 156H370','wall')+k('M30 156V112M44 156V112M58 156V112M24 120H64M24 142H64')+k('M170 156V78L262 30L354 78V156Z','k f')+k('M182 156V98H214V156','k w')+k('M268 156V128H336V156M262 140V156M342 140V156M268 138H336')+front(84,156,1.2,'me')+front(226,156,1.2,'me')+front(302,132,.9,'me')+front(12,156,.01)+t(62,180,'At the gate')+t(198,180,'At the door')+t(304,180,'On the sofa'),
    'A garden gate, a front door and a sofa. You could stop a salesman at any of the three.')
gears=fig(166, k('M10 136H130L250 60H370','wall')+''.join(rot(x,y,r,'<circle class="k" cx="-13" cy="-9" r="9"/><circle class="k" cx="13" cy="-9" r="9"/>'+k('M-13 -9L-4 -24H8L13 -9M-4 -24L0 -9H-13M8 -24V-30H13')+front(-3,-14,.72,'me')) for x,y,r in((64,136,0),(192,96.7,-32),(316,60,0)))+t(64,158,'Third gear')+t(232,112,'First gear','start')+t(316,82,'Fifth gear'),
    'A cyclist on the flat, then on a steep hill, then on the flat again, in a different gear each time.')
inter=fig(212, k('M10 10H370V202H10ZM10 58H96V154H10M10 84H40V128H10','pl')+k('M10 92h-6v28h6','goal')+us(22,106,'','i0')+''.join(us(x,y,'',f'i{i}') for i,(x,y) in enumerate(((66,60),(62,90),(62,122),(66,152),(100,46),(96,78),(94,106),(96,134),(100,166))))+op((140,30),(134,64),(136,96),(134,128),(140,182),(176,82),(178,136),(214,60),(216,106),(214,152))+ball(202,114)+t(300,96,'Barcelona, 73%','middle')+t(300,112,'of the ball','middle')+t(62,190,'Inter, ten players','middle').replace('x="62"','x="74"').replace('y="190"','y="194"'),
    'Inter’s nine outfield players stand in two rows in front of their own goal. Barcelona’s players are all round them.','Simplified, with positions placed by eye. Barcelona attack to the left.')
cowards=fig(176, own(166)+dots(((92,42),(88,70),(88,98),(92,126),(124,36),(120,68),(120,100),(124,132)),7)+us(160,84,9)+line(160,84,330,84,'run',14,0)+op((190,46),(186,124),(150,54),(150,116))+t(262,72,'Seventy metres')+t(262,108,'of nobody'),
    'A team defends near its own goal. The 9 waits in front, with an empty half of the pitch to run into.')
# ---------- 3.8 Triggers and traps
footsteps=fig(186, k('M10 150H370','wall')+''.join(front(x,150,1.25,'me',a) for x,a in((44,''),(92,OUT),(140,'')))+front(330,150,1.45,'pp')+k('M326 94h0','k')+line(150,162,284,162,'run',0,0)+t(330,72,'Counting')+t(330,178,'Not looking')+t(92,178,'Now!','middle','b')+k('M316 150V92H344V150','k t')[:0]
    ,'A children’s game. One person is facing away and counting, and three others creep up behind.')
def sheep(x,y): return f'<g transform="translate({x} {y})"><path class="k w" d="M-13 -4Q-16 -13 -7 -12Q0 -18 7 -12Q16 -13 13 -4Q17 5 7 8Q0 14 -7 8Q-17 5 -13 -4Z"/><circle class="inkf" cx="15" cy="0" r="4.5"/></g>'
sheepdog=fig(196, k('M260 40H360V80M360 116V160H260V120M260 40V80','k')[:0]+k('M262 84V34H362V164H262V116','k')+sheep(176,88)+sheep(206,104)+sheep(198,74)+sheep(170,116)+dog(76,120,.9)+k('M92 150Q30 128 40 84T96 34','run').replace('/>',' marker-end="url(#h)"/>')+line(222,98,300,98,'run',4,0)+t(312,150,'Pen')+t(74,176,'The dog closes every way but one').replace('x="74"','x="150"')
    ,'A sheepdog runs in a curve round some sheep. The only way open to them is the gate of a pen.')
lfc=fig(212, k('M10 10H370V202H10ZM370 58H292V154H370M370 84H340V128H370','pl')+k('M370 92h6v28h-6','goal')+them(296,132)+them(286,66)+ball(298,78)+us(258,118,'','fi')+line(258,118,280,124,'run',13,0)+line(296,132,286,66,'pass',12,14)+us(232,60,'','sa')+us(230,96,'','ma')+line(232,60,268,63,'run',13,0)+line(230,96,268,74,'run',13,0)+t(296,162,'Stones')+t(286,46,'Otamendi')+t(222,142,'Firmino')
    ,'Firmino runs at Stones, who passes to Otamendi. Two more Liverpool players are already closing in on him.','Simplified, with positions placed by eye. Liverpool attack to the right.')
lonely=fig(176, pitch(166)+op((300,40),(320,88),(300,136),(236,88))+us(196,56,9)+line(196,56,280,42,'run',14,2)+line(300,40,320,88,'pass',13,14)+line(320,88,300,136,'pass',13,14)+us(80,40,11)+us(70,90,10)+us(80,140,7)+t(80,118,'').replace('118','66')+t(128,94,'“Good luck!”','middle','q')+t(196,34,'Working hard'),
    'The 9 runs after the ball alone while three opponents pass it round. The other attackers stand a long way behind.')
# ---------- 3.9 Player for player, or zones
def kid(x,y): return front(x,y,.8)
trip=fig(196, k('M10 22H180V150H10ZM200 22H370V150H200ZM257 22V150M313 22V150','wall nf')+''.join(front(x,y,1.15,'me')+front(x+22,y,.8,'pp') for x,y in((34,84),(92,96),(140,80),(58,146),(118,146)))+''.join(front(x,146,1.15,'me') for x in(228,285,342))+''.join(front(x,y,.8,'pp') for x,y in((216,84),(244,90),(274,80),(300,92),(330,86)))+t(95,172,'An adult for each child')+t(285,172,'An adult in each room'),
    'A school trip to a museum, twice. In one, every child has an adult of their own. In the other, there is one adult in each room.')
cap=lambda x,y,c: f'<path class="{c}" d="M{x-10} {y}Q{x-10} {y-12} {x} {y-12}Q{x+10} {y-12} {x+10} {y}Z"/>'+k(f'M{x+8} {y}h11','k')
hats=fig(186, k('M10 150H370','wall')+''.join(front(x,150,1.6) for x in(56,120,252,316))+cap(56,75,'dot')+cap(120,75,'k f')+cap(252,75,'k f')+cap(316,75,'dot')+line(160,110,212,110,'run',0,0)+t(88,174,'“Watch the green hat”')+t(284,174,'Ah'),
    'Two children, one with a green hat. A moment later they have swapped hats.')
atalanta=fig(212, wide_pitch(202)+''.join(them(x,y)+us(x-dx,y+dy,'',f'at{i}') for i,(x,y,dx,dy) in enumerate(((286,40,24,4),(300,84,25,2),(300,130,25,-3),(286,172,24,-4),(226,84,24,6),(222,132,24,-6),(148,50,25,8),(150,164,25,-8),(116,82,25,0),(134,118,25,6))))+k('M20 72V140','k t')[:0]+t(56,40,'Big spaces','middle','q')+t(56,184,'at the back','middle','q').replace('y="184"','y="56"'),
    'Every Leverkusen player has an Atalanta player right beside them, all over the pitch.','The idea, not the exact positions. Atalanta are green, and attack to the right.')
blame=fig(176, own(166)+op((112,50),(112,118))+us(92,50,4)+us(92,118,5)+k('M54 28h62v44h-62ZM54 96h62v44h-62Z','ghost')+them(176,84)+line(176,84,58,84,'run',14,0)+t(238,78,'Whose is this?','start').replace('x="238"','x="204"')+t(204,96,'Nobody said','start','q'),
    'Two defenders each look after an attacker. A third attacker runs between them, and nobody goes along.')
# ---------- 3.10 Counter-press or drop
toast=fig(186, k('M10 150H370','wall')+rot(92,144,0,k('M-14 0V-6H14V0Z','k w'))+front(56,150,1.35,'me',OUT)+t(74,174,'One second ago')+k('M290 150V144H318V150Z','k w')+dog(268,150,1)+front(210,150,1.35,'me')+t(280,174,'Too late').replace('x="280"','x="286"')+k('M92 96V132','k t')
    ,'A piece of toast has just fallen, and somebody reaches for it. In the second picture the dog has got there first.')
def vase(x,y,r=0): return rot(x,y,r,k('M-6 -30H6L4 -22Q14 -12 8 0H-8Q-14 -12 -4 -22Z','k w'))
vases=fig(186, k('M10 154H370','wall')+k('M90 154V104H146V154M82 104H154')+vase(162,106,40)+front(190,154,1.35,'me','<path d="M-8 -28L-24 -36L-25 -31L-8 -22Z"/>')+k('M230 154V104H262V154M224 104H268')+k('M282 154l8 -8l6 8ZM300 154l5 -12l9 12ZM274 154l3 -6l4 6Z','k w')+front(350,154,1.35,'me')+line(338,166,366,166,'run',0,0)[:0]+t(140,178,'Close: grab it')+t(312,178,'Far: mind your feet'),
    'A vase falls off a table. A person close by reaches out and grabs it. Another person is too far away, and it breaks on the floor.')
patri=fig(212, half()+us(300,50,'','gh2')+op((336,62),(300,84),(318,104),(306,134),(262,112))+line(300,50,332,98,'pass',14,2)+us(250,86,'','pa')+line(250,86,328,102,'run',14,6)+k('M196 20a34 26 0 1 0 1 0Z','ghost')+t(196,51,'Won back')+line(230,46,286,48,'pass',2,0)+t(306,30,'').replace('30','28')+t(330,36,'Graham Hansen','middle').replace('x="330"','x="312"').replace('y="36"','y="30"')+t(250,116,'').replace('','')+t(208,108,'Guijarro')
    ,'Barcelona win the ball back at once on the wing. Graham Hansen passes low into the middle, and Patri Guijarro arrives to score.','Simplified, with positions placed by eye. Barcelona attack to the right.')
swarm=fig(176, pitch(166)+them(130,66)+ball(118,74)+''.join(line(x,y,130,66,'run',13,22)+us(x,y,n,f'sw{n}') for x,y,n in((66,34,3),(58,84,6),(84,132,8),(190,120,10),(184,28,11)))+them(290,96)+line(130,66,290,96,'pass',14,14)+t(300,130,'Hello again'),
    'Five teammates run at one opponent, who passes to a free player on the other side.')
# ---------- 3.11 Rest defence
def wave(y): return k(f'M10 {y}q12 -8 24 0'+'t24 0'*14,'k t')
beach=fig(196, wave(30)+wave(52)+wave(74)+''.join(f'<circle class="kid" cx="{x}" cy="{y}" r="8"/>' for x,y in((70,34),(120,56),(180,38),(236,60),(300,40)))+k('M60 128H190V166H60Z','k f')+k('M76 138h22v16h-22ZM108 136h20v20h-20ZM140 140h26v14h-26Z','k w')+top(230,146,0,'me')+top(334,146,180,'pp')+t(125,186,'Your bags')+t(230,186,'One of you')+t(334,186,'Somebody')
    ,'A beach from above. Five friends are swimming. One has stayed on the sand, between the bags and a stranger.')
def cat(x,y,f=1): return f'<g transform="translate({x} {y}) scale({f} 1)"><path class="k w" d="M-20 0V-14Q-20 -20 -12 -20H10V-28L15 -24H21L26 -28V-14Q24 -8 18 -10V0H13V-8H-12V0Z"/><path class="k" d="M-20 -16Q-32 -20 -28 -34"/></g>'
hall=fig(186, k('M10 150H370','wall')+k('M60 150V46H108V150M240 150V46H288V150')+cat(140,150)+front(196,150,1.35,'me')+line(160,140,178,140,'run',0,0)+t(84,174,'Kitchen')+t(196,174,'You')+t(264,174,'Front door')+t(180,36,'Stand here before you open it'),
    'A hall with a front door on the right. A cat wants to get out, and a person is standing between the cat and the door.')
bronze=fig(212, wide_pitch(202)+them(150,126)+ghost(196,182)+line(196,182,166,128,'bad',12,14)+us(176,112,'','es')+line(190,120,268,158,'pass',4,14)+us(278,164,'','cal')+us(242,174,'','car')+line(242,174,328,150,'run',14,2,bend=22)+op((262,104),(268,66),(258,36))+ball(190,120)+t(118,120,'Bronze')+t(242,199,'Carmona')+t(300,138,'Caldentey'),
    'England’s Bronze has come inside from the wing and lost the ball. Spain play it into the space she left, where Carmona runs through.','Simplified, with positions placed by eye. Spain are green, and attack to the right.')
idle=fig(176, half(166)+dots(((290,40),(300,70),(296,100),(284,128),(250,60),(250,108)),8)+us(148,66,4)+us(148,104,5)+us(186,84,6)+op((168,46),(166,124))+t(78,80,'“They’re just','middle','q')+t(78,96,'standing there”','middle','q'),
    'Six teammates attack near the goal. The 4, 5 and 6 stand further back, close to two opponents.')
# ---------- 3.12 The counter-attack
tide=fig(186, k('M10 10H130V176H10Z','k w')+k('M280 60Q330 40 362 84Q360 136 306 134Q268 110 280 60Z','k w')+k('M130 84H280M130 104H280','k')+''.join(wave_ for wave_ in[k('M146 40q12 -8 24 0t24 0t24 0t24 0','k t'),k('M146 146q12 -8 24 0t24 0t24 0t24 0','k t')])+top(176,94,0,'me')+line(176,94,262,94,'run',12,0)+t(66,98,'Beach')+t(320,98,'Island')+t(206,68,'Dry, until ten past two')+t(206,128,''),
    'A sandy path joins a beach to an island at low tide. A person is hurrying across it.')
stick=fig(186, k('M10 150H370','wall')+front(60,150,1.45,'me',UP+'<path class="k" d="M-12 -24l-8 14"/>')+k('M34 124l-8 18','run').replace(' d=',' data-x="" d=')[:0]+k('M88 72Q170 20 262 92','dash bad').replace('bad','gaze')+dog(300,150,1.05)+line(228,140,262,140,'chase',0,0)+t(76,174,'Still holding the stick')+t(300,174,'Fetching it'),
    'A person pretends to throw a stick. The dog runs off after it, but the stick is still in their hand.')
decoy=fig(196, half(180)+us(120,100,'','dbm')+ball(134,108)+us(210,72,'','luk')+line(210,72,268,92,'run',14,0)+them(236,112)+line(236,112,268,104,'chase',12,0)+us(200,158,'','meu')+line(200,158,292,150,'run',14,0)+them(240,40)+t(120,134,'De Bruyne')+t(200,48,'Lukaku')+t(300,170,'Meunier, alone').replace('x="300"','x="296"')
    ,'De Bruyne has the ball. Lukaku runs inside and a defender follows him, which leaves the right side open for Meunier.','Simplified, with positions placed by eye. Belgium attack to the right.')
brake=fig(176, pitch(166)+us(110,84,8)+ball(124,92)+op((200,40),(196,84),(200,128),(236,62),(236,108),(164,56))+us(300,84,9)+line(110,84,60,120,'pass',16,14)+us(50,128,5)+t(300,116,'One')+t(218,152,'Six')+t(76,60,'So slow down'),
    'The 8 has the ball in front of six opponents and only one teammate. A pass goes back to the 5 instead.')
# ---------- 3.13 Attacking set plays
snook=lambda pts,c='kid',r=8: ''.join(f'<circle class="{c}" cx="{x}" cy="{y}" r="{r}"/>' for x,y in pts)
snooker=fig(176, k('M14 20H176V136H14ZM204 20H366V136H204Z','k f')+snook([(116+c*14,78+(r-c/2)*16) for c in range(4) for r in range(c+1)])+f'<circle class="ball" cx="50" cy="78" r="7"/>'+line(50,78,100,78,'pass',10,0)+snook([(224,40),(350,34),(338,118),(262,122),(300,48),(236,96),(318,76),(286,92),(354,80),(270,64)])+t(95,160,'Easy to count')+t(285,160,'Now watch them all'),
    'A snooker table. First the balls are packed in a triangle. After the break they are spread all over the table.')
pram=fig(186, k('M10 30H370V56H10ZM10 146H370V172H10Z','k w')+''.join(k(f'M{x} 30v26M{x} 146v26','k t') for x in range(50,370,40))+k('M176 78h34v40h-34Z','k f')+k('M210 84h12v28h-12M184 72v6M202 72v6M184 118v6M202 118v6')+top(238,98,180,'pp')+top(110,98,0,'pp')+top(318,98,0,'me')+line(318,98,364,98,'run',10,0)+k('M126 98H168','chase')+t(110,136,'Your little brother')+t(193,136,'Pram').replace('x="193"','x="204"')+t(318,136,'You'),
    'A supermarket aisle from above. A pram blocks the aisle between you and your little brother, who is chasing you.')
train=fig(212, half()+''.join(us(x,y,'',f'tr{i}') for i,(x,y) in enumerate(((236,84),(236,104),(236,124),(236,144))))+k('M236 72V156','k t')[:0]+line(236,84,312,56,'run',14,0)+line(236,104,330,92,'run',14,0)+line(236,124,300,122,'run',14,0)+line(236,144,318,158,'run',14,0)+op((282,74),(286,108),(282,142))+t(150,112,'“The love train”','middle','b')+t(150,130,'','middle'),
    'Four England players stand in a line, one behind another. Four arrows show them running in different directions.','The idea, not the exact positions. England attack to the right.')
sketch=fig(176, k('M30 14H186V148H30Z','k f')+k('M30 60H76V120H30M30 74H50V106H30','pl')+k('M100 40l10 10m0 -10l-10 10M120 88l10 10m0 -10l-10 10M100 116l10 10m0 -10l-10 10','k')+k('M106 52Q92 72 84 84','run').replace('/>',' marker-end="url(#h)"/>')+k('M118 92L88 98','run').replace('/>',' marker-end="url(#h)"/>')+t(286,64,'Tuesday, 10.40','middle')+t(286,84,'Wednesday, 10.40','middle')+t(286,104,'Thursday, 10.40','middle')+t(108,168,'The plan')+t(286,124,'…','middle'),
    'A sheet of paper with a drawing of a corner routine. Next to it are three days of practice.')
# ---------- 3.14 Defending set plays
def bucket(x,y): return k(f'M{x-13} {y-20}H{x+13}L{x+9} {y}H{x-9}Z','k w')
def drip(x,a,b): return k(f'M{x} {a}V{b}','gaze')
buckets=fig(196, k('M10 24H370','wall')+k('M10 156H370','wall')+''.join(drip(x,28,132) for x in(60,130,200))+drip(300,28,152)+bucket(60,156)+bucket(130,156)+bucket(200,156)+front(344,156,1.35,'me','<path d="M-8 -28L-22 -20L-20 -15L-7 -21Z"/>')+k('M318 152L332 104','k')+k('M308 156h18','k')+t(130,180,'A bucket for each big leak')+t(324,180,'And a mop'),
    'A leaking roof. Buckets stand under the three worst leaks, and one person with a mop deals with the fourth.')
def bottle(x,y,r): return rot(x,y,r,k('M-14 -20H14V28H-14ZM-14 -20L-5 -34H5L14 -20M-4 -34V-42H4V-34','k w')+k('M-14 -4H14V14H-14Z','k f'))
ketchup=fig(186, bottle(80,50,170)+k('M34 128H126','k')+bottle(280,50,170)+k('M226 128H334')+'<path class="dotr" d="M244 128Q250 104 272 106Q284 94 298 108Q322 106 320 128Z"/>'+t(86,156,'The first shake: nothing')+t(280,156,'The second: everything'),
    'A bottle of ketchup upside down over a plate. After the first shake the plate is empty. After the second it is covered.')
kelly=fig(212, half()+us(356,196,'','he')+line(356,196,326,124,'pass',14,8,bend=20)+us(312,120,'','br')+us(334,86,'','ke')+op((292,88),(306,152),(286,124),(350,128))+k('M326 112L332 100','pass')+t(330,206,'Hemp','end')+t(276,148,'Bronze','end')+t(326,62,'Kelly')+t(130,100,'Corner,','middle')+t(130,116,'touch,','middle')+t(130,132,'save, goal','middle'),
    'Hemp takes a corner from the right. Bronze touches it in the middle, and Kelly is close to goal to score at the second attempt.','Simplified, with positions placed by eye. England attack to the right.')
post=fig(176, k('M70 140V34H310V140','goal')+k('M10 140H370','wall')+front(88,140,1.4,'me')+front(190,140,1.4,'me',BOTH)+k('M262 98l10 10m0 -10l-10 10','bad')+t(88,162,'One corner is safe')+t(300,162,'One attacker is alone')
    ,'A goal seen from the front. A defender stands beside one post, and the goalkeeper is in the middle.')

# ---------- beside each title and on the lesson cards (230 by 120)
TITLE3={
'spare':us(28,60,1)+us(74,22,4)+us(74,98,5)+them(112,34)+them(112,86)+line(28,60,170,60,'pass',16,2)+us(186,60,6),
'routes':us(24,60,5)+''.join(them(116,y) for y in(36,60,84))+line(24,60,200,60,'pass',16,0,bend=-104)+line(24,60,200,68,'pass',16,0,bend=104)+k('M42 60H98','gaze'),
'between':''.join(them(88,y) for y in(14,72,108))+''.join(them(186,y) for y in(32,88))+us(138,40,10)+us(26,60,6)+line(26,60,138,40,'pass',16,17),
'switch':us(56,18,11)+us(24,40,3)+us(76,46,8)+op((44,64),(102,28),(100,60),(74,78))+line(76,46,196,102,'pass',18,17)+us(196,102,7),
'block':''.join(them(148,y) for y in(18,46,74,102))+''.join(them(186,y) for y in(32,60,88))+us(60,60,10)+line(60,60,128,16,'run',16,0)+line(60,60,128,104,'run',16,0),
'cut':k('M214 6V114M214 44h8v32h-8','goal')+us(196,20,7)+line(196,20,120,72,'pass',16,17)+us(120,72,8)+them(172,58)+them(178,86),
'height':k('M20 10V110M80 10V110M140 10V110','ghost')+''.join(us(140,y,'',f'hh{y}') for y in(22,60,98))+them(200,40)+them(200,80)+line(134,60,40,60,'run',18,0),
'trap':k('M10 8H220','pl')+them(150,26)+us(104,30,11)+us(134,72,8)+us(190,58,9)+line(104,30,134,28,'run',14,0)+line(134,72,146,42,'run',14,0)+line(190,58,166,36,'run',14,0),
'manzone':us(40,36,4)+them(66,40)+us(40,84,5)+them(66,88)+k('M130 12H218V54H130ZM130 66H218V108H130Z','ghost')+us(174,33,4,'z4')+us(174,87,5,'z5'),
'six':them(116,60)+ball(104,68)+us(56,26,8)+us(50,92,6)+us(180,40,10)+line(56,26,102,52,'run',14,2)+line(50,92,100,72,'run',14,2)+line(180,40,132,56,'run',14,2),
'rest':dots(((196,20),(204,50),(200,80),(188,106),(160,64)),8)+us(50,40,4)+us(50,80,5)+us(96,60,6)+them(76,20)+k('M124 8V112','ghost'),
'counter':us(28,60,8)+ball(42,68)+line(28,60,120,60,'run',20,0)+line(60,18,190,24,'run',0,0,bend=-6)+line(60,102,190,96,'run',0,0,bend=6)+op((156,50),(156,74)),
'corner':k('M220 114V96M202 114H220M220 44h6v32h-6','goal')+us(206,100,7)+us(110,60,4)+us(130,34,5)+line(206,100,150,60,'pass',14,14,bend=24)+them(158,30)+line(110,60,146,60,'run',14,0),
'box':k('M10 44h-6v32h6M10 14H70V106H10','goal').replace('goal','pl')+us(34,34,4)+us(34,60,5)+us(34,86,6)+them(108,26)+us(86,88,3)+them(108,90)+line(190,110,54,40,'pass',0,8,bend=30),
}
