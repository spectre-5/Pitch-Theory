"""Level 5, five lessons. Written twice, like level1.py: N[...] is the notes, S[...] the easy-read slides.
The number given to each idea (1, 2, 3...) is its slide, so the switch lands on the same idea."""
import art5 as A
from level1 import board, explore, tap, drag, drop, wide, table, band, h1
from notes import pair, col, ps, rule, trio, big, end, title
from slides import idea, end as last
N,S,INFO={}, {}, {}
drawn=lambda k,alt: f'<figure><svg viewBox="0 0 230 120" role="img" aria-label="{alt}">{A.TITLE5[k]}</svg></figure>'
two=lambda h,a,b: f'<div class="top" data-t="6"><h2>{h}</h2><div class="two"><div>{a}</div><div>{b}</div></div></div>'

# ---------------------------------------------------------------- 5.1
k='build-around-your-players'; INFO[k]=('Build around your players','Look in the fridge before you open the cookbook',A.TITLE5['squad'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Three eggs and half a cucumber',drop('The recipe begins: “Take one lobster.” You haven’t got a lobster. You have three eggs, and people are coming at seven.','A good cook closes the book and <b>looks in the fridge</b>.'),A.fridge),
       col(2,'One very tall 9',ps('You may dream of quick little passes through the middle. But look who has come to training. Your 9 wins everything in the air, and your 3 can cross.'),board('bptall','Send it wide')))
 +trio(('A squad','is everybody you can choose from, not only the first eleven.'),('A role','is what one player has to do. It says more than a position.'),('A fit','is when the role asks for what the player already does well.'))
 +band('First the players, then the plan.'),

 pair(col(3,'A rug with a job',ps('Something was once spilt here. You could buy a new floor. Or you could put a <b>nice rug</b> in the right place, and talk about something else.'),A.rug),
      col(4,'A 6 with a job',ps('Your 5 is slow. That is only a problem if the 5 has to run. So put somebody next to them who can.'),board('bphide','Fill the gap')),'Everybody has a stain somewhere')
 +wide('Most players aren’t good or bad. They are good at some things, and it is your job to make sure that those are the things they have to do.')
 +band('Ask for what they can do. Cover what they can’t.'),

 big(5,'Nobody was bought',board('bpchel','Move Moses'),
  ps('September 2016. Chelsea are losing 3–0 at Arsenal, and <b>Antonio Conte</b> changes to three at the back. It suits almost everybody. Luiz has a neighbour on each side, and Hazard no longer has to defend the wing.'),
  ps('And <b>Victor Moses</b>, a winger who had been lent to three other clubs in three years, turns out to be a wing-back. Before long Chelsea had won thirteen league matches in a row, and in May they won the league.'),'Simplified: the same eleven in two shapes. The positions are placed by eye.')
 +band('Sometimes the new player is already here, in the wrong place.'),

 two('Try it with a difficult squad',ps('Two sprinters, one lovely passer, and two centre-backs who need a moment to turn round. All three plans below are <b>good plans</b>. You have met them in Level 4.'),ps('Watch what each one asks the slow players to do, and what it asks the fast ones to do.'))
 +explore('bpsquad')
 +table('Three squads, three beginnings',('If you have','Begin with','And be careful with'),('Fast forwards, slow defenders','A deep team that breaks quickly','Having the ball too long'),('Small, clever midfielders','Short passes and a free player','Corners, theirs above all'),('Tireless runners, few artists','A high press','The last twenty minutes'))
 +table('What it gives and what it costs',('','What you get','What you pay'),('A plan that fits','Players who look better than they are','If your best one is injured, you need another plan'))
 +band('A good plan for another team is a bad plan.'),

 pair(col(7,'“Let’s play like Manchester City”',ps('It is a wonderful suit. It was made for <b>somebody else</b>, by somebody who measured him first.'),A.suit,rule('Copy the question, not the answer.')),
      col(8,'Your turn',ps('Your 7 is your best dribbler: one defender is easy, three are not. Drag the 7 to the place where that helps most.'),drag('bpdrag')))
 +end('Choose one player in the next match and watch only them for ten minutes. How often do they get to do the thing they are best at? If it is once or twice, don’t blame the player yet. Look at where the manager has put them.','First the players, then the plan.','Ask for what they can do. Cover what they can’t.','A good plan for another team is a bad plan.','Copy the question, not the answer.')]
