"""Drawings for Level 2. Same signs as art.py: green is your team, open circles are the other team, dashed is the ball, solid is a run."""
import math
from third import fig, line, us, them, ball, t, cone, auto, cross, ghost, path
from art import front, top, k, press, mini, F442, F433, F352
rot=lambda x,y,r,s: f'<g transform="translate({x} {y}) rotate({r})">{s}</g>'
half=lambda b=200: k(f'M10 10H370V{b}H10ZM370 {b//2-48}H306V{b//2+58}H370M370 {b//2-20}H342V{b//2+30}H370','pl')+k(f'M370 {b//2-9}h7v28h-7','goal')
wide_pitch=lambda b=200: k(f'M10 10H370V{b}H10ZM190 10V{b}M370 {b//2-40}H318V{b//2+50}H370M10 {b//2-40}H62V{b//2+50}H10','pl')

# ---------- 2.1 Make the pitch big
sheet=fig(186, ''.join(k(f'M{x} 20h140v132h-140Z','k f')+k(f'M{x+12} 28h50v22h-50ZM{x+78} 28h50v22h-50Z','k t') for x in(24,216))
    +k('M24 58H164V152H24Z','k w')+k('M216 58H356V104Q338 112 326 128Q314 144 308 152H216Z','k w')+k('M30 58v94M158 58v94M222 58v94','k t')+k('M356 104Q338 112 326 128Q314 144 308 152','k')
    +line(300,96,226,64,'run',0,0)+t(94,176,'Nobody touches it')+t(286,176,'Pull one corner'),
    'A bed seen from above, twice. Once the sheet covers it all. Then one corner has been pulled, and the opposite corner is bare.')
wasp=fig(186, k('M10 150H370','wall')+k('M112 116h76v6h-76ZM122 122V150M178 122V150','k f')+k('M138 98h24v18h-24ZM136 92h28v6h-28Z','k w')+k('M144 107h12','k t')
    +'<g transform="translate(92 70)"><ellipse class="inkf" rx="10" ry="6"/><path class="k t" d="M-4 -5Q-10 -20 0 -18Q6 -12 0 -5M2 -5Q8 -18 14 -14Q14 -8 6 -3"/></g>'+k('M30 48q14 -16 24 0t24 14','gaze')
    +front(296,150,1.5)+front(340,150,1.5)+line(222,96,280,96,'chase',0,0)
    +t(92,44,'One wasp')+t(150,174,'Free jam')+t(318,174,'Three steps back'),
    'A wasp flies towards a picnic table. Two people have stepped back from it, and the jam is left alone.')
bayern=fig(212, half()+them(286,72)+them(286,104)+them(286,136)+them(250,120)+them(256,84)+us(196,182,'','gh')+ball(208,176)+line(196,182,316,54,'pass',14,14,bend=-26)+us(316,50,'','sp')+ghost(214,30)+line(214,30,316,50,'run',13,15)
    +t(130,187,'Graham Hansen')+t(330,28,'Paralluelo')+t(304,176,'Bayern, packed in'),
    'Barcelona attack to the right. Graham Hansen crosses from the right wing, over a crowd of Bayern defenders in the middle. Paralluelo arrives at the far post from the left.','Simplified, with positions placed by eye. Barcelona attack to the right.')
lift=fig(196, k('M40 16H176V160H40ZM206 16H342V160H206Z','wall nf')+k('M108 16v-8M274 16v-8','k t')+''.join(front(x,158,1.35,c) for x,c in((58,'pp'),(80,'pp'),(102,'me'),(124,'pp'),(146,'pp'),(162,'pp')))+''.join(front(x,158,1.35,c) for x,c in((230,'pp'),(268,'me'),(312,'pp')))+'<circle class="k f" cx="288" cy="153" r="3.5"/>'+k('M291.5 153h11v4M298 153v3','k')
    +t(108,184,'Everybody helps')+t(274,184,'Most of them get out'),
    'A lift, twice. Crammed with six people, nobody can reach the dropped keys. With three people there is room to pick them up.')
garage=fig(196, k('M10 10H370V186H10Z','pl')+k('M36 40H176V160H36Z','k t')+''.join(us(x,y,'',f'g{i}') for i,(x,y) in enumerate(((62,72),(112,66),(82,130),(146,136))))+''.join(them(x,y) for x,y in((88,92),(138,98),(56,112),(114,116)))+ball(100,106)
    +us(290,60,7)+them(322,72)+line(180,86,290,60,'run',4,16)+t(106,180,'Eight in a garage')+t(300,112,'One goes away and')+t(300,130,'takes a defender'),
    'Four attackers and four defenders crowded into a small square around the ball. The 7 has run away from it, and a defender has followed.')
lazy=fig(176, k('M10 10H370M10 166H370','pl')+us(150,28,11)+them(198,34)+them(198,124)+k('M176 32H168','k t')+us(70,78,8)+line(70,78,262,78,'run',16,0)+k('M198 52V106','ghost')+t(150,60,'')+t(222,38,'Stuck with the 11','start')+t(222,128,'Can’t help','start')+t(286,82,'The way in','start'),
    'The 11 stands still on the touchline. The nearest defender has to stay with them, so there is a gap for the 8 to run through.')
