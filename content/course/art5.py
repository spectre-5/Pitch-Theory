"""Drawings for Level 5. Same signs as art.py: green is your team, open circles are the other team, dashed is the ball, solid is a run."""
from third import fig, line, us, them, ball, t, cone, cross, ghost
from art import front, top, k, mini
from art2 import rot, wide_pitch, fish
from art3 import pitch, own, dots, op, UP, OUT, BOTH
from art4 import circ, TL, chair, lock
from art4 import say as say4
def say(x,y,w,s,px): return k(f'M{x} {y}h{w}v24H{px+6}l-6 9l-4 -9H{x}Z','k f')+t(x+w/2,y+16,s)
sheet_=lambda x,y,w,h,n: k(f'M{x} {y}h{w}v{h}h-{w}Z','k f')+k(''.join(f'M{x+7} {y+12+i*8}h{w-14-(i*7)%13}' for i in range(n)),'k t')

# ---------- 5.1 Build around your players
egg=lambda x,y: f'<ellipse class="k w" cx="{x}" cy="{y}" rx="6" ry="8"/>'
fridge=fig(196, k('M10 160H370','wall')+k('M40 20H140V160H40ZM140 20L196 34V172L140 160','k f')+k('M46 62H134M46 104H134','k t')+egg(62,54)+egg(78,54)+egg(94,54)+k('M56 100q22 -18 52 -4q-22 14 -52 4Z','k w')+k('M58 154V130h16v24ZM62 130v-8h8v8','k w')+k('M92 154v-14h34v14Z','k w')+k('M186 92v18','k')
    +front(246,160,1.5,'me')+k('M286 60h72v84h-72Z','k f')+t(322,78,'Tonight','middle','b')+t(322,100,'Take one')+t(322,116,'lobster')+cross(322,132)+t(90,182,'What there is')+t(312,182,'What the book says'),
    'An open fridge with three eggs, half a cucumber, milk and cheese in it. Someone stands beside it with a recipe that begins with a lobster.')
rug=fig(186, k('M10 14H370V160H10Z','wall nf')+k('M10 112H370','k t')+k('M40 112V74h100v38M30 112V88h14v24M136 112V88h14v24','k w')+k('M200 124L330 124L352 152H178Z','k w')+k('M212 130H324L338 146H192Z','k t')+f'<ellipse class="k" cx="262" cy="138" rx="26" ry="9" stroke-dasharray="4 4"/>'+line(296,82,270,120,'gaze',0,4)+t(296,74,'The stain is here')+t(90,64,'What a lovely room')+t(190,180,'Nobody ever asks about the rug'),
    'A living room with a large rug. A dashed outline shows a stain hidden underneath it.')
coat=lambda x,y,w,l: k(f'M{x-w} {y}Q{x} {y-14} {x+w} {y}L{x+w+4} {y+l}H{x-w-4}Z','k w')+k(f'M{x} {y-4}V{y+l}','k t')
def person(x,y,h,c='kid'): return circ(x,y-h,10,c)
suit=fig(186, k('M10 160H370','wall')+front(104,160,2.1,'me')+front(276,160,1.7,'me')+k('M244 108Q276 96 308 108L326 158H298L276 134L254 158H226Z','k w')+k('M276 104V134M244 108L230 150M308 108L322 150','k t')+t(104,40,'His suit')+t(276,64,'The same suit')+t(104,180,'Made for him')+t(276,180,'Bought for you'),
    'Two people. One wears a suit that was made for him. The other wears the same suit, and it is far too big.')
# ---------- 5.2 Scout the opponent
curtain=fig(196, k('M10 160H370','wall')+k('M30 22H160','k')+k('M44 22Q38 90 46 150H146Q152 90 146 22','k f')+k('M66 24Q60 90 68 148M94 24V148M124 24Q130 90 122 148','k t')+k('M82 160v-8q0 -4 -10 -4q-6 0 -6 6v6ZM108 160v-8q0 -4 10 -4q6 0 6 6v6Z','inkf')+front(280,160,1.7,'me')+say(214,30,132,'“Where can he be?”',280)+t(95,182,'Two feet')+t(280,182,'Very good at looking'),
    'A curtain with two feet showing underneath it. Someone stands in the room and pretends to look for the person behind it.')
shopping=fig(186, sheet_(40,12,72,144,16)+sheet_(150,60,64,40,3)+t(76,176,'Ninety things')+t(182,124,'Three things')+k('M256 150V96h34v54ZM260 96l6 -16h14l6 16M262 80v-8h22v8','k w')+t(273,130,'Milk')+t(282,60,'Got it!')+t(270,176,'Did you get the milk?'),
    'A very long shopping list and a list of three things. Only the short one brings home the milk.')
