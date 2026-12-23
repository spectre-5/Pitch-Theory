"""Level 4, nine lessons. Written twice, like level1.py: N[...] is the notes, S[...] the easy-read slides.
The number given to each idea (1, 2, 3...) is its slide, so the switch lands on the same idea."""
import art4 as A
from level1 import board, explore, tap, drag, drop, wide, table, band, h1
from notes import pair, col, ps, rule, trio, big, end, title
from slides import idea, end as last
N,S,INFO={}, {}, {}
drawn=lambda k,alt: f'<figure><svg viewBox="0 0 230 120" role="img" aria-label="{alt}">{A.TITLE4[k]}</svg></figure>'
two=lambda h,a,b: f'<div class="top" data-t="6"><h2>{h}</h2><div class="two"><div>{a}</div><div>{b}</div></div></div>'

# ---------------------------------------------------------------- 4.1
k='the-game-model'; INFO[k]=('The game model','One idea that answers all the questions',A.TITLE4['model'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Two minutes, or it’s free',drop('That is the promise on the sign. So there are only four dishes, you pay before you sit down, and the stools are a little uncomfortable on purpose.','One promise, and it has <b>decided everything else</b>.'),A.noodles),
       col(2,'Win it back at once',ps('Klopp’s Liverpool had a promise too. When we lose the ball, we hunt it <b>straight away</b>.','So the attackers have to stand close together before they lose it. Otherwise nobody is near enough to hunt.'),board('gmlose','Lose the ball')))
 +trio(('A game model','is the few ideas a team uses in every match.'),('A formation','is only where people stand to begin with.'),('A principle','is one of those ideas, small enough to remember while running.'))
 +band('One idea, in all four moments.'),

 pair(col(3,'Four people, one suitcase',ps('One packed for the snow, one for the beach, and one for a building site. Each of them packed <b>very well</b>.'),A.suitcase),
      col(4,'Eleven people, two ideas',ps('The forwards want to press. The defenders want to be safe. Both are sensible, and together they are a disaster.'),explore('gmsplit')),'When nobody talked about it')
 +wide('A simple idea that eleven people share is worth more than two brilliant ones. The gap between your players is usually a gap between their ideas.')
 +band('Go together, or stay together.'),

 big(5,'He didn’t need to think',board('gmliv','Take it off him'),
  ps('Anfield, May 2019. Liverpool have lost the first match 3–0 in Barcelona, and need a miracle. In the second half they lead 1–0, and Jordi Alba has the ball in his own corner.'),
  ps('<b>Alexander-Arnold</b> is a defender, and he is up here, hunting. He steals it and crosses, and Wijnaldum scores. It finished 4–0. Nobody shouted instructions. There wasn’t time.'),'Play it a step at a time. The positions are placed by eye.')
 +band('A good idea is quicker than a good instruction.'),

 two('One idea, four answers',ps('Every match has four moments. You have the ball, you lose it, they have it, or you win it. A game model gives an answer for each, and the answers <b>fit together</b>.'),ps('That is how to test one. If the answers could belong to four different teams, it isn’t a model. It is a list.'))
 +table('Klopp’s Liverpool, 2018–20',('The moment','What they did','Because'),('You have it','Attackers close together, full-backs very high','Then somebody is always near the ball'),('You lose it','The nearest players hunt','It is the idea itself'),('They have it','Press high, push them to the touchline','The hunt is easier in a corner'),('You win it','Forward at once','They are still in the wrong places'))
 +table('What it gives and what it costs',('','What you get','What you pay'),('A clear idea','Nobody has to stop and think','Opponents can study it, and tired legs can’t do it'))
 +band('Each answer should make the next one easier.'),

 pair(col(7,'“We play a 4-3-3”',ps('That is an <b>address</b>, not a plan. Two teams can live at the same address. One hunts you in your own kitchen, and the other waits behind the sofa.'),A.samename,rule('The formation says where. The model says why.')),
      col(8,'Your turn',ps('This team’s idea is to win the ball back at once. One of them has a different idea. Who?'),tap('gmodd')))
 +end('Watch one team for ten minutes, and only when they lose the ball. Do they hunt, or run home? Then look at how they attack, and ask whether it fits. When you can say the whole team in one sentence, you have found the model.','One idea, in all four moments.','Go together, or stay together.','Each answer should make the next one easier.','The formation says where. The model says why.')]
S[k]=[
 h1('The game model','One idea for the whole team')+idea('',['One promise on the sign.','It decides the food, the stools, everything.'],A.noodles),
 idea('Win it back at once',['That was Liverpool’s idea.','So they stood close together.'],board('gmlose','Lose the ball'),'One idea, in all four moments.'),
 idea('Nobody talked',['Skis, a helmet and a parasol.','Where are they going?'],A.suitcase),
 idea('Two ideas at once',['Some go up. Some go back.','Look at the hole in the middle.'],explore('gmsplit'),'Go together, or stay together.'),
 idea('Liverpool, 2019',['He stole the ball near their goal.','Then he crossed. Goal!'],board('gmliv','Take it off him')),
 idea('Four moments',['You have it, or you lose it.','They have it, or you win it. Always the same idea.'],drawn('model','One big green dot in the middle, joined to four players around it.')),
 idea('Same name, different team',['Both play 4-3-3.','One hunts. One waits.'],A.samename,'The formation says where. The model says why.'),
 idea('Your turn',['This team wants the ball back at once.','Who forgot?'],tap('gmodd'),'',last('Watch what a team does when it loses the ball. That is its idea.'))]

