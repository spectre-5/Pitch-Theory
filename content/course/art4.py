"""Drawings for Level 4. Same signs as art.py: green is your team, open circles are the other team, dashed is the ball, solid is a run.
The shot map and the passing network are drawn from StatsBomb's free match data (Argentina v Saudi Arabia 2022, Japan v Spain 2023)."""
from third import fig, line, us, them, ball, t, cone, auto, cross, ghost, path
from art import front, top, k, press, mini
from art2 import rot, half, wide_pitch, gull, fish
from art3 import pitch, own, dots, op, UP, OUT, BOTH
import math
TL='<path d="M-8 -28L-24 -30L-24 -25L-8 -22Z"/>'
circ=lambda x,y,r,c='k': f'<circle class="{c}" cx="{x}" cy="{y}" r="{r}"/>'
def say(x,y,w,s,tail=0,h=24): return k(f'M{x} {y}h{w}v{h}H{x+w/2+6+tail}l-6 8l-4 -8H{x}Z','k f')+t(x+w/2,y+h/2+5,s)

# ---------- 4.1 The game model
def stool(x): return k(f'M{x-11} 124h22v5h-22ZM{x-7} 129l-4 27M{x+7} 129l4 27','k')
noodles=fig(196, k('M10 156H370','wall')+k('M60 60H320V156H60Z','k f')+k('M50 60L66 30H314L330 60Z','k w')+t(190,51,'Two minutes, or it’s free','middle','b')+k('M60 104H320v8H60Z','k w')+front(150,104,1.0,'me')+k('M206 74h84v24h-84Z','k f')+stool(110)+stool(160)+stool(210)+k('M186 104v-9h-14v9ZM176 92q2 -4 0 -8M182 92q2 -4 0 -8','k')
    +t(110,178,'Hard stools')+t(222,178,'Pay first')+t(248,91,'Four dishes'),
    'A noodle bar with a sign that promises food in two minutes. It has a very short menu, hard stools, and you pay first.')
suitcase=fig(196, k('M70 92H310V160H70Z','k f')+k('M70 92L84 34H296L310 92Z','k f')+k('M166 160v8h48v-8','k')+k('M96 92l-26 -52M104 92l-26 -56M70 40q-4 -8 2 -10M78 36q-4 -8 2 -10','k')+k('M130 92V70q12 -10 24 0V92M126 80h-8M158 80h8','k w')+circ(142,60,9,'k w')
    +k('M196 92q-2 -26 16 -26t16 26Z','k w')+k('M204 78h16','k t')+k('M256 92V52M256 52q-24 0 -26 14q12 -8 26 -2q14 -6 26 2q-2 -14 -26 -14Z','k w')
    +t(54,24,'Skis')+t(142,30,'Teddy')+t(208,58,'Helmet')+t(316,66,'Parasol','start')+t(190,186,'Four people packed. Nobody talked'),
    'An open suitcase with skis, a teddy bear, a helmet and a parasol in it.')
samename=fig(176, mini(20,20,160,((6,34),(48,9),(44,26),(44,42),(48,59),(62,34),(70,20),(70,48),(88,12),(92,34),(88,56)))+mini(206,20,160,((3,34),(17,17),(14,28),(14,40),(17,51),(25,34),(28,24),(28,44),(36,14),(42,34),(36,54)))+t(100,146,'“4-3-3”')+t(286,146,'“4-3-3”')+t(100,163,'Hunting','middle','q')+t(286,163,'Waiting','middle','q'),
    'Two teams in the same formation, a 4-3-3. One stands high up the pitch and the other stands in front of its own goal.')
# ---------- 4.2 Positional play
fork=lambda x,y: k(f'M{x} {y}V{y+58}M{x-6} {y-16}v10q0 6 6 6t6 -6v-10M{x} {y-16}v16','k')
knife=lambda x,y: k(f'M{x-2} {y-16}q8 6 6 34h-6ZM{x} {y+18}V{y+58}','k')
spoon=lambda x,y: f'<ellipse class="k" cx="{x}" cy="{y-6}" rx="6" ry="10"/>'+k(f'M{x} {y+4}V{y+58}','k')
drawer=fig(186, k('M10 16H180V150H10ZM200 16H370V150H200Z','k f')+k('M66 16V150M124 16V150','k')+fork(28,54)+fork(47,54)+knife(84,54)+knife(104,54)+spoon(142,54)+spoon(161,54)
    +''.join(rot(x,y,r,f(0,-20)) for f,x,y,r in((fork,238,60,62),(knife,262,112,-40),(spoon,312,64,24),(fork,330,108,-72),(knife,290,86,82),(spoon,232,116,20)))+t(95,172,'You could do it in the dark')+t(285,172,'You need the light on'),
    'Two cutlery drawers. In one, forks, knives and spoons each have a place. In the other they are all mixed up.')