binder=fig(186, k('M10 156H370','wall')+k('M40 156V60h70v96ZM52 60V46h70v96l-12 14M52 46L40 60M122 46L110 60','k w')+t(75,100,'Them','middle','b')+t(75,118,'Volume 4','middle','q')+''.join(front(x,156,1.25,'me') for x in(190,236,282,328))+t(198,84,'z')+t(244,78,'z')+t(290,84,'z')+t(336,78,'z')+t(202,74,'z')+t(248,68,'z')+t(294,74,'z')+t(340,68,'z')+t(75,178,'412 pages')+t(258,178,'Your team, on page 6'),
    'An enormous binder about the opponents, and four players who have fallen asleep standing up.')
# ---------- 5.3 The plan, and plan B
cl=lambda x,y,s=1: f'<g transform="translate({x} {y}) scale({s})">'+k('M-24 6Q-34 6 -34 -3Q-34 -13 -22 -12Q-18 -26 -3 -24Q10 -26 14 -14Q30 -14 30 -3Q30 6 20 6Z','k f')+'</g>'
def picnic(x): return k(f'M{x-54} 134L{x-40} 116H{x+40}L{x+54} 134Z','k w')+k(f'M{x-20} 120v-10h20v10ZM{x+14} 126v-8h14v8Z','k f')+k(f'M{x-20} 110q10 -14 20 0','k')
picture=fig(186, k('M10 146H180','wall')+picnic(95)+circ(150,34,11,'k w')+k('M150 16v-6M150 52v6M132 34h-6M168 34h6','k')+k('M208 10H370V146H208Z','wall nf')+picnic(288)+k('M226 26h40v34h-40ZM246 26v34','k')+k('M232 34l-3 8M242 36l-3 8M256 32l-3 8M260 46l-3 8','k t')+k('M326 146V82h30v64ZM326 104h30','k w')+t(95,172,'Plan A')+t(288,172,'Plan B, on the kitchen floor'),
    'A picnic in the sun, and the same picnic on the kitchen floor while it rains outside.')
train=fig(196, k('M10 158H370','wall')+k('M196 40H370V146H196ZM196 122H370','k f')+k('M214 58h46v42h-46ZM306 58h46v42h-46Z','k w')+circ(237,84,10,'kid')+k('M222 100q2 -8 15 -8t15 8','k')+k('M214 152a8 8 0 0 0 16 0M338 152a8 8 0 0 0 16 0','k')+front(92,158,1.6,'pp',UP)+k('M20 14h154v58H112l-10 10l-4 -10H20Z','k f')+t(97,32,'“Eat something!”')+t(97,48,'“Keep your ticket!”')+t(97,64,'“Ring me!”')+t(92,182,'Three. The train is leaving')+t(283,182,'Ready'),
    'Someone on a station platform calls three short pieces of advice to a traveller on a departing train.')
wheel=lambda x,y,flat=0: (k(f'M{x-34} {y+22}Q{x-40} {y-40} {x} {y-40}Q{x+40} {y-40} {x+34} {y+22}Q{x+44} {y+30} {x+30} {y+30}H{x-30}Q{x-44} {y+30} {x-34} {y+22}Z','k f') if flat else circ(x,y-6,36,'k f'))+circ(x,y-6,17,'k w')+circ(x,y-6,4,'inkf')
spare=fig(186, k('M10 156H370','wall')+wheel(95,126,1)+wheel(286,126)+t(95,40,'“We’ve got a spare!”')+t(286,40,'Checked on Wednesday')+t(95,176,'Plan B, never practised')+t(286,176,'Plan B, practised'),
    'Two spare wheels. One is completely flat. The other is ready to use.')
# ---------- 5.4 Change the match
def tb(x,r=0): return rot(x,150,r,k('M-62 -70H62V-60H-62ZM-50 -60V0M50 -60V0','k w')+k('M-30 -70v-16h14v16ZM-16 -82h7v8h-7','k f'))
wobble=fig(186, k('M10 150H370','wall')+tb(95,-4)+tb(285)+k('M326 150v-5h18v5Z','inkf')+t(95,34,'New table: 400 euros')+t(285,34,'Beer mat: nothing')+line(366,118,340,142,'gaze',0,2)+t(372,110,'Here','end')+t(95,176,'It wobbles')+t(285,176,'It doesn’t'),
    'A table that wobbles, and the same table with a beer mat folded under one leg.')
def rain(x,c): return k(f'M{x} 26h34v10M{x+18} 36h32l5 10h-42Z','k w')+k(''.join(f'M{x+16+i*9} 52l{(i-2)*2} 54' for i in range(5)),'gaze')
shower=fig(186, k('M10 156H370','wall')+rain(56,0)+front(92,156,1.4,'me')+circ(158,96,11,'k w')+k('M158 96v-11','k')+t(158,76,'Hot!')+t(158,124,'Cold!')+k('M144 92a15 15 0 0 1 28 0M172 100a15 15 0 0 1 -28 0','k t')+rain(246,0)+front(282,156,1.4,'me')+circ(348,96,11,'k w')+k('M348 96l7 -8','k')+t(348,124,'Wait')+t(95,176,'Turn, turn, turn')+t(285,176,'A little, and wait'),
    'Two people in the shower. One keeps turning the tap from hot to cold. The other has turned it a little and is waiting.')