# ---------------------------------------------------------------- 4.2
k='positional-play'; INFO[k]=('Positional play','Stand in the right place, and let the ball do the running',A.TITLE4['lanes'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'The cutlery drawer',drop('You can find a fork in the dark. You don’t look for it. You just put your hand where <b>forks live</b>.','In the other drawer you need the light on, and possibly a plaster.'),A.drawer),
       col(2,'The pitch is a drawer too',ps('Cut it into five lanes and put a player in each. Now the one with the ball knows where everybody is, <b>without looking</b>.'),board('pplanes','Cut it into lanes')))
 +trio(('Positional play','is keeping the important places full, so that there is always a free player.'),('A lane','is a strip from one goal to the other. There are five.'),('The free player','is what all the standing around is for.'))
 +band('Know where your teammates are before you look.'),

 pair(col(3,'“Excuse me!”',ps('One waiter, exactly <b>between</b> two tables. Whichever one the waiter goes to, somebody else gets annoyed.'),A.waiter),
      col(4,'“Whose is he?”',ps('The 10 stands exactly between two defenders. If one of them comes, he leaves somebody alone. If neither comes, the 10 turns.'),board('ppbetween','Pass to the 10')),'Stand between two people')
 +wide('You haven’t beaten anybody, and you haven’t run anywhere. You have only stood in a place that asks an awkward question.')
 +band('Make one defender responsible for two of you.'),

 big(5,'105 passes to one',board('ppcity','Give it to Dias'),
  ps('Manchester City against Real Madrid, the Champions League semi-final in 2023. City’s centre-back <b>John Stones</b> walks into midfield, and they attack in a 3-2-5, with a player in each lane.'),
  ps('After half an hour, City had played 105 passes in the attacking third. Real Madrid, the champions of Europe, had played <b>one</b>. It finished 4–0.'),'City’s shape, a step at a time. The positions are placed by eye.')
 +band('Fill the lanes, and the ball finds the free player.'),

 two('If you leave, somebody comes',ps('You <b>may</b> leave your place. But then somebody else has to take it, and quickly. So most of the movement is a kind of polite swapping.'),ps('Try the 11 below. The run is the same each time. What changes is whether anybody noticed.'))
 +explore('ppmove')
 +table('What it gives and what it costs',('','What you get','What you pay'),('Everybody in place','Passes you can find quickly, and people close by if you lose it','It takes months to learn'),('A calm attack','They run, and you don’t','It can become slow, and terribly polite'))
 +band('Never two in one place, and never nobody.'),

 pair(col(7,'“So they are robots”',ps('Robots would stay where they were put. Here it is the <b>places</b> that stay. The people come and go.'),A.robots,rule('The place is fixed. The player isn’t.')),
      col(8,'Your turn',ps('Your 6 has the ball, and one of the lanes is empty. Drag the 11 to where they are needed.'),drag('ppdrag')))
 +end('Pause the match when a team attacks, and draw four lines across the screen in your head. Count the players in each lane. If you find one or two in every lane and nobody on top of anybody else, somebody has been practising.','Know where your teammates are before you look.','Make one defender responsible for two of you.','Never two in one place, and never nobody.','The place is fixed. The player isn’t.')]
S[k]=[
 h1('Positional play','Everybody has a place')+idea('',['Forks live in one place.','So you can find one in the dark.'],A.drawer),
 idea('Five lanes',['Put one player in each lane.','Now you know where they are.'],board('pplanes','Cut it into lanes'),'Know where your teammates are.'),
 idea('One waiter, two tables',['Both tables call.','The waiter can’t go to both.'],A.waiter),
 idea('Stand between two',['Two defenders look at the 10.','One comes. Now the 7 is free.'],board('ppbetween','Pass to the 10'),'Give one defender two problems.'),
 idea('Manchester City, 2023',['A defender walks into midfield.','Now there is a player in every lane.'],board('ppcity','Give it to Dias')),
 idea('Somebody leaves',['The 11 comes inside.','Who takes the empty place?'],explore('ppmove'),'Never leave a place empty.'),
 idea('Not robots',['The places stay the same.','The players can swap.'],A.robots),
 idea('Your turn',['One lane is empty.','Drag the 11 there.'],drag('ppdrag'),'',last('Count the players in each lane when a team attacks.'))]