def tab(x,y): return circ(x,y,26,'k w')+top(x-36,y,0)+top(x+36,y,180)
waiter=fig(186, k('M10 12H370V160H10Z','wall nf')+tab(84,86)+tab(296,86)+top(190,86,-90,'me')+line(190,86,132,86,'gaze',16,6).replace(' marker-end="url(#h)"','')+line(190,86,248,86,'gaze',16,6).replace(' marker-end="url(#h)"','')+t(84,42,'“Excuse me!”')+t(296,42,'“The bill, please!”')+t(190,122,'One waiter')+t(190,182,'Go to one, and the other is annoyed'),
    'One waiter stands exactly between two tables, and people at both tables are calling.')
def lanes(x): return k(f'M{x} 14H{x+164}V150H{x}Z','pl')+k(''.join(f'M{x} {y}H{x+164}' for y in(38,66,98,126)),'ghost')
robots=fig(176, lanes(10)+lanes(206)+us(128,26,11)+us(112,52,8)+us(40,52,3)+us(320,26,3)+us(268,52,11)+us(336,82,8)+line(236,46,302,28,'run',0,0)+line(320,42,284,50,'run',0,0)+line(310,58,325,68,'run',0,0)+t(92,170,'Before')+t(288,170,'Same places, new people'),
    'The left side of a pitch cut into lanes, before and after. The 3, 8 and 11 have swapped, and the lanes are still full.')
# ---------- 4.3 Relational play
note=lambda x,y: f'<ellipse class="inkf" cx="{x}" cy="{y}" rx="4" ry="3"/>'+k(f'M{x+4} {y}V{y-18}l7 4','k')
def bow(x,y,r): return f'<path class="gaze" d="M{x-r} {y-r*.4:.0f}Q{x} {y-r*1.1:.0f} {x+r} {y-r*.4:.0f}"/>'
jam=fig(196, k('M10 156H370','wall')+front(74,156,1.5,'pp',OUT)+k('M96 118H150V126H96ZM102 126V156M146 126V156','k f')+front(196,156,1.5,'me',TL)+k('M180 116q-14 18 -4 26q12 4 10 -10','k w')+front(290,156,1.5,'pp')+k('M306 72q8 -4 8 6v34q12 6 10 22q-4 16 -20 14q-14 -4 -10 -18q-2 -14 8 -18Z','k w')+k('M308 78V140','k t')
    +note(130,64)+note(228,58)+note(340,58)+k('M100 74Q142 46 178 72M218 72Q252 46 280 74','gaze')+t(84,178,'Piano')+t(196,178,'Saxophone')+t(296,178,'Bass')+t(190,24,'Nobody has a sheet of music'),
    'Three musicians, on piano, saxophone and bass, play together without any sheet music. Each one is listening to the next.')
import random; R_=random.Random(5); B=[(R_.uniform(-150,150),R_.uniform(-44,44)) for i in range(90)]; B=[b for i,b in enumerate(B) if all(math.dist(b,c)>11 for c in B[:i])]
birds=''.join(k(f'M{190+x-5:.0f} {84+y-3+x*x*.0012:.0f}q3 -4 5 1q3 -5 6 0','k') for x,y in B if (x/150)**2+(y/44)**2<1.02)
starling=fig(186, birds+circ(214,76,24,'ringd')+k('M10 160H370M40 160v-22h26v22M46 138l7 -10l7 10M300 160q-2 -22 14 -30q16 8 14 30','wall')+t(270,48,'It only watches these','start','q').replace('x="270"','x="236"').replace('y="48"','y="24"')+t(190,180,'Hundreds of starlings, and no captain'),
    'A large flock of starlings in the evening sky. A ring shows one bird and the few neighbours it is watching.')