S[k]=[
 h1('Build around your players','Look what you have')+idea('',['No lobster. But three eggs!','Cook with what you have.'],A.fridge),
 idea('A tall 9',['The 9 is good in the air.','So the 3 crosses the ball.'],board('bptall','Send it wide'),'First the players, then the plan.'),
 idea('A good place for a rug',['There is a stain.','The rug covers it.'],A.rug),
 idea('Help the slow player',['The 5 is slow, but passes well.','The 6 stands close and helps.'],board('bphide','Fill the gap'),'Cover what they can’t do.'),
 idea('Chelsea, 2016',['The same players, in new places.','They won thirteen matches in a row.'],board('bpchel','Move Moses')),
 idea('Which plan fits?',['Two fast players. Two slow ones.','Try all three plans.'],explore('bpsquad')),
 idea('Someone else’s suit',['It is a beautiful suit.','It doesn’t fit you.'],A.suit,'A good plan for them may be bad for you.'),
 idea('Your turn',['The 7 can beat one defender, not three.','Drag the 7 to a good place.'],drag('bpdrag'),'',last('Watch one player. Can they do what they are best at?'))]

# ---------------------------------------------------------------- 5.2
k='scout-the-opponent'; INFO[k]=('Scout the opponent','One strength, one weakness, one pattern',A.TITLE5['scout'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Behind the curtain. Again.',drop('Your little cousin is excellent at hide-and-seek. You never hear a sound. Unfortunately, you can see two feet.','And it is <b>always the curtain</b>. You count to twenty and walk straight to it.'),A.curtain),
       col(2,'Up the wing. Again.',ps('Teams have a curtain too. This right-back runs forward every time their 6 gets the ball. The first time, it is a surprise. After three matches, it is an <b>appointment</b>.'),board('scpattern','Wait for it')))
 +trio(('A strength','is what you mustn’t let them do.'),('A weakness','is what you would like them to have to do.'),('A pattern','is what they do again and again, usually without knowing it.'))
 +band('Look for what happens every time.'),

 pair(col(3,'Ninety things to buy',ps('You come home with eighty-nine of them, and <b>no milk</b>. With three things on the list, you would have remembered.'),A.shopping),
      col(4,'Three clips to watch',ps('Play all three. Each one looks like nothing special. Together they are telling you something.'),explore('scclips')),'Find little, but the right little')
 +wide('Twice may be chance. Three times is worth writing down. And ask when it happens: under pressure, when they are losing, after a goal kick.')
 +band('Three times, then write it down.'),

 big(5,'The left-back wasn’t at home',board('scbraz','Win the ball'),
  ps('The 2014 World Cup semi-final. Germany’s scout, <b>Urs Siegenthaler</b>, has been watching Brazil since before the tournament. The full-backs keep running forward, and David Luiz goes with them. Behind them it is empty.'),
  ps('So the plan is short: win it, pass quickly before they can foul you, and run into <b>those spaces</b>. Germany’s first good chance came from behind Marcelo. So did the corner that made it 1–0. It finished 7–1.'),'Simplified. The positions are placed by eye.')
 +band('Know where the space will be before it is there.'),

 two('A report that people will read',ps('Your players will remember about three things. So a report isn’t everything you know. It is what you have <b>decided to keep</b>.'),ps('Every line needs a second half: “… so we will …”. Without it, you have only described some footballers.'))
 +table('Saturday’s opponents, a made-up team',('','What we saw','So we will'),('One strength','Their 9 scores with his head, from crosses','Stop the winger, not the 9'),('One weakness','Their left-back returns slowly','Send our 7 there when we win it'),('One pattern','Under pressure, they always play to the left','Leave that pass open, and be there first'))
 +table('What it gives and what it costs',('','What you get','What you pay'),('A good report','No surprises in the first ten minutes','Hours of watching, and they may change'),('A long report','You look very professional','Nobody remembers it'))
 +band('Every line ends with “so we will …”.'),

 pair(col(7,'“Know everything about them”',ps('Four hundred and twelve pages, and your players are asleep. Your <b>own game</b> is on page 6. It should be on page 1.'),A.binder,rule('Scout them, but don’t forget who you are.')),
      col(8,'Your turn',ps('The report says that their 9 lives on crosses. A cross is coming. Who should do something, and right now?'),tap('sctap')))
 +end('For the first fifteen minutes, be a scout. Take a piece of paper, and write three lines about one team: good at, bad at, always. You aren’t allowed a fourth. At half-time, cross out what was wrong. What is left is a scouting report.','Look for what happens every time.','Three times, then write it down.','Every line ends with “so we will …”.','Don’t forget who you are.')]