# ---------------------------------------------------------------- 4.3
k='relational-play'; INFO[k]=('Relational play','When the players draw the map as they go',A.TITLE4['ladder'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'No sheet music',drop('The piano slows down, so the saxophone does too. The bass has heard it and is already there.','Nobody planned it. They are simply <b>listening to each other</b>, very hard.'),A.jam),
       col(2,'No lanes, either',ps('In the last lesson, everybody had a place. Here, they <b>come to the ball</b>. They play short, move, and play short again.'),board('rptilt','Come closer')))
 +trio(('Tabela','is a one-two. You give it, and you get it back.'),('Escadinha','means “little ladder”: teammates on a slant, like steps.'),('Toco y me voy','is Spanish for “I pass, and I’m off.”'))
 +band('Don’t go to a place. Go to a teammate.'),

 pair(col(3,'No captain',ps('Hundreds of starlings turn at the same moment. None of them knows the plan. Each one only watches the <b>few birds next to it</b>.'),A.starling),
      col(4,'Up the ladder',ps('The three of them see the same diagonal at the same time. The 10 lets the ball run past, and two defenders look at the wrong person.'),board('rpladder','Climb it')),'How does everybody know?')
 +wide('That is why it is hard to defend. You can study a map before the match. You can’t study a conversation that hasn’t happened yet.')
 +band('Watch your neighbours, and stay on a slant.'),

 big(5,'“Mine is anti-positional”',board('rpcano','Hit it long'),
  ps('That is how the coach <b>Fernando Diniz</b> describes his football. His Fluminense gathered on one side of the pitch, passed in small spaces, and won the Copa Libertadores in 2023.'),
  ps('In the final they beat Boca Juniors 2–1 after extra time. The first goal began with a long ball, because real matches don’t read theories. But look at what <b>Keno and Arias</b> do with it.'),'Play it a step at a time. The positions are placed by eye.')
 +band('Give it, go, and expect it back.'),

 two('One ball, two answers',ps('The 8 has the ball on the left. A positional team spreads out, to make somebody <b>far away</b> free. A relational team comes close, to make somebody <b>right here</b> free.'),explore('rptwo'))
 +table('Side by side',('','Positional','Relational'),('You look for','The free place','The free teammate'),('It is good at','Stretching them, and winning it back','Surprising them in small spaces'),('It costs','Freedom','Balance: lose it here, and the other side is empty'))
 +wide('<b>A word of warning.</b> “Relational play” is a term from analysts and writers, and they argue about it. Some say the two aren’t opposites at all, and that most teams do a bit of both. We found neither word in the coaching courses we looked at.')
 +band('Use the words to see more, not to win arguments.'),

 pair(col(7,'“They just run to the ball”',ps('So do six-year-olds. The difference is the <b>angles</b>. Bees stand on top of each other. A team stands close, and still leaves a way through.'),A.swarm,rule('Close, but never in a line.')),
      col(8,'Your turn',ps('Your team is playing short, close to the ball. Who is helping the 8 the most?'),tap('rptap')))
 +end('When five players gather on one side, don’t decide straight away that they are lost. Follow the one who has just passed. Do they stand and admire it, or are they already running? If they are running, stay with them. Something is about to happen.','Go to a teammate, not to a place.','Stay on a slant.','Give it, go, and expect it back.','Close, but never in a line.')]
S[k]=[
 h1('Relational play','Go to your teammates')+idea('',['They have no sheet music.','They listen to each other.'],A.jam),
 idea('Come closer',['They all come to the ball.','They pass, then run.'],board('rptilt','Come closer'),'Don’t go to a place. Go to a teammate.'),
 idea('No captain',['Each bird watches its neighbours.','They all turn together.'],A.starling),
 idea('The little ladder',['The 10 lets the ball go by.','The 9 gets it, and gives it back.'],board('rpladder','Climb it')),
 idea('Fluminense, 2023',['Pass, run, and get it back.','Then a goal in the final.'],board('rpcano','Hit it long'),'Give it, go, and expect it back.'),
 idea('Two ways to help',['Spread out, or come close.','Try both.'],explore('rptwo')),
 idea('Bees or a team?',['Bees all stand in one place.','A team leaves room to pass.'],A.swarm,'Close, but never in a line.'),
 idea('Your turn',['Who can the 8 pass to?','Look for a clear line.'],tap('rptap'),'',last('Watch the player who has just passed. Do they run?'))]