swarm=fig(176, k('M10 10H180V146H10ZM200 10H370V146H200Z','pl')+us(96,76,8)+us(74,62,7)+us(78,90,3)+us(114,60,10)+us(118,88,6)+them(98,52)+them(98,102)+ball(108,78)+us(250,96,8)+us(240,40,3)+us(296,62,10)+us(224,122,6)+us(340,34,9)+them(280,98)+them(270,68)+them(318,78)+ball(262,106)+line(250,96,296,62,'pass',18,16)+line(296,62,340,34,'pass',16,16)+t(95,168,'Bees')+t(285,168,'A team'),
    'Two groups of players around the ball. In one they stand on top of each other. In the other they are close, but each one is on a diagonal with a clear pass.')
# ---------- 4.4 The high press
def court(x): return k(f'M{x} 20H{x+164}V148H{x}ZM{x} 36H{x+164}M{x} 132H{x+164}M{x+42} 36V132M{x+122} 36V132M{x+42} 84H{x+122}','pl')+k(f'M{x+82} 12V156','k')
tennis=fig(196, court(10)+court(206)+top(108,84,0,'me')+top(24,84,0)+top(304,84,0,'me')+top(220,84,0)+line(24,84,108,84,'pass',14,16)+line(220,84,360,112,'bad dash',14,0,bend=-72)+t(134,72,'You')+t(304,114,'You')+t(92,178,'Close to the net: no time')+t(288,178,'And then this happens'),
    'Two tennis courts from above. In one, you stand at the net and reach the ball early. In the other, the ball goes over your head and lands behind you.')
def blind(x,l,r,c='k f'): return k(f'M{x} 20h140v126h-140Z','wall nf')+k(f'M{x-6} 16h152v8h-152Z','k w')+''.join(k(f'M{x+2} {24+(l*i/7):.0f}L{x+138} {24+(r*i/7):.0f}') for i in range(1,8))+k(f'M{x+2} {24+l}L{x+138} {24+r}v5L{x+2} {29+l}Z','k w')
blinds=fig(186, blind(24,46,46)+blind(216,34,104)+k('M34 24V70M154 24V70','k t')+k('M226 24V58M346 24V122','k t')+k('M218 66L340 134','gaze')+t(94,170,'Both strings')+t(286,170,'One string')+circ(262,112,11,'k w')+k('M262 94v-5M262 130v5M244 112h-5M280 112h5M249 99l-4 -4M275 99l4 -4M249 125l-4 4','k'),
    'Two window blinds. One has been pulled up straight. The other has been pulled on one side only, and the sun comes in underneath.')
milan=fig(212, wide_pitch(202)+''.join(us(x,y,n,f'mi{n}') for x,y,n in((222,40,3),(214,84,6),(214,120,5),(222,154,2),(262,44,7),(256,86,8),(256,120,4),(262,152,11),(298,88,9),(300,122,10)))+us(100,102,1)+op((330,70),(338,102),(326,140),(312,30),(330,176),(282,104),(278,66),(280,142),(236,102),(240,64))+ball(328,112)+k('M212 180H304M212 175v10M304 175v10','k')+t(258,195,'A very short team','middle','q')+t(150,56,'All this grass','middle','q')+t(150,68,'is empty','middle','q'),
    'Milan’s ten outfield players stand close together in the opponents’ half. From their defenders to their forwards is a very short way. Behind them is a lot of empty grass.','Simplified, with positions placed by eye. Milan attack to the right.')
alone=fig(176, pitch(156)+us(210,84,9)+op((300,40),(322,84),(300,130))+line(210,84,286,48,'run',14,6)+line(300,54,320,70,'pass',2,2)+line(320,98,306,116,'pass',0,2)+ball(312,132)+''.join(us(x,y,n) for x,y,n in((78,34,8),(74,84,6),(78,132,10)))+t(210,118,'Very tired')+t(78,60,'“Good effort!”')+t(146,30,'Forty metres','middle','q')+k('M92 38H196','k t')+t(190,172,''),
    'The 9 runs alone at three defenders, who pass the ball around. The 9’s teammates stand forty metres behind.')