# ---------- 2.2 Help the player on the ball
pillar=fig(186, k('M24 34h42v118h-42Z','k w')+t(45,97,'Stage')+cone(296,93,66,93,226,8,14)+k('M160 62h30v62h-30Z','k f')+top(296,93,180,'pp')+top(296,146,196,'me')+line(296,112,296,134,'run',0,0)+line(296,146,70,112,'gaze',18,2).replace(' marker-end="url(#h)"','')
    +t(175,54,'Pillar')+t(314,98,'Blocked','start')+t(296,180,'One seat along'),
    'A concert from above. One seat is right behind a pillar. One seat along, there is a clear line to the stage.')
chase=fig(186, k('M136 52h108v80h-108Z','k f')+t(190,97,'Table')+top(300,92,180,'me')+top(84,92,0,'pp')+line(300,92,196,30,'run',18,0,bend=34)+line(300,92,196,156,'run',18,0,bend=-34)+t(84,130,'Your brother')+t(320,130,'You')+t(190,22,'')+t(84,58,'Which way?'),
    'A table from above. You are on one side and your brother is on the other. You can run either way round, so he has to guess.')
ring=[(110,40),(262,40),(312,118),(186,176),(62,118)]
rondo=fig(212, ''.join(k(f'M{ring[i][0]} {ring[i][1]}L{ring[(i+1)%5][0]} {ring[(i+1)%5][1]}','ghost') for i in range(5))+''.join(us(x,y,'',f'r{i}') for i,(x,y) in enumerate(ring))+them(152,108)+ball(122,50)
    +line(110,40,262,40,'pass',15,16)+line(110,40,62,118,'pass',14,16)+cone(152,108,186,174,62,17,12)+t(186,206,'Hidden')+t(176,104,'One in the middle','start')+t(190,30,'Two good passes'),
    'Five players in a ring keep the ball from one in the middle. The player on the ball can reach the two on either side. The one opposite is hidden behind the player in the middle.')
net=[(48,106),(112,44),(124,170),(262,40),(270,172),(332,104)]; mid=(188,106)
guijarro=fig(212, k('M10 10H370V202H10ZM190 10V202','pl')+''.join(k(f'M{a[0]} {a[1]}L{b[0]} {b[1]}','ray') for a,b in [(n,mid) for n in net]+[(net[0],net[1]),(net[0],net[2]),(net[1],net[3]),(net[2],net[4]),(net[3],net[5]),(net[4],net[5])])
    +''.join(us(x,y,'',f'n{i}') for i,(x,y) in enumerate(net))+us(*mid,'','pg')+f'<circle class="ringd" cx="{mid[0]}" cy="{mid[1]}" r="17"/>'+t(188,142,'Guijarro','middle','b q'),
    'Seven Barcelona players joined by lines that make triangles. Patri Guijarro is in the middle, and is part of nearly all of them.','The idea, not the exact positions. Every line is a pass that could be played.')
imfree=fig(186, k('M10 10H370V176H10Z','pl')+cone(64,93,300,93,280,9,14)+us(64,93,6)+ball(78,103)+them(170,93)+front(296,116,1.2,'me','<path d="M8 -28L14 -52L19 -51L12 -25Z"/>')+t(296,42,'“I’m free!”')+t(170,126,'No, you aren’t')+t(296,136,'')
    , 'The 6 has the ball. A teammate waves an arm and shouts “I’m free”, but a defender is standing exactly between them.')
# ---------- 2.3 When to go forward
def tractor(x,y): return k(f'M{x-20} {y-9}h30v18h-30Z','k w')+k(f'M{x-16} {y-14}h12v5h-12ZM{x-16} {y+9}h12v5h-12ZM{x+3} {y-12}h7v4h-7ZM{x+3} {y+8}h7v4h-7Z','inkf')
overtake=fig(196, k('M10 46H370M10 146H370','wall')+k('M10 96H370','wall dash')+auto(70,122,0)+tractor(170,122)+auto(330,70,180,0).replace('glass','glass dk')+line(92,122,248,120,'run',4,0,bend=-88)+t(70,166,'You')+t(170,166,'Tractor')+t(330,34,'Coming the other way')
    .replace('x="330"','x="296"')+t(210,186,''),
    'A road from above. Your car is behind a slow tractor. An arrow shows how you could overtake, but a car is coming the other way.')
steps=''.join(f'h36v26' for _ in range(5))
stairs=fig(196, k('M40 40'+steps+'H350V176H40Z','k f')+front(62,40,.72,'me').replace('scale(0.72)','scale(.72)')+front(202,144,.72,'me')+k('M72 22Q286 14 300 160','bad dash').replace('/>',' marker-end="url(#hr)"/>')+k('M214 130q22 2 24 32','bad dash').replace('/>',' marker-end="url(#hr)"/>')+t(136,58,'From the top','start')+t(116,30,'')+t(246,150,'').replace('246','246')+t(316,96,'A long','start')+t(316,112,'way','start')+t(70,150,'From the bottom,','start')+t(70,166,'nobody notices','start'),
    'A staircase with a person at the top and a person on the bottom step. A slip at the top means a long fall. A slip at the bottom means a small one.')