# ---------------------------------------------------------------- 4.4
k='the-high-press'; INFO[k]=('The high press','Win the ball near their goal, and leave the door open behind you',A.TITLE4['press'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Close to the net',drop('Stand right at the net, and the other player has no time. You reach everything early, and you look very good.','Then they lift it <b>over your head</b>.'),A.tennis),
       col(2,'Close to their goal',ps('Your forwards run at the defender with the ball. Everybody else moves up behind them, so the whole team is <b>short</b>, and he has nowhere to pass.'),board('hpsqueeze','Go and get it')))
 +trio(('The high press','is trying to win the ball in their part of the pitch.'),('The high line','is your defence, far from your own goal.'),('Vertical football','is going straight for goal as soon as you have won it.'))
 +band('You take their time. You pay with your space.'),

 pair(col(3,'One string',ps('Pull both strings, and the blind goes up. Pull one, and you have a crooked blind and the <b>sun in your eyes</b>.'),A.blinds),
      col(4,'One defender',ps('Four defenders step up together, and the forward is offside. If one of them is late, he isn’t. And somebody has to <b>disturb the passer</b>.'),explore('hpline')),'All of you, or none of you')
 +wide('It looks like courage. It is really good timing, practised until everybody is bored with it.')
 +band('No pressure on the ball, no high line.'),

 big(5,'No room for the best team in Spain',A.milan,
  ps('April 1989, the European Cup semi-final. <b>Arrigo Sacchi’s</b> Milan play Real Madrid at San Siro. Between Milan’s defence and their midfield there are never more than 25 to 30 metres.'),
  ps('Wherever a Madrid player gets the ball, three people are already there. Ancelotti scores from far out, then Rijkaard, Gullit, Van Basten and Donadoni. <b>5–0</b>.'))
 +wide('Carlo Ancelotti said later that they defended by attacking and pressing. More than thirty years on, Hansi Flick’s Barcelona were doing it with a line close to halfway, and people were just as nervous.')
 +band('A short team is always near the ball.'),

 two('What does the risk buy?',ps('If you win it twenty metres from goal, you need <b>one good pass</b>. If you win it in your own area, you need about ten, and several of them have to be lucky.'),ps('So a team that presses high isn’t reckless. It has looked at both prices, and it would rather pay this one.'))
 +table('What it gives and what it costs',('','What you get','What you pay'),('Win it high','Their goal is close, and nobody is ready','A lot of running, all evening'),('Stay short','They can’t find a free player','Forty metres of grass behind you'),('Step up','Offside, and they start again','One late step, and it is a goal'))
 +table('When to leave it',('If','Then'),('Nobody can reach the passer','Drop back, all of you'),('Their goalkeeper kicks very well','Leave one more defender at home'),('It is the 85th minute and you lead','Ask your legs'))
 +band('Know what you are paying before you buy it.'),

 pair(col(7,'“Just run more!”',ps('One forward chases three defenders. It is <b>heroic</b>, and the crowd claps. The defenders pass it round, and it makes no difference at all.'),A.alone,rule('One player running is exercise. Eleven is a press.')),
      col(8,'Your turn',ps('Your team is standing high up, and their centre-back has all the time he wants. Who has to move first?'),tap('hptap')))
 +end('When a team presses, don’t watch the forwards. Watch the four at the back. If they come up too, it is a real press. If they stay at home, there is a big hole in the middle of the team, and a good opponent will find it within minutes.','You take their time, and pay with your space.','No pressure on the ball, no high line.','A short team is always near the ball.','One player running is exercise. Eleven is a press.')]
S[k]=[
 h1('The high press','Win it near their goal')+idea('',['Close to the net, you win quickly.','But they can go over you.'],A.tennis),
 idea('Everybody goes up',['Run at the ball.','The whole team moves up behind.'],board('hpsqueeze','Go and get it'),'You take their time. You pay with your space.'),
 idea('Pull both strings',['One string is not enough.','The sun gets in.'],A.blinds),
 idea('Step up together',['All together: offside!','One is late: goal.'],explore('hpline'),'All of you, or none of you.'),
 idea('Milan, 1989',['The team was very short.','They beat Real Madrid 5–0.'],A.milan),
 idea('Good and bad',['Win it here, and the goal is close.','But look at the grass behind you.'],drawn('press','Your players stand in a high line near the ball. A red arrow shows the empty grass behind them.')),
 idea('Not alone',['The 9 runs. Nobody helps.','He only gets tired.'],A.alone,'One player isn’t a press. Eleven is.'),
 idea('Your turn',['Their defender has too much time.','Who must go?'],tap('hptap'),'',last('When a team presses, look at the defenders. Did they come up too?'))]

# ---------------------------------------------------------------- 4.5
k='control-without-the-ball'; INFO[k]=('Control without the ball','How to run a match and hardly touch it',A.TITLE4['block'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'The queue at the airport',drop('Nobody pushes you. Nobody even speaks to you. You turn left, then right, then left, and arrive exactly where they <b>wanted you</b>.'),A.queue),
       col(2,'The queue in front of goal',ps('Your two rows close the middle. They keep the ball, and pass it to the only places that are left. It feels like their idea. <b>It isn’t.</b>'),board('cwnarrow','Let them pass')))
 +trio(('A low block','is defending close to your own goal, with everybody near each other.'),('Control','is deciding what can happen next. You don’t always need the ball for it.'),('The way out','is the player or pass you use when you win it.'))
 +band('Let them have the ball. Choose where.'),

 pair(col(3,'The bird that isn’t moving',ps('A heron stands in the water like something somebody forgot. The fish relax. That is <b>the plan</b>.'),A.heron),
      col(4,'The team that isn’t moving',ps('Try to get through them. Each road leads somewhere, and somebody is waiting there.'),explore('cwwhere')),'Waiting is work')
 +wide('It takes more concentration than having the ball. Whoever has the ball may have a bad idea. If you defend like this, one small nap is enough.')
 +band('Be patient on purpose, not by accident.'),

 big(5,'Twenty-eight per cent',board('cwozil','Break'),
  ps('Barcelona against Real Madrid, April 2012. <b>José Mourinho’s</b> Madrid have the ball 28% of the time. They also have six shots, and Barcelona have three.'),
  ps('It is 1–1 when Özil gets it on the right. He passes across the defence, <b>Ronaldo</b> runs on to it, and that is more or less the league. Madrid are seven points clear with four matches left.'),'Play it a step at a time. The positions are placed by eye.')
 +band('You don’t need the ball for long. You need it at the right moment.'),

 two('Who was in control?',ps('Two years later, <b>Diego Simeone’s</b> Atlético Madrid knocked Barcelona out of the Champions League. Koke scored early. After that, Barcelona had the ball, and Atlético had the match.'),ps('Look at the numbers. If you only saw the first row, you would guess the winner <b>wrong twice</b>.'))
 +table('Two matches against Barcelona',('','Real Madrid, 2012','Atlético, 2014'),('Their share of the ball','28%','29%'),('Shots, them and Barcelona','6 and 3','15 and 12'),('Result','Won 2–1','Won 1–0'))
 +table('What it gives and what it costs',('','What you get','What you pay'),('Stay deep and close','No space in front of your goal','It is a long way to theirs'),('Give them the ball','They come forward and leave space','One lucky shot, and your plan is gone'))
 +band('Ask who chose the kind of match it was.'),

 pair(col(7,'“They only parked the bus”',ps('Sitting deep is half of it. A castle with <b>no gate</b> is just a place to wait until you lose.','Somebody has to be ready to run, even when it looks lazy.'),A.castle,rule('Before you win the ball, know where it is going.')),
      col(8,'Your turn',ps('They are attacking on your right. Your 11, on the left, hasn’t moved. Where should they be?'),drag('cwdrag')))
 +end('When a team has very little of the ball, ask what the other one is doing with it. Passing sideways, forty metres from goal? Crossing to nobody? Then the team without the ball is quite happy. Look for the forward who isn’t helping. That is the gate.','Let them have the ball. Choose where.','Be patient on purpose.','You need the ball at the right moment, not for long.','Know where it is going before you win it.')]