# ---------- 4.5 Control without the ball
post=lambda x,y: circ(x,y,3.4,'inkf')
queue=fig(180, k('M24 24H356V136M24 24V136H300M24 52H300M80 80H356M24 108H300','k')+''.join(post(x,y) for x,y in((24,24),(190,24),(356,24),(24,52),(162,52),(300,52),(80,80),(218,80),(356,80),(24,108),(162,108),(300,108),(24,136),(162,136),(300,136),(356,136)))
    +''.join(top(x,y,r) for x,y,r in((80,38,0),(150,38,0),(230,38,0),(328,52,90),(260,66,180),(170,66,180),(90,66,180),(52,82,90),(120,94,0),(210,94,0),(328,108,90)))+line(328,122,328,164,'run',0,0)+t(180,166,'Nobody pushed you. You just walked'),
    'An airport queue from above. The barriers make everybody walk back and forth along the same path.')
heron=fig(196, k('M10 128q22 -7 45 0t45 0t45 0t45 0t45 0t45 0t45 0t45 0','k t')+k('M150 74Q176 52 214 74Q236 82 246 98Q210 100 184 96Q156 94 150 74Z','k w')+k('M152 78Q138 62 150 48Q160 38 150 26','k')+k('M156 80Q146 62 156 50Q166 38 154 22','k')+k('M156 20Q146 14 142 24L112 30L144 31Q152 32 156 26Z','k w')+'<circle class="inkf" cx="147" cy="23" r="1.6"/>'+k('M192 96V150M206 98V150M150 20q14 -8 24 -2','k')+fish(80,152,'k w',1)+fish(124,164,'k w',-1)+fish(300,156,'k w',-1)+line(98,152,136,150,'run',0,0)+t(286,60,'Doing nothing','start').replace('x="286"','x="254"')+t(254,77,'at all','start')+t(76,184,'Coming closer'),
    'A heron stands completely still in the water while small fish swim closer to its legs.')
castle=fig(186, ''.join(k(f'M{x} 150V56h12v10h10v-10h12v10h10v-10h12v10h10v-10h12V150Z','k f')+k(f'M{x+30} 84h18v12h-18Z','k w') for x in(50,250))+k('M76 150v-24q13 -14 26 0v24','k w').replace('M76','M76')+k('M78 128l22 20M100 128l-22 20','bad')+k('M276 150v-24q13 -14 26 0v24Z','inkf')+k('M10 150H370','wall')+line(312,146,364,146,'run',0,0)+front(16,150,.01)+t(89,174,'Safe, and stuck')+t(289,174,'Safe, with a gate')+t(89,46,'“Now what?”')+t(330,132,'Out!','start'),
    'Two castles. One has a door that is nailed shut. The other has an open gate, and somebody is running out of it.')
# ---------- 4.6 System against system
chair=lambda x,y: k(f'M{x-8} {y-46}V{y}M{x-8} {y-22}H{x+12}V{y}M{x-8} {y-46}h4','k')
def couple(x): return front(x-13,150,1.35,'pp',OUT)+front(x+13,150,1.35,'me',TL)
dance=fig(186, k('M10 150H370','wall')+couple(62)+couple(142)+couple(222)+front(300,150,1.35,'me',OUT)+chair(334,150)+k('M190 14v14','k t')+circ(190,36,8,'k w')+t(142,174,'Three and three')+t(316,174,'And one more')+note(110,60)+note(262,56),
    'Three couples are dancing. A fourth green dancer has no partner and is dancing with a chair.')
parasols=fig(190, k('M10 150H370','wall')+''.join(k(f'M{x} 62V150M{x-62} 72Q{x} 14 {x+62} 72Q{x+41} 62 {x+21} 72Q{x} 62 {x-21} 72Q{x-41} 62 {x-62} 72Z','k f') for x in(104,264))+k('M164 34L176 150H204L200 34Z','cone')+circ(184,18,8,'k w')+''.join(k(f'M{x} 150h42q6 -10 -4 -10h-38Z','k w')+circ(x+4,136,6,'k f') for x in(66,240))+front(188,150,1.1,'me')+t(100,172,'Shade')+t(188,172,'Sunburn')+t(268,172,'Shade'),
    'Two parasols on a beach stand side by side. Between them is a strip where the sun gets through, and somebody is standing in it.')