prices=fig(196, k('M10 34H370V150H10ZM10 62H56V122H10M370 62H324V122H370','pl')+'<rect class="dotr" x="10" y="34" width="120" height="116" opacity=".34"/><rect class="dotr" x="130" y="34" width="120" height="116" opacity=".15"/>'+''.join(cross(x,92) for x in(90,190,290))
    +line(90,92,28,92,'bad',12,0)+t(70,170,'Your goal','middle')+t(310,170,'Their goal')+t(70,24,'Costs a lot','middle','b')+t(190,24,'Some','middle','b')+t(310,24,'Very little','middle','b'),
    'A pitch in three parts. Losing the ball costs a lot near your own goal, some in the middle, and very little near theirs.')
percent=fig(176, ''.join(t(10,y-8,n,'start')+f'<rect class="b2" x="10" y="{y}" width="300" height="24"/><rect class="{c}" x="10" y="{y}" width="{v*3}" height="24"/>'+t(320,y+18,f'{v}%','start','b') for n,v,y,c in(('Manchester City',91,30,'dotk'),('De Bruyne',79,96,'dot')))+t(10,152,'Passes completed after half-time','start','q'),
    'Passes completed after half-time against Liverpool in 2017. Manchester City 91 per cent, De Bruyne 79 per cent.')