S[k]=[
 h1('Control without the ball','They have it. You decide')+idea('',['Nobody pushes you.','But you go where they want.'],A.queue),
 idea('Close the middle',['They can’t go through.','So they go to the side. Good!'],board('cwnarrow','Let them pass'),'Let them have the ball. Choose where.'),
 idea('The heron waits',['It doesn’t move.','The fish come closer.'],A.heron),
 idea('Three roads',['Try to get through.','Somebody is waiting on each road.'],explore('cwwhere')),
 idea('Real Madrid, 2012',['They hardly had the ball.','One good pass, and Ronaldo scored.'],board('cwozil','Break'),'You need the ball at the right moment.'),
 idea('Who is in control?',['They pass outside.','You keep the middle.'],drawn('block','Two rows of green players in front of a goal. The opponents pass outside them.')),
 idea('A castle needs a gate',['Safe is not enough.','You have to get out too.'],A.castle),
 idea('Your turn',['The ball is on the right.','Drag the 11 to the gap.'],drag('cwdrag'),'',last('A team without the ball: is it lost, or is it waiting?'))]

# ---------------------------------------------------------------- 4.6
k='system-against-system'; INFO[k]=('System against system','Lay two shapes on top of each other, and see who is left over',A.TITLE4['match'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'One dancer too many',drop('Three and three make three couples. Then somebody else arrives, and has to dance with <b>a chair</b>.','At a dance, that is sad. In midfield, it is the best thing that can happen to you.'),A.dance),
       col(2,'One midfielder too many',ps('Your 3-5-2 has three in midfield. Their 4-4-2 has two. Give everybody a partner, and <b>one of yours is left</b>.'),board('ssover','Find the odd one')))
 +trio(('A match-up','is who stands opposite whom.'),('The free player','is the one with no partner.'),('The weak zone','is the part of the pitch your shape has nobody for.'))
 +band('Give everybody a partner. Who is left?'),

 pair(col(3,'Two good parasols',ps('Each of them makes excellent shade. <b>Between</b> them there is a strip of sun, and that is where your foot is.'),A.parasols),
      col(4,'Two good formations',ps('Your 3-5-2 has one player for the whole left side. When the 3 is at the front, nobody is at the back.'),board('ssweak','Lose the ball')),'Every shape has a strip of sun')
 +wide('You can’t get rid of the weak zone. You can only choose where it is, and hope that their best player is somewhere else.')
 +band('Find your free player. Then find your hole.'),

 big(5,'China couldn’t find the answer',board('sseng','Start at the back'),
  ps('The 2023 World Cup, England against China. England’s most important midfielder, Keira Walsh, is injured. So <b>Sarina Wiegman</b> changes the shape: three at the back, wing-backs, and Lauren James behind two strikers.'),
  ps('China’s 4-4-2 has two forwards to press three defenders, and two midfielders who have to watch <b>everybody</b>. Wiegman said that they couldn’t find a solution. England won 6–1.'),'Play it a step at a time. The positions are placed by eye.')
 +band('A new shape gives them a new puzzle.'),

 two('They have found your hole. Now what?',ps('You have two midfielders, they have three, and their 10 is having a lovely time. There are three things you can do, and they all <b>borrow</b> somebody.'),explore('ssanswer'))
 +table('Where to look first',('When','Often free','Often weak'),('4-3-3 meets 4-4-2','The deepest midfielder','Beside that midfielder, if you lose it'),('3-5-2 meets 4-4-2','The third midfielder, and a centre-back','Behind the wing-backs'),('4-2-3-1 meets 4-2-3-1','Nobody: everyone has a partner','Wherever somebody loses a duel'))
 +band('Every answer moves the hole. Move it somewhere harmless.'),

 pair(col(7,'“4-3-3 beats 4-4-2”',ps('On the board, perhaps. On the pitch somebody is tired, somebody is brilliant, and by the third minute nobody is standing <b>where you drew them</b>.'),A.paper,rule('The shapes show you where to look. The players decide.')),
      col(8,'Your turn',ps('A 4-3-3 against a 4-4-2. Everybody has a partner except one. Find them.'),tap('sstap')))
 +end('In the first five minutes, look only at midfield. Count one team’s midfielders, then the other’s. If somebody has one more, find out who is free, and watch whether the teammates have noticed. Sometimes it takes them until half-time.','Give everybody a partner. Who is left?','Every shape has a hole.','Every answer moves the hole.','Shapes show where to look. Players decide.')]