def knob(x,y,a): return circ(x,y,13,'k w')+rot(x,y,a,k('M0 0V-12'))
panel=fig(176, k('M30 26H228V134H30Z','k f')+''.join(knob(58+i*36,56+j*46,(i*77+j*131)%360) for i in range(5) for j in range(2))+front(284,156,1.6,'me',UP)+k('M10 156H370','wall')+k('M50 134v22M208 134v22','k')+say(236,24,108,'“Let’s try this!”',284),
    'A machine with ten knobs, all turned to different positions, and someone who is about to turn another one.')
# ---------- 5.5 Review it honestly
ticket=fig(186, k('M10 156H370','wall')+front(92,156,1.6,'me',UP)+rot(128,80,-10,k('M-22 -12H22V12H-22Z','k f')+t(0,5,'7–19','middle'))+k('M200 20H370V146H200Z','k f')+t(285,40,'What it cost','middle','b')+k('M212 50H358','k t')+t(285,72,'The rent')+t(285,90,'The food')+t(285,108,'Your sister’s birthday')+t(285,132,'And it won!','middle','b')+t(92,176,'“I knew it!”'),
    'Someone waves a winning lottery ticket. A list shows that it was bought with the money for the rent, the food and a birthday present.')
butler=fig(186, k('M36 14H200V112H36Z','k w')+front(84,106,1.2,'pp')+front(150,106,1.4,'pp')+k('M164 62h20M174 62v-8','k')+t(118,134,'“The butler did it.”')+front(262,160,1.4,'me')+front(320,160,1.4,'pp')+k('M10 160H370','wall')+say(236,60,124,'“I always knew!”',262)+t(291,180,'Now he tells us'),
    'Two people watch a film in which the butler is the murderer. At the end, one says that they always knew.')
clock=fig(186, circ(95,84,56,'k f')+''.join(rot(95,84,i*30,k('M0 -54V-46','k')) for i in range(12))+k('M95 84L73 58M95 84L128 72','k')+circ(95,84,3.5,'inkf')+t(95,170,'It stopped in 1994')+front(280,150,1.7,'me')+k('M200 150H370','wall')+say(222,28,124,'“It’s right again!”',280)+t(280,170,'Twice a day'),
    'A clock that has stopped. Someone is pleased because, for one minute, it shows the right time.')
def ladder(x,h,pos): return ''.join(k(f'M{x} {26+i*8.2:.1f}h74v6h-74Z','dot' if i+1==pos else 'k w') for i in range(20))+t(x+37,16,h,'middle','b')
def brighton():
    a=58; b=246
    y=lambda p: 26+(p-1)*8.2+3
    return fig(214, ladder(a,'The real table',16)+ladder(b,'By chances (xG)',5)+t(a-8,y(16)+4,'16th','end','b')+t(b+82,y(5)+4,'5th','start','b')+t(a-8,y(1)+4,'1st','end','q')+t(a-8,y(20)+4,'20th','end','q')+line(a+74,y(16),b,y(5),'gaze',4,6)+t(189,150,'The same')+t(189,164,'38 matches')+t(189,206,'Brighton, 2020–21, in green'),
    'Two league tables beside each other. In the real one Brighton are sixteenth. In the one that is made from the quality of the chances they are fifth.','Source: Sporting Life’s expected goals table for the 2020–21 Premier League.')
brighton=brighton()
# ---------- title drawings, 230 x 120
TITLE5={
 'squad':''.join(us(x,y,n,f'sq{n}') for x,y,n in((60,24,9),(36,62,8),(64,98,5)))+line(74,30,140,44,'run',4,2)+line(50,62,140,60,'run',4,2)+line(78,94,140,78,'run',4,2)+k('M148 26h66v70h-66Z','k f')+t(181,66,'A plan','middle','b'),
 'scout':sheet_(60,12,70,94,0)+t(95,36,'Strong at')+k('M72 42h46','k t')+t(95,62,'Weak at')+k('M72 68h46','k t')+t(95,88,'Always')+k('M72 94h46','k t')+circ(166,58,20,'k w')+k('M180 72l18 20','k')+circ(166,58,8,'dot'),
 'plan':us(30,60,'A','pa')+line(30,60,92,26,'run',16,8)+line(30,60,92,94,'pass',16,8)+k('M96 12h108v28h-108ZM96 80h108v28h-108Z','k f')+t(150,30,'If they stay')+t(150,98,'If they follow'),
 'change':us(40,60,6)+us(110,30,8)+us(110,92,10)+ghost(76,60)+line(40,60,76,60,'run',14,12)+them(160,40)+them(160,82)+t(196,64,'60’','middle','b'),
 'review':k('M70 26H198V110H70ZM134 26V110M70 68H198','k')+t(102,18,'Won')+t(166,18,'Lost')+t(62,52,'Good','end')+t(62,94,'Bad','end')+circ(102,47,9,'dot')+circ(166,47,9,'dot')+circ(102,89,9,'k w')+circ(166,89,9,'k w')}