def marks(x,y,n): return ''.join(k(f'M{x+(i%5)*13+(i//5)*82} {y}v26') for i in range(n) if i%5<4)+''.join(k(f'M{x-6+j*82} {y+22}l52 -18') for j in range(n//5))
season=fig(176, k('M10 16H370M10 84H370M10 152H370','pl')+t(16,42,'Chances made','start')+t(16,110,'Goals made','start')+t(364,60,'136','end','b')+t(364,128,'20','end','b')+f'<rect class="b2" x="130" y="42" width="170" height="20"/><rect class="dot" x="130" y="42" width="170" height="20"/><rect class="dot" x="130" y="110" width="25" height="20"/>'+t(164,126,'equal to the record','start','q')+t(16,170,'Premier League, 2019–20','start','q'),
    'De Bruyne’s 2019–20 Premier League season. He made 136 chances, and 20 goals for his teammates, which equalled the record.')
puddle=fig(176, k('M10 136H214Q222 148 262 148T312 136H370','wall')+k('M218 138Q262 132 308 138','k t')+ghost(196,112)+front(82,136,1.35,'me')+line(186,112,104,112,'run',8,0)+line(98,92,342,120,'run',8,0,bend=-74)+t(262,168,'Puddle')+t(146,104,'')+t(82,168,'A few steps back')+t(200,30,'Then over'),
    'A person takes a few steps back from a puddle, so that they can run and jump over it.')
# ---------- 2.4 Press, delay, cover
def hen(x,y,s=1,f=1): return f'<g transform="translate({x} {y}) scale({s*f} {s})"><path class="k w" d="M-20 -22Q-26 -34 -18 -38Q-10 -24 4 -26Q8 -40 16 -42Q24 -42 24 -34L30 -32L24 -29Q26 -8 4 -6Q-16 -6 -20 -22Z"/><path class="k" d="M-2 -6V0H4M8 -7V0H14M12 -43q2 -6 5 -1q4 -4 4 2"/><circle class="inkf" cx="19" cy="-36" r="1.6"/></g>'
chicken=fig(186, k('M10 146H176M204 146H370','wall')+rot(76,140,82,front(0,16,1.25,'pp','<path d="M7 -30L16 -50L20 -47L11 -25Z"/>'))+hen(152,112,.9)+k('M118 108q-10 4 -14 14M126 122q-10 2 -14 10','k t')
    +front(238,146,1.35,'me','<path d="M8 -28L20 -22L18 -17L7 -21ZM-8 -28L-20 -22L-18 -17L-7 -21Z"/>')+hen(318,146,1,-1)+t(93,172,'Dive in')+t(287,172,'Stand in the way'),
    'Two people try to catch a chicken. One has dived and is flat on the ground while the chicken gets away. The other stands in its way with arms out, and the chicken stops.')
jockey=fig(186, k('M10 10H370V176H10Z','pl')+them(300,84)+ball(286,92)+rot(170,88,0,'')+us(180,88,2)+line(180,88,74,100,'run',18,0)+line(300,84,232,86,'chase',14,0)+k('M196 122H284M196 116v12M284 116v12','k t')+t(240,144,'About two metres')+t(112,76,'Going back')+t(300,60,'Coming at you'),
    'The 2 faces an opponent with the ball, about two metres away, and moves backwards as the opponent comes forward.')
climb=fig(212, k('M214 10L222 60L208 110L220 160L212 196H370V10Z','k f')+''.join(k(f'M{x} {y}l10 5l-9 5Z','k w') for x,y in((230,46),(246,92),(228,134),(262,152)))+k('M250 24v10','k')+k('M250 28Q180 40 166 96Q150 150 122 164','k')+k('M250 30Q232 50 206 70','k')
    +rot(200,112,8,front(0,0,1.25,'me','<path d="M6 -28L16 -46L20 -44L11 -24Z"/>'))+front(108,196,1.35,'pp','<path d="M8 -28L20 -26L19 -21L7 -21Z"/>')+k('M10 196H214','wall')+t(140,72,'Brave','middle','b')+t(50,150,'The reason','middle','b'),
    'A climber on a wall. A friend on the ground holds the other end of the rope.')
vvd=fig(212, k('M10 10H370V202H10ZM10 58H84V154H10M10 84H40V128H10','pl')+k('M10 94h-6v24h6','goal')+us(152,104,4)+line(152,104,92,104,'run',15,0)+them(236,66)+ball(222,74)+them(230,160)+line(236,66,176,72,'chase',18,0)+line(230,160,164,158,'chase',14,0)+line(236,66,230,160,'bad dash',18,16)+cross(233,114)
    +t(152,134,'Van Dijk')+t(262,60,'Sissoko','start')+t(254,164,'Son','start'),
    'Two Tottenham players run at goal, Sissoko with the ball and Son beside him. Van Dijk stays between them and moves backwards, so the pass is never easy.','Simplified, with positions placed by eye. Tottenham attack to the left.')
lunge=fig(166, k('M10 128H370','wall')+rot(120,120,-80,front(0,12,1.3,'me'))+front(286,128,1.4,'pp')+'<circle class="ball" cx="318" cy="121" r="7"/>'+k('M200 92q20 -10 34 0M206 104q14 -7 24 0','k t')+t(100,154,'Was a defender')+t(292,154,'Is past you'),
    'A defender is lying on the ground after a tackle that missed. The attacker runs on with the ball.')
heavy=fig(166, k('M10 10H370V156H10Z','pl')+them(104,76)+ball(214,86)+k('M118 80H204','gaze')+us(302,82,2)+line(302,82,226,86,'run',15,0)+t(170,58,'More than a metre')+t(302,120,'Now!','middle','b')+t(104,112,'A heavy touch'),
    'An opponent has let the ball run more than a metre away. The 2 steps forward to take it.')
backup=fig(186, k('M10 10H370V176H10ZM10 40H104V146H10M10 66H48V120H10','pl')+k('M10 78h-6v30h6','goal')+''.join(f'<circle class="ghost" cx="{x}" cy="{y}" r="12"/>' for x,y in((252,92),(190,92),(130,92)))+us(70,92,2)+line(252,92,84,92,'run',14,0,bend=-46)+them(118,118)+ball(106,122)+t(196,52,'Back, back, back')+t(204,152,'And now they can shoot','middle'),
    'The 2 has moved backwards all the way into their own penalty area, and the opponent is now close enough to shoot.')
# ---------- 2.5 Compact and balanced
def gull(x,y,s=1,f=1): return f'<path class="k" transform="translate({x} {y}) scale({s*f} {s})" d="M-22 -4Q-12 -16 0 0Q12 -16 22 -4M0 0l-3 5h6Z"/>'
chips=fig(196, k('M10 160H370','wall')+k('M10 118Q24 112 38 118T66 118T94 118M286 118Q300 112 314 118T342 118T370 118','k t')+front(190,160,1.9,'me','<path d="M8 -29L20 -20L15 -14L5 -21ZM-8 -29L-20 -20L-15 -14L-5 -21Z"/>')+k('M176 122h28l-4 24h-20Z','k w')+k('M180 122v-9M186 122v-12M192 122v-10M198 122v-12')
    +gull(96,52)+gull(282,46,1,-1)+gull(148,32,.8)+gull(236,72,.8)+gull(60,88,.7)+t(76,184,'Not worth guarding')+t(304,184,'Nor is this')+t(190,184,'Worth it','middle','b'),
    'A person on a beach holds their arms round a box of chips, with seagulls overhead. The rest of the beach is left alone.')
def mesh(x,y,w,h,n,m): return k(''.join(f'M{x+w*i/n:.1f} {y}V{y+h}' for i in range(n+1))+''.join(f'M{x} {y+h*j/m:.1f}H{x+w}' for j in range(m+1)))
def fish(x,y,c='k w',f=1): return f'<path class="{c}" transform="translate({x} {y}) scale({f} 1)" d="M-14 0Q-4 -11 12 0Q-4 11 -14 0ZM-13 0L-22 -7V7Z"/>'
nets=fig(176, mesh(34,34,108,92,6,5)+mesh(210,12,156,136,3,2)+fish(18,80)+fish(236,46)+fish(292,114)+line(292,114,352,114,'run',18,0)+t(88,168,'Pulled in')+t(288,168,'Pulled out'),
    'The same fishing net twice. Pulled in, the holes are small and the fish can’t get through. Pulled out, the holes are big and fish swim through.')
boat=fig(186, rot(190,112,-5,k('M-130 0H130L98 40H-98Z','k w')+''.join(front(x,0,1.15,c) for x,c in((-104,'me'),(20,'pp'),(46,'pp'),(72,'pp'),(98,'pp'))))+k('M10 150Q30 142 50 150T90 150T130 150T170 150T210 150T250 150T290 150T330 150T370 150','k t')+k('M330 122q14 -26 34 -14q-8 4 -8 18','k')+t(86,42,'One stays')+t(262,24,'Dolphin!')+t(190,180,''),
    'A small boat. Four people have gone to one side to look at a dolphin. One has stayed on the other side.')
SL=[(20,14),(18,24),(18,35),(20,50),(32,12),(30,22),(30,33),(32,45),(42,17),(42,28)]
slide=fig(212, mini(10,8,280,SL,ring=3,r=5.5,opp=[(56,9)])+f'<circle class="ball" cx="153" cy="38" r="4"/>'+line(143,142,82,142,'gaze',0,0).replace(' marker-end="url(#h)"','')+t(150,147,'Watching the far side','start')+t(172,30,'The ball is here','start'),
    'A team has moved towards the ball on one side of the pitch. One defender stays a little further across to watch the other side.')
morocco=fig(166, ''.join(t(14,y-9,n,'start')+f'<rect class="b2" x="14" y="{y}" width="{v*10}" height="40"/>'+''.join(f'<circle class="{c}" cx="{14+7+(v*10-14)*q}" cy="{y+r}" r="4.5"/>' for q in(0,.5,1) for r in(10,30))+t(14+v*10+8,y+25,f'{v} m','start','b') for n,v,y,c in(('Average team at the World Cup',27.2,24,'dotk'),('Morocco',23.5,104,'dot'))),
    'How long each team was from front to back when they waited in the middle of the pitch. The average team was 27.2 metres. Morocco were 23.5 metres.','From the back row to the front row, while waiting in the middle of the pitch.')
faraway=fig(196, k('M10 10H370V186H10ZM10 58H62V138H10','pl')+them(214,34)+ball(202,42)+''.join(us(x,y,'',f'f{x}{y}') for x,y in((96,46),(92,80),(100,116),(150,48),(150,84)))+them(176,162)+k('M202 52L180 146','gaze')+t(236,38,'The ball','start')+t(198,166,'Two seconds away','start')+t(110,143,'Useful here'),
    'The ball is on one side of the pitch and the defenders are close together near it. An attacker on the far side is alone, but a pass to them would take about two seconds.')
# ---------- 2.6 Offside as a weapon
queue=fig(176, k('M14 20h54v112h-54Z','k w')+k('M22 52h38M14 40h54','k')+t(41,34,'Ices')+''.join(front(x,132,1.35,c) for x,c in((92,'pp'),(126,'pp'),(160,'pp'),(194,'pp'),(228,'pp')))+front(322,132,1.35,'me')+k('M10 132H370','wall')+k('M252 40V140','run dash')+line(314,92,264,92,'run',0,0)+t(252,32,'The end is here')+t(228,160,'Last person')+t(322,160,'You'),
    'A queue at an ice-cream van. A dashed line marks the end of the queue, right behind the last person.')
volunteer=fig(196, k('M10 150H370','wall')+''.join(front(x,134,1.3,'pp') for x in(50,96,190,236))+front(143,150,1.45,'me')+''.join(k(f'M{x} 156v8','k t') for x in(50,96,190,236))+k('M30 158H256','gaze')+front(330,150,1.5,'pp','<path d="M-8 -28L-24 -34L-25 -29L-7 -21Z"/>')+t(330,60,'“Thank you!”')+t(143,184,'You haven’t moved')+t(143,60,'Everyone else stepped back'),
    'Somebody asks for a volunteer. Four people in the row have stepped back. You haven’t moved, so you are the one in front.')
flags=fig(150, ''.join(k(f'M{x} {y}v40','k')+f'<path class="{"dot" if i<8 else "k f"}" d="M{x} {y}h22v15h-22Z"/>' for i in range(12) for x,y in[(24+(i%6)*58,14+(i//6)*58)])+t(14,144,'Green: the eight times it was Mbappé','start','q'),
    'Twelve flags, one for each time Real Madrid were caught offside. Eight are green, for Kylian Mbappé.')
inter=fig(150, k('M10 10H370V140H10ZM370 44H322V106H370','pl')+k('M200 10V140','ghost')+''.join(them(200,y) for y in(28,62,94,126))+us(70,112,'')+ball(83,106)+us(166,44,'','ru')+line(166,44,276,36,'run',14,0)+line(70,112,286,44,'pass',18,0,bend=8)+t(18,92,'Passes at once','start')+t(148,28,'Still onside','end'),
    'A diagonal pass goes behind a high row of four defenders. The runner starts on the right side of the line.')
gun=fig(196, k('M10 22H370M10 70H370M10 114H370M10 162H370','pl')+k('M92 22V70M92 114V162','k')+top(78,46,0,'me')+top(78,138,0,'me').replace('class="me"','class="none"')+ghost(78,138)+top(274,138,0,'me')+line(92,138,274,138,'run',2,16)+k('M22 40h20v7h-11v9h-9Z','inkf')+t(140,50,'Bang! Behind the line','start')+t(180,184,'Now: ten metres past it. Still fair.'),
    'A runner is behind the start line when the gun goes. A second later they are ten metres past it, and that is fair.')
# ---------- 2.7 More, better placed, or better
def carb(x,y): return k(f'M{x-30} {y-10}V{y-22}H{x-18}L{x-8} {y-36}H{x+14}L{x+22} {y-22}H{x+32}V{y-10}Z','k w')+f'<circle class="k f" cx="{x-16}" cy="{y-8}" r="8"/><circle class="k f" cx="{x+18}" cy="{y-8}" r="8"/>'+k(f'M{x-6} {y-34}V{y-22}M{x-18} {y-22}H{x+22}','k t')
P1='<path d="M8 -28L18 -26L17 -21L7 -21Z"/>'
stuck=fig(118, k('M10 88H124M256 88H370','wall')+k('M134 60L246 88','wall')+k('M134 60V88H246','k t')+carb(92,88)+''.join(front(x,88,.82,'me',P1) for x in(22,36,50))+rot(200,76.5,14,carb(0,0))+rot(163,67.2,14,front(0,0,.82,'me',P1))
    +front(284,88,1.3,'me','<path d="M9 -30L20 -28L20 -20L7 -19ZM-9 -30L-17 -20L-12 -16L-5 -22Z"/>')+carb(336,88)+k('M10 100','k')+t(66,108,'Three friends')+t(190,108,'A slope')+t(312,108,'Your aunt'),
    'Three ways to move a car that won’t start. Three friends push it. One person pushes it down a slope. One very strong aunt pushes it alone.')
fights=fig(98, ''.join(k(f'M{x} 8H{x+112}V80H{x}Z','pl') for x in(10,134,258))+us(32,58,'','a')+ball(41,64)+us(66,22,'','b')+us(100,56,'','c')+them(56,46)+them(84,38)+us(156,46,'','d')+ball(165,52)+them(188,28)+them(188,62)+us(224,46,'','e')+k('M172 47H212','pass')+us(292,46,'','f')+ball(301,52)+them(332,46)+k('M298 34Q322 14 346 32','run'),
    'The same three advantages on a pitch. Three attackers against two defenders. Two against two, with one attacker behind the defenders. One against one, with a clear run past.')
between=fig(196, k('M10 10H370V186H10Z','pl')+cone(188,60,60,96,86,20,13)+cone(188,134,60,100,86,20,13)+us(62,98,6)+ball(76,108)+them(188,60)+them(188,134)+us(286,97,10)+line(62,98,286,97,'pass',24,17)+t(286,72,'Behind their backs')+t(188,166,'Looking the wrong way'),
    'Two attackers and two defenders. The 10 stands behind the defenders, who are both looking at the ball.')
alone=fig(196, k('M10 10H370V186H10ZM370 58H318V138H370','pl')+us(214,150,11)+ball(228,158)+them(264,140)+line(214,150,346,96,'run',18,0,bend=58)+''.join(us(x,y,'',f'w{x}') for x,y in((70,34),(120,56),(170,30)))+''.join(them(x,y) for x,y in((94,50),(146,38),(196,54)))+t(120,92,'Everyone else, out of the way')+t(130,155,'Your best dribbler'),
    'Three teammates have moved far away and taken defenders with them. The 11 has the ball and only one defender to beat.')
crowdside=fig(196, k('M10 10H370V186H10ZM370 58H318V138H370','pl')+''.join(us(x,y,'',f'c{x}') for x,y in((96,30),(150,52),(190,26),(212,66)))+''.join(them(x,y) for x,y in((122,56),(170,36),(184,78),(238,40)))+ball(162,60)+line(150,52,250,154,'pass',18,17,bend=22)+us(250,154,7)+them(302,144)+t(70,64,'Crowded')+t(232,158,'Not crowded','end'),
    'Four attackers and four defenders on one side of the pitch. The ball goes to the 7 on the other side, who faces one defender.')
falsenine=fig(212, wide_pitch(202)+them(306,74)+them(306,138)+ghost(306,106)+line(306,106,214,106,'run',14,16)+us(214,106,'','me')+us(130,62,'','xa')+us(130,150,'','in')+us(84,106,'','bu')+them(168,84)+them(168,130)+t(214,82,'Messi','middle','b')+t(300,170,'“Who do we mark?”')+t(130,188,'Four against two'),
    'Messi leaves the space between Madrid’s two centre-backs and drops into midfield. Barcelona now have four players there against two.','Simplified, with positions placed by eye. Barcelona attack to the right.')
def drum(x,y): return k(f'M{x-15} {y-20}h30v20h-30Z','k w')+k(f'M{x-15} {y-20}l10 20l10 -20l10 20M{x-20} {y-34}l14 12M{x+20} {y-34}l-14 12','k t')
band=fig(166, k('M10 134H370','wall')+''.join(front(x,126,1.35,'pp')+drum(x,134) for x in(56,120,184))+k('M288 134V72M276 134H300','k')+k('M283 62a5 5 0 0 1 10 0v9h-10Z','k w')+'<circle class="ghost" cx="322" cy="92" r="16"/>'+t(120,160,'Three drummers')+t(306,160,'No singer')+t(322,97,'?','middle','b'),
    'Three drummers on a stage, and a microphone with nobody behind it.')
# ---------- 2.8 Two against one
def spray(x,y,X,Y): return ''.join(k(f'M{x} {y}Q{(x+X)/2} {(y+Y)/2-14+d} {X} {Y+d}','gaze') for d in(-8,0,8))
hose=fig(196, k('M10 160H370','wall')+front(190,160,1.6,'pp','<path d="M-8 -29L-22 -27L-22 -22L-7 -22Z"/>')+k('M154 118h10v6h-10Z','k f')+k('M212 158Q240 130 206 122','k')+spray(152,120,84,112)+front(66,160,1.5,'me')+front(326,160,1.5,'me')+line(248,86,350,86,'run',0,0)+t(66,184,'Runs at the hose')+t(190,184,'One hose')+t(316,184,'Walks past, dry')+k('M352 160v-60h16','k t'),
    'A water fight. One person with a hose sprays the player who runs at them. The second player walks past behind them, dry.')
garagewall=fig(196, k('M300 14H352V182H300Z','k w')+k('M300 38h52M300 62h52M300 86h52M300 110h52M300 134h52M300 158h52M326 14v24M314 38v24M338 62v24M322 86v24M340 110v24M318 134v24M334 158v24','k t')+them(196,96)+us(84,140,'','you')+ball(98,146)+line(84,140,298,96,'pass',22,0,bend=18)+line(298,96,232,40,'pass',4,14,bend=0)+line(84,140,222,34,'run',15,14,bend=-34)+ghost(222,34)+t(84,172,'You')+t(216,80,'Your friend')+t(276,190,'').replace('276','270'),
    'You kick a ball against a garage wall and run past your friend on the other side. The ball bounces back to you.')
pavement=fig(196, ''.join(k(f'M{x} 18V166M{x+136} 18V166','wall') for x in(26,218))+k('M26 18V166M218 18V166','win').replace('class="win"','class="wall"')+top(66,86,-90)+top(318,86,-90)+line(66,152,130,24,'run',0,0,bend=48)+line(318,152,254,24,'run',0,0,bend=-48)+k('M16 18V166M208 18V166','k t')+t(94,188,'Go round the right')+t(286,188,'Go round the left'),
    'A pavement from above, twice. A slow walker on the left is overtaken on the right. A slow walker on the right is overtaken on the left.')
alba=fig(212, wide_pitch(202)+line(120,40,176,92,id='l1',b=16)+path('p1','M120 40Q220 14 318 84')+line(120,40,318,84,'run',14,14,bend=-44)+line(176,92,304,84,b=6,a=16,id='l2',bend=10)+line(318,84,366,110,a=14,b=0,id='l3')+ghost(120,40)
    +''.join(them(x,y) for x,y in((206,50),(236,64),(244,120),(228,156),(208,120)))+f'<circle class="usd" data-id="al" transform="translate(120 40)" r="8"/><circle class="usd" data-id="xa" transform="translate(176 92)" r="8"/>'+ball(130,47)+k('M370 96h7v24h-7','goal')
    +t(84,34,'Alba')+t(160,114,'Xavi'),
    'Jordi Alba passes to Xavi in Spain’s half and runs. Xavi passes the ball through the Italian defence, and Alba meets it in front of goal.','Simplified, with positions placed by eye. Spain attack to the right.',play=[[['b','l1']],[['al','p1'],['b','l2']],[['b','l3']],'2–0.'],btn='Play the goal')
passwatch=fig(196, k('M10 10H370V186H10Z','pl')+us(84,130,8)+us(252,50,9)+ball(238,58)+line(84,130,252,50,'pass',18,24)+them(166,130)+cone(166,130,246,56,92,16,13)+line(84,130,300,150,'run',18,0,bend=36)+t(196,40,'Everybody looks here','end')+t(300,136,'Go, now','middle'),
    'The 8 has passed to the 9. The defender is looking at the ball, so nobody is watching the 8, who can run past.')
# ---------- 2.10 What each formation gives and costs
def pizza(x,y,pts): return f'<circle class="k w" cx="{x}" cy="{y}" r="64"/><circle class="k f" cx="{x}" cy="{y}" r="55"/>'+k(f'M{x-55} {y}h110M{x} {y-55}v110','k t')+''.join(f'<circle class="dot" cx="{x+a}" cy="{y+b}" r="5.5"/>' for a,b in pts)
pizzas=fig(186, pizza(94,76,[(-34,-18),(-16,-34),(-14,-12),(20,-32),(36,-16),(18,20),(36,16),(-32,18),(-14,32),(16,38)])+pizza(284,76,[(-38,-22),(-24,-38),(-12,-20),(-28,-12),(-10,-42),(-42,-8),(-12,-8),(26,-22),(28,24),(-26,26)])+t(94,166,'Ten olives, shared out')+t(284,166,'Ten olives, one good slice')+t(284,182,''),
    'Two pizzas with ten olives each. On one the olives are spread evenly. On the other most of them are on one slice, and the other slices have one each.')
thin=fig(186, k('M10 10H370V146H10Z','pl')+'<rect class="b2" x="136" y="40" width="96" height="76"/>'+''.join(f'<circle class="dot" cx="{x}" cy="{y}" r="7"/>' for x,y in((66,44),(58,78),(66,112),(168,24),(156,58),(148,78),(156,98),(168,132),(252,64),(252,92)))+''.join(k(f'M{x} {y}m-26 0a26 13 0 1 0 52 0a26 13 0 1 0 -52 0','ghost') for x,y in((284,28),(284,128),))+t(190,82,'Strong')+t(324,32,'Thin','start').replace('x="324"','x="316"')+t(316,132,'Thin','start')+t(190,170,'3-5-2'),
    'A 3-5-2. It has plenty of players in the middle, and only one on each wing.')
def bub(x,y,s): return f'<circle class="k w" cx="{x}" cy="{y}" r="33"/>'+t(x,y+5,s,'middle','b')
rps=fig(212, bub(190,46,'Rock')+bub(284,150,'Scissors')+bub(96,150,'Paper')+line(190,46,284,150,'run',38,38,bend=-14)+line(284,150,96,150,'run',38,38,bend=-14)+line(96,150,190,46,'run',38,38,bend=-14)+t(262,86,'beats','start')+t(190,186,'beats')+t(118,86,'beats','end'),
    'Rock beats scissors, scissors beats paper, and paper beats rock.')
makelele=fig(212, k('M10 10H370V202H10ZM190 10V202','pl')+k('M118 106L254 46V166Z','ray')+us(118,106,'','mk')+ball(131,114)+us(254,46,'','m8')+us(254,166,'','m10')+them(206,88)+them(206,124)+t(112,136,'Makélélé')+t(320,110,'3 v 2','middle','b'),
    'Makélélé behind two other midfielders makes a triangle. Two opponents side by side stand inside it.')
def jeans(x,y,w,f=0): return k(f'M{x-18} {y}H{x+18}L{x+18+w} {y+104}H{x+18+w-26-f}L{x} {y+34}L{x-18-w+26+f} {y+104}H{x-18-w}Z','k w')+k(f'M{x-18} {y+8}H{x+18}M{x} {y+8}V{y+26}','k t')
fashion=fig(166, jeans(70,16,12,8)+jeans(190,16,0,-10)+jeans(310,16,12,8)+line(106,60,152,60,'run',0,0)+line(226,60,272,60,'run',0,0)+t(70,146,'In')+t(190,146,'Out')+t(310,146,'In again'),
    'A pair of flared trousers, then a narrow pair, then the flared pair again: in fashion, out of fashion, and in fashion again.')

# ---------- beside each title and on the lesson cards (230 by 120)
TITLE2={
'big':us(120,14,11)+us(120,106,7)+line(120,46,120,26,'run',0,0)+line(120,74,120,94,'run',0,0)+them(186,28)+them(186,92)+k('M186 44V76','ghost')+us(50,60,6)+ball(64,68)+line(50,60,206,60,'pass',22,0),
'help':us(34,60,6)+ball(48,68)+them(104,60)+us(168,18,10)+us(168,102,8)+line(34,60,168,18,'pass',18,17)+line(34,60,168,102,'pass',20,17)+k('M168 32V88','ghost'),
'fwd':us(30,60,6)+ball(44,68)+''.join(them(108,y) for y in(14,42,78,106))+line(30,60,184,60,'pass',22,17)+us(184,60,10),
'press':them(196,34)+ball(182,42)+us(138,48,2)+us(68,88,5)+line(196,34,156,44,'chase',14,0)+k('M84 78L122 56','ghost'),
'compact':k('M58 6H166V114H58Z','ghost')+''.join(f'<circle class="dot" cx="{x}" cy="{y}" r="7"/>' for x,y in((74,22),(70,46),(70,72),(74,98),(112,22),(108,46),(108,72),(112,98),(150,46),(150,72)))+them(206,34)+ball(194,42),
'off':k('M136 4V116','run dash')+''.join(them(136,y) for y in(16,44,76,104))+us(186,60,9)+us(40,60,8)+ball(54,68)+k('M208 22v34M208 22h20v14h-20','k w'),
'three':us(20,40,'','a')+us(20,80,'','b')+us(46,60,'','c')+k('M66 6V114M154 6V114','pl')+them(98,36)+them(98,84)+us(128,60,'','d')+us(178,60,'','e')+them(212,60)+k('M182 44Q202 22 224 36','run'),
'two1':us(50,86,11)+ball(64,94)+them(122,74)+us(60,28,3)+line(60,28,204,34,'run',15,0,bend=-16)+line(50,86,176,40,'pass',20,0,bend=24),
'count':k('M40 60L130 14V106Z','ray')+us(40,60,6)+us(130,14,8)+us(130,106,10)+them(98,46)+them(98,74)+t(192,66,'3 v 2','middle','b'),
}