S[k]=[
 h1('Scout the opponent','Watch them before you play')+idea('',['He is behind the curtain.','He is always behind the curtain!'],A.curtain),
 idea('They always do this',['The ball goes to midfield. The right-back runs.','So you know where to go.'],board('scpattern','Wait for it'),'Look for what happens every time.'),
 idea('A short list',['Ninety things: you forget the milk.','Three things: you don’t.'],A.shopping),
 idea('Watch three clips',['What is the same each time?','Play all three.'],explore('scclips'),'Three times, then write it down.'),
 idea('Germany, 2014',['Brazil’s left-back ran forward.','Germany ran behind him.'],board('scbraz','Win the ball')),
 idea('Three lines',['Good at. Bad at. Always.','That is a report.'],drawn('scout','A small report with three lines: strong at, weak at and always. Next to it is a magnifying glass.')),
 idea('Too much',['412 pages!','Nobody is listening.'],A.binder,'Three lines are enough.'),
 idea('Your turn',['Their 9 is good at headers.','Who can stop the cross?'],tap('sctap'),'',last('Write three lines about a team: good at, bad at, always.'))]

# ---------------------------------------------------------------- 5.3
k='the-plan-and-plan-b'; INFO[k]=('The plan, and plan B','Three things to remember, and what to do when it rains',A.TITLE5['plan'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'A picnic, probably',drop('You have packed the basket and chosen the tree. Then you look at the sky, and add one sentence: “If it rains, <b>the kitchen floor</b>.”','Now nothing can go wrong, or at least nothing that you haven’t thought of.'),A.picture),
       col(2,'A plan, in three pieces',ps('Close the middle. Win it at the side. Find the 9. Each piece is short enough to shout, and each one <b>leads to the next</b>.'),board('pbplan','Two')))
 +trio(('A game plan','is how you want this match to go, against these opponents.'),('An instruction','is one thing to do. If it has an “and” in it, it may be two.'),('Plan B','is the next plan, decided before you need it.'))
 +band('Three instructions. Then stop talking.'),

 pair(col(3,'“Ring me!”',ps('The train is leaving, and there is time for three things. Nobody shouts: “In general, try to think about your <b>overall approach</b> to sandwiches.”'),A.train),
      col(4,'Which one is the third?',ps('Two instructions are already on the board. All three of these are good advice. Only one of them belongs <b>here</b>.'),explore('pbthird')),'What people can carry with them')
 +wide('A good instruction can be seen. “Stay five metres from the 6” can be seen from the last row. “Be more compact, mentally” can’t be seen from anywhere.')
 +band('If you can’t see it, it isn’t an instruction.'),

 big(5,'“Then I moved to plan B”',board('pbned','Take it'),
  ps('The 2014 World Cup, the Netherlands against Mexico in the heat. They are losing. <b>Louis van Gaal</b> has already changed to a 4-3-3. Then the referee stops play so that everybody can drink, and Van Gaal uses the three minutes for his next plan.'),
  ps('Now it is long balls, with Huntelaar in the middle and <b>Dirk Kuyt</b> beside him. In the 88th minute, there is a corner. Huntelaar wins it, and Sneijder scores. In added time, Huntelaar does the rest from the penalty spot.'),'Play it a step at a time. The positions are placed by eye.')
 +wide('Kuyt had begun that afternoon as the left wing-back. After half-time he was the right-back, and he finished it as a striker. A plan B needs somebody like that.')
 +band('Decide on Wednesday what you will do on Saturday.'),

 two('If this, then that',ps('Plan B isn’t a second notebook. It is one sentence that begins with <b>if</b>. The “if” is something you can see, such as the score, the time, or where their defenders stand.'),ps('Then nobody has to be brave at the worst possible moment. You only have to notice, and do what you agreed.'))
 +table('A plan B on one page',('If','Then','And it costs'),('Their centre-back follows our 9','The 10 runs behind him','Nobody is in midfield for a moment'),('They press our goalkeeper','Go long to the 9, and win the second ball','We lose the ball more often'),('We are losing after 70 minutes','A second striker comes on','They can counter-attack'),('We are winning after 80 minutes','Both full-backs stay at home','We hardly attack'))
 +table('What it gives and what it costs',('','What you get','What you pay'),('A plan B','Calm, when everybody else is shouting','Half an hour of training that you may never need'))
 +band('Begin with “if”, and choose something you can see.'),

 pair(col(7,'“Plan B? We’ll think of something”',ps('There is a spare wheel in the back of the car. Nobody has looked at it since the car was new. You will find out about it <b>at night, in the rain</b>.'),A.spare,rule('A plan B that nobody has practised is only a hope.')),
      col(8,'Your turn',ps('Remember the first line of the table. Their centre-back has followed your 9. Who runs?'),tap('pbtap')))
 +end('When something goes wrong for a team, look at the players, not at the manager. If they all look at the bench, there was no plan B. If two of them point and one of them runs, it was on a whiteboard on Wednesday.','Three instructions. Then stop talking.','If you can’t see it, it isn’t an instruction.','Begin with “if”.','A plan B needs practice too.')]