S[k]=[
 h1('System against system','Who has no partner?')+idea('',['Three couples, and one more.','One person is left over.'],A.dance),
 idea('Three against two',['You have three midfielders.','They have two. Who is free?'],board('ssover','Find the odd one'),'Give everybody a partner. Who is left?'),
 idea('A strip of sun',['Two parasols.','The sun gets in between them.'],A.parasols),
 idea('Your empty place',['The 3 is far up the pitch.','Nobody is behind the 3.'],board('ssweak','Lose the ball')),
 idea('England, 2023',['A new shape, with three at the back.','China had no answer. It was 6–1.'],board('sseng','Start at the back'),'A new shape is a new puzzle.'),
 idea('Three answers',['They have one player more.','Who can you borrow?'],explore('ssanswer')),
 idea('Only a drawing',['On the board they stand still.','In the match they don’t.'],A.paper,'The players decide.'),
 idea('Your turn',['Everybody has a partner.','Who doesn’t?'],tap('sstap'),'',last('Count the midfielders. Which team has one more?'))]

# ---------------------------------------------------------------- 4.7
k='shots-and-xg'; INFO[k]=('Shots and xG','How good was the chance, really?',A.TITLE4['xg'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Socks',drop('Standing next to the basket, you score nine times out of ten. From the bed, once.','A throw is a throw, but these two aren’t worth <b>the same</b>.'),A.socks),
       col(2,'Shots',ps('xG gives every shot a number between 0 and 1. A penalty is about <b>0.79</b>, because about eight in ten go in. A shot worth 0.1 goes in once in ten.'),A.tens))
 +trio(('xG','is short for expected goals. Add up the shots, and you have the team’s total.'),('A model','is a computer that has seen thousands of old shots, and compares yours with them.'),('Shot quality','is mostly distance and angle, and who is in the way.'))
 +band('Don’t count the shots. Weigh them.'),

 pair(col(3,'They said 30%',ps('It rained on you, so you are angry with the forecast. But 30% means that it <b>does</b> rain, three times out of ten. This was one of the three.'),A.weather),
      col(4,'The number said 0.08',ps('Saudi Arabia’s first goal against Argentina in 2022 was a difficult shot. Take fifty like it, and four go in. This was <b>one of the four</b>.'),A.fifty),'Unlikely isn’t impossible')
 +wide('So a number like this is never “wrong” about one shot. It doesn’t say what will happen. It says how surprised you should be.')
 +band('xG tells you how surprised to be.'),

 big(5,'Fifteen shots against three',A.shotmap,
  ps('Argentina hadn’t lost for 36 matches. They had fifteen shots, worth <b>2.5</b> together. Saudi Arabia had three, worth 0.15, and scored with two of them.'),
  ps('They also caught Argentina offside again and again, and three goals were ruled out. That isn’t in Argentina’s xG, because those shots <b>never officially happened</b>.'),'Argentina 1–2 Saudi Arabia, at the 2022 World Cup')
 +band('Look at the map before you look at the total.'),

 two('What it can tell you',ps('In one match, xG tells you who made the better chances. Over a season, it tells you whether a team’s luck is likely to <b>last</b>.'),ps('Different models give different numbers for the same shot, because they know different things. So don’t argue about 1.7 against 1.8. Nobody wins that one.'))
 +table('Ask it the right question',('xG can tell you','xG can’t tell you'),('Which team had the better chances','Which team deserved it'),('Whether a shot was a good idea','How brilliant the finish was'),('If a striker gets into good places','About the great attack that ended without a shot'),('Quite a lot, over thirty matches','Very much, after one'))
 +band('One match is a story. Thirty are evidence.'),

 pair(col(7,'“They really won 2.5 to 0.15”',ps('No, they lost 2–1. Goals count, and chances <b>explain</b>. xG also doesn’t know that a team in front may stop attacking, on purpose.'),A.board2,rule('Goals say what happened. xG helps you ask why.')),
      col(8,'Your turn',ps('Four players could shoot. Which chance would have the highest xG?'),tap('xgtap')))
 +end('When somebody misses and the commentator screams, guess the number before you see it. Out of ten shots like that, how many go in? You will guess too high at first. Everybody does. It is the main thing that xG has taught us: scoring is hard.','Don’t count the shots. Weigh them.','xG tells you how surprised to be.','One match is a story. Thirty are evidence.','Goals say what happened. xG helps you ask why.')]