paper=fig(176, k('M14 14H176V140H14Z','k w')+mini(24,30,142,((20,12),(16,26),(16,42),(20,56),(38,34),(52,20),(52,48),(76,12),(80,34),(76,56)))+wide_pitch(140).replace('M10 10H370V140H10ZM190 10V140','M204 14H370V140H204ZM287 14V140').split('M370')[0].rstrip('"/>')+'"/>'+dots(((228,30),(224,60),(236,92),(222,120),(268,96),(290,50),(262,54),(338,26),(300,92),(322,112)),5)+t(346,72,'')+k('M314 20l4 -6M324 15l0 -7','k')+t(95,164,'On the board')+t(287,164,'After three minutes'),
    'The same team twice. On the tactics board the players stand in neat rows. On the pitch, after three minutes, they are all over the place.')
# ---------- 4.7 Shots and xG
sock=lambda x,y,r=0,c='k w': rot(x,y,r,k('M-5 -12H5V2L14 8Q16 14 8 14L-5 6Z',c))
basket=lambda x,y: k(f'M{x-22} {y-34}H{x+22}L{x+16} {y}H{x-16}Z','k f')+k(f'M{x-20} {y-24}H{x+20}M{x-18} {y-12}H{x+18}M{x-8} {y-34}L{x-6} {y}M{x+8} {y-34}L{x+6} {y}','k t')
socks=fig(196, k('M10 150H370','wall')+basket(330,150)+front(290,150,1.3,'me',OUT)+k('M20 120H96V138H20ZM24 138V150M92 138V150M20 120V98H30V120','k f')+front(66,120,1.05,'me',OUT)+k('M92 82Q200 6 318 106','bad dash')+sock(196,54,20)+sock(222,142,80)+sock(258,144,-70)+sock(176,143,100)+t(80,174,'From the bed: 1 in 10')+t(300,174,'From here: 9 in 10'),
    'Two people throw socks into a laundry basket. One stands right next to it. The other sits on a bed on the far side of the room, with several socks lying on the floor.')