S[k]=[
 h1('The plan, and plan B','What if it rains?')+idea('',['Plan A: the park.','Plan B: the kitchen floor.'],A.picture),
 idea('Three short pieces',['Close the middle. Win it. Find the 9.','You can remember that.'],board('pbplan','Two'),'Three instructions. Then stop talking.'),
 idea('The train is leaving',['There is time for three things.','So make them short.'],A.train),
 idea('Which one fits?',['Two instructions are there already.','Choose the third.'],explore('pbthird'),'They must fit together.'),
 idea('Netherlands, 2014',['They were losing, so they used plan B.','A corner, a header, a goal.'],board('pbned','Take it')),
 idea('If this, then that',['If the defender stays, do one thing.','If he follows, do the other.'],drawn('plan','A player with two arrows. One goes to a box that says if they stay, and the other to a box that says if they follow.'),'Decide before the match.'),
 idea('A flat spare wheel',['“We have a plan B!”','But nobody has tried it.'],A.spare),
 idea('Your turn',['The defender has followed the 9.','Who runs into the hole?'],tap('pbtap'),'',last('Something goes wrong. Do the players know what to do?'))]

# ---------------------------------------------------------------- 5.4
k='change-the-match'; INFO[k]=('Change the match','Find the smallest thing that helps',A.TITLE5['change'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'The table wobbles',drop('You could buy a new one. You could move to another flat. Or you could fold a <b>beer mat</b> twice, and put it under one leg.','First, though, you have to find out which leg it is.'),A.wobble),
       col(2,'The team wobbles',ps('Your defender can’t find a pass, and the whole stadium wants a new striker. But the problem isn’t up there. It is <b>a few metres</b> in front of the defender.'),board('cmmat','Bring the 6 back')))
 +trio(('The problem','is what is happening again and again, not what has just happened.'),('A change','can be a word, a few metres, a new shape or a new player.'),('The state of the match','is the score and the time. It decides how much risk you can take.'))
 +band('Find the leg that is too short.'),

 pair(col(3,'Hot! Cold! Hot!',ps('You turn the tap, and nothing happens. So you turn it more. Now you are <b>on fire</b>. Water needs a moment to arrive, and so do footballers.'),A.shower),
      col(4,'Beaten three times',ps('Their 7 is having a wonderful evening, and your 3 isn’t. There are three things you can do. Look at what each one <b>costs</b>.'),explore('cmhelp')),'One change, and then wait')
 +wide('If you change three things at once and it gets better, you won’t know which one helped. If it gets worse, you won’t know that either.')
 +band('Change one thing. Look. Then change the next.'),

 big(5,'The centre-back who wasn’t lost',board('cmeng','Move Bright'),
  ps('Euro 2022, the quarter-final. England are losing 1–0 to Spain. <b>Sarina Wiegman</b> has already brought on Kelly, Russo and Toone, one after the other, within six minutes. It is better, but it isn’t enough.'),
  ps('So she sends a centre-back, <b>Millie Bright</b>, up to play as a striker. Spain have to look after her too, and Russo gets a little room. Russo to Toone: 1–1. Stanway won it in extra time.'),'Based on StatsBomb’s match data. A few players have been moved slightly so that you can see them.')
 +band('The later it is, the bigger the risk you can take.'),

 two('Score, clock, problem',ps('Before you change anything, ask three questions. What is the score? How long is there? And what <b>exactly</b> is wrong? The same problem can need two different answers.'),ps('If you are winning, you may want a quieter match. If you are losing, you need a louder one, even if it is a bit frightening.'))
 +table('Three situations',('The match','The problem','A small change','The cost'),('0–0, after 30 minutes','The 6 is always marked','Let an 8 collect the ball instead','One player fewer up the pitch'),('1–0 up, after 75 minutes','Crosses, and more crosses','A fresh winger who also defends','You attack less on that side'),('1–0 down, after 80 minutes','They all defend in their area','A second tall player in the middle','Big spaces behind you'))
 +table('What it gives and what it costs',('','What you get','What you pay'),('A substitution','Fresh legs, and a new problem for them','You can’t take it back'),('A few metres','It is free, and you can undo it','Somebody has to notice'))
 +band('Say what it costs before you do it.'),

 pair(col(7,'“Do something!”',ps('Five knobs have been turned, and the machine is making a new noise. Sometimes the plan is working and the ball just <b>hasn’t gone in</b>. Then the brave thing is to leave it alone.'),A.panel,rule('Doing nothing is also a decision.')),
      col(8,'Your turn',ps('You are losing, there isn’t much time, and you want one more attacker. Somebody has to come off. Who is needed least where they are?'),tap('cmtap')))
 +end('When the board goes up with two numbers on it, don’t look at the new player. Ask what the problem was. Then watch the next five minutes, only that part of the pitch, and decide whether it is better. You now know more than most of the people shouting.','Find the leg that is too short.','Change one thing. Look. Then the next.','Say what it costs.','Doing nothing is also a decision.')]