S[k]=[
 h1('Shots and xG','How good was the chance?')+idea('',['Close to the basket is easy.','From the bed is hard.'],A.socks),
 idea('A number for every shot',['A penalty: 8 out of 10 go in.','A 0.1 shot: 1 out of 10.'],A.tens,'Don’t count the shots. Weigh them.'),
 idea('It rained',['30% is not zero.','Sometimes it rains.'],A.weather),
 idea('It went in',['A hard shot. 4 in 50 go in.','This was one of them.'],A.fifty,'Unlikely isn’t impossible.'),
 idea('Argentina, 2022',['Argentina had 15 shots.','Saudi Arabia had 3, and won.'],A.shotmap),
 idea('One match is short',['Luck can win one match.','It can’t win thirty.'],drawn('xg','A goal with one big green circle close to it, and smaller circles further away.')),
 idea('Goals still count',['More xG doesn’t win.','More goals do.'],A.board2,'Goals say what happened. xG helps you ask why.'),
 idea('Your turn',['Four players could shoot.','Which chance is best?'],tap('xgtap'),'',last('Guess first: out of ten shots like that, how many go in?'))]

# ---------------------------------------------------------------- 4.8
k='choosing-the-right-number'; INFO[k]=('Choosing the right number','PPDA, field tilt, passing networks, and what they are for',A.TITLE4['numbers'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'“It weighs 21 degrees”',drop('There is nothing wrong with the thermometer. It works perfectly, and it is telling the truth.','It is just answering a question that <b>nobody asked</b>.'),A.thermo),
       col(2,'“Did they press?”',ps('PPDA counts the passes a team allows for each tackle, interception or foul. It only looks <b>far from your own goal</b>. Few passes means a busy press.'),A.ppda))
 +trio(('PPDA','is passes per defensive action. Low means that they press a lot.'),('Field tilt','is your share of all the passes made near the two goals. It says where the match was played.'),('A passing network','is a drawing of who passed to whom, and where they stood.'))
 +band('First the question, then the number.'),

 pair(col(3,'No complaints',ps('A café is proud of its zero complaints. It has also had <b>zero guests</b>. Both numbers are true, and one of them explains the other.'),A.cafe),
      col(4,'Who may make a tackle?',ps('PPDA has its own rules about what counts. Learn them before you believe it. Which of these four does it <b>see</b>?'),tap('ppdatap')),'Ask how it was counted')
 +wide('A team with the ball all day also gets a low PPDA. The other side hardly passes, so the sum comes out small, whether anybody pressed or not.')
 +band('A number is only as good as the way it was counted.'),

 big(5,'Spain drew a lovely picture',A.network,
  ps('Japan against Spain, at the 2023 Women’s World Cup. Spain completed 829 passes, and Japan 190. The thickest lines are between Spain’s <b>defenders</b>, out where it is easy.'),
  ps('Japan waited, won it, and ran. They had seven shots and scored <b>four</b>. Spain scored none. Three weeks later, Spain were world champions, so they had read their own picture too.'))
 +band('Look at where the thick lines are.'),

 two('Four numbers, one match',ps('Everything here is true. The first three all say <b>Spain</b>, and very loudly. They tell you who had the ball, where, and who chased.'),ps('None of them asks what happened when Japan won it. For that you need the shots, or you could even <b>watch the match</b>.'))
 +table('Japan 4–0 Spain',('','Spain','Japan'),('Share of completed passes','81%','19%'),('Field tilt','98%','2%'),('PPDA','6','35'),('xG','0.6','0.9'),('Goals','0','4'))
 +table('Which one do I need?',('If you ask','Look at'),('Do they press high?','PPDA, and how much of the ball they had'),('Which end was the match at?','Field tilt'),('Who does everything go through?','The passing network'),('Who had the better chances?','xG'))
 +'<p class="wide">We counted these from StatsBomb’s free match data, with completed passes only. Other sites count a little differently. These numbers come from analysts, not from the coaching courses we looked at.</p>'
 +band('Two numbers that disagree are more useful than one.'),

 pair(col(7,'“81%, so they controlled it”',ps('One person talks for the whole meeting. The other says <b>“no”</b>, and everybody goes home. Who was in control?'),A.meeting,rule('Having the ball isn’t the same as having the match.')),
      col(8,'Read the picture',ps('Go back to Spain’s network. Follow the thick lines, then look for the ones that reach the penalty area. That is a team going <b>round</b> something. Now you know what Japan did, without a single clip.'),drawn('numbers','Three bars. 81 per cent and 98 per cent are tall, and the score, 4–0, is small and green.')))
 +end('Next time you see a number on the screen, say the question it answers, out loud if you are alone. “They have 70% of the ball” answers “who has the ball?” and nothing else. If you can’t find the question, you may ignore the number and enjoy the match.','First the question, then the number.','Ask how it was counted.','Two numbers that disagree are useful.','Having the ball isn’t having the match.')]
S[k]=[
 h1('Choosing the right number','First ask the question')+idea('',['A thermometer can’t weigh a bag.','It is the wrong tool.'],A.thermo),
 idea('PPDA',['Count their passes. Then count your tackles.','A low number means a busy press.'],A.ppda,'First the question, then the number.'),
 idea('No complaints!',['But there were no guests.','So the number means nothing.'],A.cafe),
 idea('What counts?',['PPDA looks at the shaded part.','Which tackle does it see?'],tap('ppdatap')),
 idea('Spain, 2023',['A thick line means many passes.','They were far from Japan’s goal.'],A.network),
 idea('Spain had the ball',['81% of the passes. No goals.','Japan scored four.'],drawn('numbers','Three bars. 81 per cent and 98 per cent are tall, and the score, 4–0, is small and green.')),
 idea('Who decided?',['One talks all the time.','The other says no.'],A.meeting,'Having the ball isn’t having the match.'),
 idea('Read the picture',['Find the thickest line.','Is it near the goal?'],A.network,'',last('When you see a number, ask: which question does it answer?'))]