def row10(y,n,lab,x0=150): return ''.join(circ(x0+i*20,y,7,'dot' if i<n else 'seat') for i in range(10))+t(136,y+5,lab,'end')
tens=fig(176, row10(34,8,'A penalty')+row10(84,1,'A 0.1 shot')+t(240,122,'How many go in, out of ten like it'),'Two rows of ten circles. For a penalty, eight are green. For a shot worth 0.1, one is green.')
def pct(x,n,lab,sub): return ''.join(circ(x+i%10*15,24+i//10*15,5,'dot' if i<n else 'seat') for i in range(50))+t(x+67,116,lab,'middle','b')+t(x+67,134,sub)
fifty=fig(150, pct(26,40,'0.79','A penalty')+pct(218,4,'0.08','Al-Shehri’s goal'),
    'Two blocks of fifty circles. For a penalty, forty of the fifty are green. For a shot worth 0.08, four of the fifty are green.','Fifty shots like each one. Green goes in.')
umb=lambda x,y,c='k w': k(f'M{x-26} {y}Q{x} {y-38} {x+26} {y}Q{x+17} {y-7} {x+9} {y}Q{x} {y-7} {x-9} {y}Q{x-17} {y-7} {x-26} {y}ZM{x} {y-4}V{y+34}q-2 7 -9 3',c)
weather=fig(186, k('M10 150H370','wall')+k('M24 26H150V96H24ZM74 96v10h26v-10M60 106h54','k f')+t(87,58,'30%','middle','b')+t(87,80,'chance of rain')+front(264,150,1.7,'me')+k('M214 50q-18 0 -16 -14q4 -14 20 -10q8 -16 28 -12q18 0 22 12q22 -4 24 12q0 12 -16 12Z','k w')+''.join(k(f'M{x} {y}l-4 12') for x,y in((218,62),(238,58),(290,62),(302,86),(226,90),(312,118),(218,124),(334,70),(340,104)))+t(260,174,'“They said it wouldn’t!”')+t(87,130,'They didn’t','middle','q'),
    'A television says there is a thirty per cent chance of rain. A person stands in the rain without an umbrella.')
ARG=[(104,44,.15,0),(108,40,.78,1),(98,20,.01,0),(113,34,.09,0),(101,42,.05,0),(111,40,.33,0),(116,37,.64,0),(116,31,.08,0),(111,54,.06,0),(87,57,.02,0),(108,40,.04,0),(93,47,.06,0),(114,32,.08,0),(110,38,.05,0),(112,33,.06,0)]
KSA=[(108,30,.08,1),(105,54,.04,0),(102,25,.03,1)]
def shots():
    o=''
    for S,f in((sorted(ARG,key=lambda s:-s[2]),0),(KSA,1)):
        for x,y,v,g in S:
            X,Y=((120-x),(80-y)) if f else (x,y); o+=f'<circle class="{"dot" if g else "k w"}" cx="{10+X*3:.0f}" cy="{10+Y*2.45:.0f}" r="{2.4+math.sqrt(v)*13:.1f}"{"" if g else " fill-opacity=\".6\""}/>'
    return o
shotmap=fig(214, k('M10 10H370V206H10ZM190 10V206M370 54H316V162H370M370 83H352V133H370M10 54H64V162H10M10 83H28V133H10','pl')+k('M370 98h6v20h-6M10 98h-6v20h6','goal')+shots()
    +t(120,40,'Saudi Arabia','middle','b')+t(120,54,'3 shots, 2 goals')+t(256,40,'Argentina','middle','b')+t(256,54,'15 shots, 1 goal')+t(272,186,'Bigger circle, better chance','middle','q')+t(116,186,'Green went in','middle','q').replace('x="116"','x="110"'),
    'A map of every shot. Argentina have fifteen, most of them inside the penalty area, and one is a goal from a penalty. Saudi Arabia have three small circles, and two of them are goals.','Every shot, in its real place. Data: StatsBomb.')
board2=fig(166, k('M40 20H340V126H40Z','k w')+k('M190 20V126M40 48H340','k t')+t(115,40,'Goals','middle','b')+t(265,40,'xG','middle','b')+t(76,74,'Argentina','start').replace('x="76"','x="54"')+t(146,74,'1','middle','b')+t(54,104,'Saudi Arabia','start')+t(146,104,'2','middle','b')+t(204,74,'Argentina','start')+t(310,74,'2.5','middle','b')+t(204,104,'Saudi Arabia','start')+t(310,104,'0.15','middle','b')+t(115,150,'Goes in the table')+t(265,150,'Goes in your notebook'),
    'A scoreboard in two halves. Goals: Argentina 1, Saudi Arabia 2. xG: Argentina 2.5, Saudi Arabia 0.15.')
# ---------- 4.8 The right number
case=lambda x,y: k(f'M{x-34} {y-44}H{x+34}V{y}H{x-34}ZM{x-12} {y-44}v-9h24v9M{x-20} {y-44}V{y}M{x+20} {y-44}V{y}','k f')
thermo=fig(186, k('M10 150H370','wall')+case(130,150)+rot(208,120,40,k('M-5 -58q5 -6 10 0V8H-5Z','k f')+circ(0,16,11,'dot')+k('M0 8V-26','k'))+front(280,150,1.6,'me',TL)+say(236,18,120,'“It weighs 21°.”',-10)+t(130,176,'A suitcase')+t(212,176,'Not a scale').replace('x="212"','x="222"'),
    'A person is holding a thermometer against a suitcase and says that it weighs twenty-one degrees.')
cafe=fig(186, k('M10 150H370','wall')+k('M30 40H250V150H30ZM24 40L36 18H244L256 40Z','k f')+k('M46 58H128V112H46Z','k w')+k('M196 150V66H234V150','k w')+''.join(k(f'M{x} 128h26M{x+13} 128V150M{x+4} 150h18','k') for x in(60,110,150))+front(290,150,1.5,'me')+say(268,42,92,'“Perfect!”',-14)+k('M138 60h48v36h-48Z','k f')+t(162,76,'Complaints','middle','q').replace('class="lb q"','class="lb q" style="font-size:9px;stroke:none"')+t(162,92,'0','middle','b')+t(140,176,'Guests today: 0'),
    'A café with a sign that says zero complaints. The tables are empty and the owner is proud.')
ppda=fig(196, f'<path class="hot-cell" d="M154 14H370V150H154Z"/>'+k('M10 14H370V150H10ZM190 14V150M370 50H314V114H370M10 50H66V114H10','pl')+op((330,46),(338,96),(286,70),(276,120),(226,56))+line(330,46,338,96,'pass',12,12)+line(338,96,286,70,'pass',12,12)+line(286,70,226,56,'pass',12,12)+us(206,68,9)+us(264,44,7)+us(250,104,10)+ball(222,72)+t(82,86,'Doesn’t count')+t(262,168,'Three passes, one tackle: PPDA 3')+t(262,186,'The 60% nearest their goal','middle','q'),
    'A pitch with the sixty per cent nearest the opponents’ goal shaded. The opponents make three passes there before your 9 makes a tackle, so the PPDA is three.')
NP={'MR':(12,41),'OB':(70,66),'IP':(49,53),'RG':(48,24),'OC':(73,8),'TA':(69,36),'AB':(75,52),'AP':(76,20.5),'MC':(80,26.5),'JH':(84,33),'SP':(89,61)}
NE={'IP OB':38,'IP RG':31,'AB OB':23,'OC TA':19,'AB TA':17,'OB TA':16,'RG TA':16,'OC RG':15,'MC TA':15,'IP TA':14,'AP RG':14,'OB SP':14,'AP TA':13,'AP MC':13,'AB IP':13,'JH TA':11,'AB SP':10,'AP JH':9}
nx=lambda p:(10+p[0]*3,10+p[1]*2.75)
def edges():
    o=''
    for e,n in NE.items(): (a,b),(c,d)=(nx(NP[q]) for q in e.split()); o+=f'<path d="M{a:.0f} {b:.0f}L{c:.0f} {d:.0f}" fill="none" stroke="var(--accent)" stroke-opacity=".45" stroke-linecap="round" style="stroke-width:{n*.17:.1f}px;vector-effect:none"/>'
    return o
network=fig(238, k('M10 10H370V230H10ZM190 10V230M370 58.500H316V181.500H370M370 92H352V148H370M10 58.500H64V181.500H10','pl')+edges()+''.join(us(*[round(v) for v in nx(p)],q,'n'+q) for q,p in NP.items())+t(318,30,'Japan’s goal','middle','q')+t(60,222,'Spain’s goal','middle','q')+t(326,112,'Not many lines','middle','q')+t(326,124,'reach here','middle','q'),
    'Spain’s passing network. The thickest lines join the defenders Paredes, Batlle and Gálvez near the halfway line. Only a few thin lines reach the attackers near Japan’s goal.','Spain in the first half against Japan. Each player stands at their average position, with a few moved slightly so you can see them. Thicker line, more passes. Data: StatsBomb.')
meeting=fig(186, k('M10 150H370','wall')+k('M110 106H270V114H110ZM126 114V150M254 114V150','k f')+front(84,150,1.5,'pp',OUT)+front(296,150,1.5,'me')+k('M16 12H270V62H108l-14 12l2 -12H16Z','k f')+k('M28 24H256M28 34H240M28 44H250M28 53H180','k t')+say(278,34,52,'“No.”',-14)+t(84,176,'81% of the words')+t(296,176,'The decision'),
    'Two people at a table. One has an enormous speech bubble full of text. The other says only “No.”')
# ---------- 4.9 How tactics evolved
def lock(x,y,s=1,c='k w'): return f'<g transform="translate({x} {y}) scale({s})">'+k('M-18 0H18V28H-18Z',c)+k('M-11 0V-10Q-11 -22 0 -22T11 -10V0','k')+k('M0 10v8','k')+'</g>'
def key(x,y): return circ(x-16,y,9,'k f')+k(f'M{x-7} {y}H{x+20}M{x+12} {y}v8M{x+19} {y}v7','k')
locks=fig(176, lock(48,66)+key(136,78)+lock(228,66,1.25,'k f')+key(326,78)+k('M340 88v9M334 88v6','k')+line(74,78,104,78,'run',0,0)+line(166,78,196,78,'run',0,0)+line(258,78,292,78,'run',0,0)+t(48,122,'A lock')+t(136,122,'A key')+t(228,122,'A better lock')+t(330,122,'Oh no')+t(190,160,'Nobody ever finished this'),
    'A lock, a key that opens it, a better lock, and a more complicated key.')
def pot(x,y): return k(f'M{x-26} {y-30}H{x+26}V{y-4}Q{x+26} {y} {x+20} {y}H{x-20}Q{x-26} {y} {x-26} {y-4}ZM{x-34} {y-24}h8M{x+26} {y-24}h8','k w')+k(f'M{x-8} {y-38}q4 -6 0 -12M{x+6} {y-38}q4 -6 0 -12','k t')
soup=fig(186, k('M10 150H370','wall')+k('M134 104H246V150H134Z','k f')+pot(190,104)+front(256,150,1.45,'me',TL)+k('M232 98L204 72','k')+front(70,150,1.45,'pp',UP)+k('M85 88q8 -12 14 -4','k')+front(330,150,1.1,'pp')+line(120,132,88,132,'run',0,0)+line(320,86,276,86,'run',0,0,bend=16)+t(62,176,'On the phone')+t(190,176,'Never alone')+t(312,176,'Next in line'),
    'A pot of soup on a stove. One person has gone to answer the phone, the nearest person is stirring, and another is ready to take their place.')
vinyl=fig(186, ''.join(circ(x,78,48,'k w')+circ(x,78,36,'k t')+circ(x,78,26,'k t')+circ(x,78,13,'dot')+circ(x,78,2,'inkf') for x in(82,298))+k('M134 26L104 58M250 26','k')+k('M350 26L320 58','k')+line(142,78,238,78,'run',0,0,bend=-16)+t(82,150,'1970')+t(298,150,'Today')+t(190,58,'“Old rubbish”')+t(82,168,'Because it was new','middle','q')+t(298,168,'Because of streaming','middle','q'),
    'The same record twice, in 1970 and today. In between, people called it old rubbish.')
TITLE4={
 'model':circ(115,60,16,'dot')+''.join(k(f'M{115+c*20:.0f} {60+s*20:.0f}L{115+c*40:.0f} {60+s*30:.0f}','k') for c,s in((-1.6,-1),(1.6,-1),(-1.6,1),(1.6,1)))+op((40,20),(190,20))+us(40,100,'','mo1')+us(190,100,'','mo2')+ball(204,110)+ball(54,30),
 'lanes':k('M10 8H220V112H10ZM10 26H220M10 48H220M10 72H220M10 94H220','pl')+us(180,17,11)+us(156,37,8)+us(184,60,9)+us(156,83,10)+us(180,103,7)+us(46,60,6)+line(46,60,156,37,'pass',16,16),
 'ladder':us(40,96,6)+us(104,64,10)+us(170,30,9)+line(40,96,104,64,'pass',16,16)+line(104,64,170,30,'pass',16,16)+them(76,40)+them(140,92)+us(66,18,3)+us(30,54,8),
 'press':k('M120 8V112','ghost')+us(134,24,7)+us(130,60,6)+us(134,96,11)+us(170,46,10)+us(174,80,9)+them(210,60)+ball(198,66)+line(110,60,28,60,'bad dash',0,0)+line(174,80,196,72,'run',14,2),
 'block':k('M10 40h-6v40h6','goal')+''.join(us(x,y,'',f'bl{x}{y}') for x in(44,84) for y in(26,50,74,98))+op((140,60),(150,20),(150,100))+line(140,60,150,20,'pass',13,13)+line(140,60,190,60,'gaze',0,0).replace(' marker-end="url(#h)"','')+k('M106 60H120','k'),
 'match':us(60,34,8)+them(74,10)+us(60,86,6)+them(74,110)+us(160,60,10)+circ(160,60,19,'ringd')+line(60,34,160,60,'pass',16,22),
 'xg':k('M206 20V100M206 38h8v44h-8M206 24H150V96H206','goal')+circ(188,60,18,'dot')+circ(160,40,9,'k w')+circ(120,76,5,'k w')+circ(76,40,3,'k w'),
 'numbers':k('M20 104H214','k')+k('M34 104V62h26v42ZM90 104V34h26v70Z','k w')+k('M146 104V78h26v26Z','inkf').replace('inkf','dot')+t(47,52,'81%')+t(103,24,'98%')+t(159,68,'4–0'),
 'evolve':us(28,60,'','ev1')+line(28,60,84,60,'run',16,16)+them(84,60)+line(84,60,140,60,'run',14,16)+us(140,60,'','ev2')+line(140,60,196,60,'run',16,14)+them(196,60)+line(196,48,34,44,'gaze',4,0,bend=44)}