S[k]=[
 h1('Change the match','Small changes can help')+idea('',['The table wobbles.','You don’t need a new table.'],A.wobble),
 idea('A few steps back',['The 5 can’t find a pass.','The 6 comes closer. Now it works.'],board('cmmat','Bring the 6 back'),'Find the real problem first.'),
 idea('Wait a moment',['Turn the tap a little.','Then wait.'],A.shower),
 idea('Three ways to help',['Their 7 is too fast.','Try each answer. See what it costs.'],explore('cmhelp'),'Change one thing. Then look.'),
 idea('England, 2022',['A defender went up front.','Spain had a new problem. Goal!'],board('cmeng','Move Bright')),
 idea('Three questions',['What is the score? How much time?','And what is the problem?'],drawn('change','Your 6 takes a few steps forward to stand closer to the 8 and the 10. It is the 60th minute.')),
 idea('Too many knobs',['Don’t change everything.','Sometimes, change nothing.'],A.panel),
 idea('Your turn',['You need one more attacker.','Who can come off?'],tap('cmtap'),'',last('A new player comes on. What was the problem?'))]

# ---------------------------------------------------------------- 5.5
k='review-it-honestly'; INFO[k]=('Review it honestly','A good decision can lose, and a bad one can win',A.TITLE5['review'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'The rent, on number 19',drop('Somebody you know has put the rent, the food and a birthday present on one lottery ticket. It <b>won</b>.','Everybody is delighted. It was still a terrible idea.'),A.ticket),
       col(2,'The post',ps('Two of you against one defender. You wait, you draw him to you, and you pass at the perfect moment. Then the ball <b>hits the post</b>. It was still a very good idea.'),board('rvgood','Go at him')))
 +trio(('The decision','is what you chose, with what you knew.'),('The result','is what happened next, with some luck in it.'),('A review','is keeping those two apart, long enough to learn something.'))
 +band('Judge the decision before you look at the score.'),

 pair(col(3,'“I always knew!”',ps('No, you didn’t. You thought it was the gardener. But now that you have seen the end, it feels as if it had been <b>obvious</b>.'),A.butler),
      col(4,'“He was completely free!”',ps('On the replay, from the roof of the stadium, he was. Now look at what the 6 could see, with an opponent arriving.'),explore('rvknow')),'You have seen the end of the film')
 +wide('So ask what they knew at the time. If a better choice was possible with that, there is something to learn. If it wasn’t, there is only something to be sad about.')
 +band('Ask what they knew then, not what you know now.'),

 big(5,'Sixteenth, or fifth?',A.brighton,
  ps('In 2020–21, Brighton finished sixteenth, two places above the teams that went down. But by the <b>quality of the chances</b>, for and against them, they were about the fifth-best team in the league. The ball simply hadn’t gone in.'),
  ps('They kept their manager, <b>Graham Potter</b>, and carried on. The next season they finished ninth, which was the best place they had ever had. Results can hide a good team, though not for ever.'))
 +wide('They also had a young midfielder who was just starting to play more often. His name was Alexis Mac Allister. You have already met him in “The third man”.')
 +band('Ask whether you would do it again.'),

 two('Four boxes',ps('Put every big decision of the match into one of these. The two <b>dangerous</b> boxes are the ones where the decision and the result don’t agree.'),ps('People repeat bad ideas that worked, and give up good ideas that didn’t. If you can stop yourself doing that, you are already ahead of a lot of football clubs.'))
 +table('Sort them honestly',('','It worked','It didn’t work'),('A good decision','Enjoy it, and do it again','<b>Do it again anyway</b>'),('A bad decision','<b>Say thank you, and stop</b>','Change it. That is the easy box'))
 +table('Five questions for Monday',('Ask','And not'),('What did we want to happen?','Who was to blame?'),('Did it happen, and how often?','Did we win?'),('What did we know at the time?','What do we know now?'),('Would we do it again, ten times?','Did it work that once?'),('What is the one thing we will practise?','What are the nineteen things?'))
 +band('Praise good decisions, even the ones that lost.'),

 pair(col(7,'“We won, so we were right”',ps('A clock that has stopped is right twice a day. That isn’t a reason to <b>buy it</b>.'),A.clock,rule('Winning is lovely. It isn’t proof.')),
      col(8,'Your turn',ps('Four decisions. Three of them worked, and one didn’t. Which one do you want to see again next week?'),tap('rvtap')))
 +end('Straight after the next match, before you read anything, write down one good decision that failed and one bad decision that worked. It is surprisingly hard. When you can do it for your own team, after a defeat, you are thinking like a manager.','Judge the decision before the score.','What did they know then?','Would you do it again, ten times?','Winning isn’t proof.')]
S[k]=[
 h1('Review it honestly','Was it a good idea?')+idea('',['He put the rent on one ticket. It won.','It was still a bad idea.'],A.ticket),
 idea('It hit the post',['A good pass and a good shot.','No goal. Still a good idea.'],board('rvgood','Go at him'),'First the decision. Then the score.'),
 idea('“I always knew!”',['No, you didn’t.','It is easy when you know the end.'],A.butler),
 idea('What could the 6 see?',['On the replay, it is easy.','On the pitch, it isn’t.'],explore('rvknow'),'What did they know then?'),
 idea('Brighton, 2021',['They finished sixteenth. But they made good chances.','Next year they were ninth.'],A.brighton),
 idea('Four boxes',['Green is a good decision.','Good ones can lose. Do them again.'],drawn('review','A square with four boxes. Good decisions that won and lost are green. Bad decisions that won and lost are pale.')),
 idea('A stopped clock',['It is right twice a day.','It is still broken.'],A.clock,'Winning isn’t proof.'),
 idea('Your turn',['Four decisions. Which one was the best?','Don’t look only at the result.'],tap('rvtap'),'',last('Find one good idea that failed. Now you think like a manager.'))]