# ---------------------------------------------------------------- 4.9
k='how-tactics-evolved'; INFO[k]=('How tactics evolved','Every new idea is an answer to the last one',A.TITLE4['evolve'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Locks and keys',drop('Somebody invents a lock. Somebody else, rather annoyed, invents a key. So the lock gets better.','It has been going on for thousands of years, and <b>nobody has won</b>.'),A.locks),
       col(2,'Number 5 marks number 9',ps('That was the lock in 1953. Then Hungary came to Wembley with a number 9 who <b>wouldn’t stay there</b>. England’s 5 could follow him, or not. Both were wrong. 6–3.'),board('evhun','Drop the 9')))
 +trio(('The problem','is what everybody is doing at the moment.'),('The answer','is what somebody tries, usually because they are losing.'),('The new problem','is the answer, a few years later, when everybody has copied it.'))
 +band('Ask what problem it was the answer to.'),

 big(3,'The emptiest place in Mexico',board('ev70','Give it to Rivelino'),
  ps('The 1970 World Cup final. Italy mark player for player. Brazil’s coach, <b>Mário Zagallo</b>, has told his team what that means: take their left-back for a walk, and his whole side is empty.'),
  ps('So Jairzinho wanders to the wrong wing, and Facchetti goes with him, because that is his job. Pelé waits. Then the captain, <b>Carlos Alberto</b>, arrives like a train. Nine passes, one goal, 4–1.'),'Play it a step at a time. The positions are placed by eye.')
 +band('If they follow a player, choose where to take them.'),

 pair(col(4,'Who is making the soup?',ps('Whoever is nearest. One person goes to answer the phone, and the next one takes the spoon. There is no soup person. There is only <b>soup</b>.'),A.soup),
      col(5,'Who is the left-back?',ps('Whoever is there. In 1974, Rinus Michels’ Netherlands swapped places all the time, and pressed in packs. It was called <b>Total Football</b>.'),board('ev74','Let Krol go')),'Anybody can do it')
 +wide('In that year’s final, the Dutch kicked off, passed it round, and won a penalty. When they scored it, no German player had touched the ball. West Germany won 2–1 anyway. It was the lock’s turn.')
 +band('Keep the places. Swap the people.'),

 two('And now?',ps('Teams learnt to press the short passes out, often player for player. So the <b>long ball</b> is back. Early in the Premier League’s 2025–26 season, almost half of all goal kicks landed in the other half. Corners gave 185 goals that season, a record.'),ps('And this season? After five rounds of 2026–27, teams with at least 60% of the ball had won only <b>eight matches out of 22</b>. It is early. But somebody is making a key.'))
 +table('Seventy years in six lines',('When','The problem','An answer'),('1953, Hungary','Every number has a marker','A number 9 who leaves'),('1970, Brazil','They follow you everywhere','Lead them away, and use the space'),('1974, Netherlands','Fixed jobs are easy to mark','Everybody swaps'),('1989, Milan','Great players need space','Take it away: a short team, high up'),('2009, Barcelona','There is no space left','A player in every important place'),('2019, Liverpool','They keep the ball too well','Win it back while they are open'))
 +band('Nothing is new for long, or old for ever.'),

 pair(col(7,'“That is old-fashioned”',ps('So were records. They came back, and <b>not for the same reason</b>. The long throw is back too. Everybody had stopped practising against it.'),A.vinyl,rule('An old idea works again when they have forgotten the answer.')),
      col(8,'Your turn',ps('This is today’s problem. They mark you player for player, right up to your goalkeeper. Where is the answer?'),tap('evtap')))
 +end('When something surprises you in a match, don’t ask whether it is new. Ask what it is <b>against</b>. A goalkeeper who kicks it long is against a high press. A full-back in midfield is against a crowd in the middle. Find the problem, and the idea explains itself.','Ask what problem it was the answer to.','If they follow you, choose where to go.','Nothing is new for long, or old for ever.','An old idea works when they have forgotten the answer.')]
S[k]=[
 h1('How tactics evolved','One idea answers another')+idea('',['A lock. Then a key.','Then a better lock.'],A.locks),
 idea('Hungary, 1953',['The 9 walks away.','If the 5 follows, there is a hole.'],board('evhun','Drop the 9'),'What problem does it solve?'),
 idea('Brazil, 1970',['Jairzinho takes the left-back away.','Now that side is empty. Goal!'],board('ev70','Give it to Rivelino')),
 idea('Who makes the soup?',['The nearest person does.','Everybody can do it.'],A.soup),
 idea('Netherlands, 1974',['The left-back runs forward.','Somebody takes his place.'],board('ev74','Let Krol go'),'Keep the places. Swap the people.'),
 idea('And now?',['Teams press the short passes.','So the long ball is back.'],drawn('evolve','Four players in a row, green and white by turns, with an arrow back to the start.')),
 idea('Old ideas come back',['People laughed at records.','Now they buy them again.'],A.vinyl),
 idea('Your turn',['Everybody is marked.','Where is there a lot of grass?'],tap('evtap'),'',last('Don’t ask if it is new. Ask what it is against.'))]
