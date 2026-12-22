"""Level 3, fourteen lessons. Written twice, like level1.py: N[...] is the notes, S[...] the easy-read slides.
The number given to each idea (1, 2, 3...) is its slide, so the switch lands on the same idea."""
import art3 as A
from level1 import board, explore, tap, drag, drop, wide, table, band, h1
from notes import pair, col, ps, rule, trio, big, end, title
from slides import idea, end as last
N,S,INFO={}, {}, {}
drawn=lambda k,alt: f'<figure><svg viewBox="0 0 230 120" role="img" aria-label="{alt}">{A.TITLE3[k]}</svg></figure>'

# ---------------------------------------------------------------- 3.1
k='the-spare-player'; INFO[k]=('The spare player','How to start an attack with somebody standing in front of you',A.TITLE3['spare'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'One hammer, three holes',drop('You hit one mole, and two others pop up. You are not slow. There are simply <b>more moles than hammers</b>.'),A.moles),
       col(2,'One striker, two centre-backs',ps('Your goalkeeper has the ball and their striker runs at you. Pass to whoever the striker didn’t choose.','It only looks like courage. It is mostly <b>counting</b>.'),board('spare1','Send the striker')))
 +trio(('The first line','is the front row of opponents who press you.'),('The spare player','is the one left over when you have one more than they do.'),('Building up','is getting from your own goal to midfield with passes.'))
 +band('Count the pressers. Then have one more.'),

 pair(col(3,'Is everybody in the picture?',ps('You count four people. There are five of you, because somebody is <b>holding the camera</b>.','Teams forget somebody too. The goalkeeper has feet.'),A.camera),
      col(4,'And if they send two?',ps('Now it is two against two, and nobody is spare. So somebody has to come and help.','Here the 6 drops in between the centre-backs.'),board('spare2','Bring the 6')),'One more than they expected')
 +wide('The spare player is a present. Don’t just hold it. Walk forward until somebody has to leave their own player to stop you.')
 +band('When you are spare, go forward.'),

 big(5,'A tactic with a surname',A.lavolpe,
  ps('At the 2006 World Cup, Mexico went out in the round of 16. But their defenders came out with the ball so calmly that <b>Pep Guardiola</b>, not yet a coach, wrote an article in praise of it.'),
  ps('A midfielder drops in, the centre-backs move apart and the full-backs go up. In Spanish it is the <i>salida lavolpiana</i>, after Mexico’s coach, <b>Ricardo La Volpe</b>. Guardiola’s Barcelona made it famous.'))
 +band('Make the back wider, and the front row has further to run.'),

 big(6,'Two are pressing. Who helps?',explore('spareways'),
  ps('All three give you a spare player. The difference is who you <b>borrow</b>, and what they stop doing.'),
  ps('If you need five at the back to beat two pressers, there will be nobody to pass to when you get out.'))
 +table('How many do you need?',('They press with','You need','For example'),('One','Two','Both centre-backs'),('Two','Three','A midfielder or a full-back joins in'),('Three','Four','The goalkeeper plays too'))
 +band('Borrow as few as you can.'),

 pair(col(7,'“Just get rid of it!”',ps('Sometimes that is right. But the ball usually comes straight back, and you start again, a bit more tired.','Playing out has a price too. Lose it here, and they are <b>twenty metres from goal</b>.'),A.hoof,rule('Pass out when somebody is spare. If nobody is, go long.')),
      col(8,'Your turn',ps('Three of them are pressing, and you are the 4. Who did they forget?'),tap('spare3')))
 +end('At the next goal kick, count the opponents near the penalty area. Then count the team with the ball, and don’t forget the goalkeeper. If there is one more, find that player before the pass is played. You will feel like a coach.','Count the pressers, and have one more.','The goalkeeper counts.','When you are spare, go forward.','If nobody is spare, go long.')]
S[k]=[
 h1('The spare player','Have one more than they do')+idea('',['One hammer. Three holes.','You can’t hit them all.'],A.moles),
 idea('One striker, two defenders',['The striker runs at one.','Pass to the other one.'],board('spare1','Send the striker'),'Count the pressers. Then have one more.'),
 idea('You forgot somebody',['Who is holding the camera?','Teams forget their goalkeeper too.'],A.camera),
 idea('Two strikers come',['The 6 comes back to help.','Now you are three against two.'],board('spare2','Bring the 6'),'When you are spare, go forward.'),
 idea('Mexico, 2006',['Their midfielder dropped in to help.','Pep Guardiola loved it.'],A.lavolpe),
 idea('Who can help?',['Try all three ways.','See who you have to borrow.'],explore('spareways')),
 idea('Just kick it?',['The ball often comes straight back.','Pass if somebody is free.'],A.hoof,'If nobody is spare, go long.'),
 idea('Your turn',['Three players press you.','Who is free?'],tap('spare3'),'',last('At a goal kick, count both teams. Who has one more?'))]

# ---------------------------------------------------------------- 3.2
k='through-around-or-over'; INFO[k]=('Through, around or over','They can’t close every road at once',A.TITLE3['routes'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'There is cake',drop('It is on the other side of the party. You could push through forty people, saying sorry the whole way.','Or you could look first, and notice that <b>nobody is standing by the wall</b>.'),A.party),
       col(2,'There is a midfielder',ps('The opponents stand between you and the player you want. Before you choose a pass, look at where they <b>aren’t</b>.'),board('through','Make them move')))
 +trio(('Through','is between them. It is the shortest way, and the riskiest.'),('Around','is down the wings. It is safer, and it takes longer.'),('Over','is a long ball, when they have all come forward.'))
 +band('Don’t choose a road. Look for the open one.'),

 pair(col(3,'The dog can’t be everywhere',ps('A good postman doesn’t fight the dog. If it is sitting at the gate, it <b>isn’t</b> at the window.'),A.postman),
      col(4,'Nor can they',ps('Close the middle, and you leave the wings. Close the wings, and you open the middle. Push everybody up, and there is a field behind you.'),explore('routes')),'Every guard leaves something')
 +wide('So a press isn’t only a problem. It is also a map of where the space is.')
 +band('Where they are tells you where they aren’t.'),

 big(5,'The goalkeeper’s assist',A.ederson,
  ps('August 2018, Manchester City against Huddersfield. Huddersfield are brave. They press high, player for player, even at goal kicks, so City can’t pass out short.'),
  ps('<b>Ederson</b> looks up and sees a very large field with Sergio Agüero in it. One kick, and Agüero is alone. He chips the goalkeeper. City win 6–1.'))
 +wide('After that goal, Huddersfield dropped back. One long pass had changed how the whole team defended, and that made the short passes easier.')
 +band('Go over once, and they stop pushing up.'),

 pair(col(6,'Pass to move them',ps('If every road is closed, pass sideways and back again. You aren’t trying to get anywhere. You want <b>one of them to take a step</b>.'),A.TITLE3['routes'].join(('<figure><svg viewBox="0 0 230 120" role="img" aria-label="Three opponents stand in a row in front of the 5. One arrow goes round each end of the row.">','</svg></figure>'))),
      col(6,'Then go at once',ps('The road is open for about two seconds. If the 5 takes four touches to admire it, it will be closed again.')+rule('First move them. Then beat them.'),''))
 +table('Which road is open?',('If they','Go','Watch out for'),('Stand close together','Around','A slow pass to the touchline, where you can be trapped'),('Spread out','Through','Losing it in the middle, with nobody behind you'),('Push right up','Over','Giving the ball away for nothing, if nobody runs'))
 +band('Every road has a price. Look at that too.'),

 pair(col(7,'“We play football here”',ps('Some teams pass short because it is who they are. Fine, until five people are standing in the way.','A long pass isn’t bad football. A long pass <b>to nobody</b> is.'),A.stubborn,rule('The right pass is the one they left open.')),
      col(8,'Your turn',ps('Your goalkeeper has the ball. Look at the opponents first. Which road have they left?'),tap('pickroute')))
 +end('When a goalkeeper has the ball, look at the opponents, not at the ball. Say “through”, “around” or “over” before the kick. You will be wrong at first. After half an hour you will start being annoyed with the goalkeeper instead.','Look for the open road.','Where they are tells you where they aren’t.','Move them first, then beat them.','Go over once, and they stop pushing up.')]
S[k]=[
 h1('Through, around or over','Find the open road')+idea('',['Lots of people are in the way.','Walk round them.'],A.party),
 idea('Look for the hole',['They move to press you.','That opens a hole. Pass through it.'],board('through','Make them move'),'Look for the open road.'),
 idea('One dog, one house',['The dog is at the gate.','So it isn’t at the window.'],A.postman),
 idea('Three ways past',['Try all three.','See what they leave open.'],explore('routes'),'Where they are tells you where they aren’t.'),
 idea('Ederson, 2018',['Everybody came forward to press.','He kicked it over them. Goal!'],A.ederson),
 idea('Move them first',['Pass to one side.','They follow. Then go the other way.'],drawn('routes','Three opponents stand in a row. One arrow goes round each end of the row.'),'First move them. Then beat them.'),
 idea('Not always the same pass',['Five players block the 6.','The 3 is all alone. Look!'],A.stubborn),
 idea('Your turn',['The goalkeeper has the ball.','Which road is open?'],tap('pickroute'),'',last('Before a goal kick, say it: through, around or over?'))]

# ---------------------------------------------------------------- 3.3
k='between-the-lines'; INFO[k]=('Between the lines','The most valuable grass on the pitch, and how to be on it at the right time',A.TITLE3['between'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Next to a lorry',drop('There is a place beside every lorry where the driver can’t see you. If you are in a car, get out of it quickly.','If you are a <b>number 10</b>, move in.'),A.lorry),
       col(2,'Behind a midfielder',ps('A midfielder watches the ball. Stand behind them, and they can watch you or the ball, but not both.'),board('pocket','Hide the 10')))
 +trio(('A line','is a row of opponents, such as their midfield.'),('Between the lines','is the grass behind their midfield and in front of their defence.'),('A line-breaking pass','goes past a whole row at once.'))
 +band('Stand where they can’t see you and the ball at the same time.'),

 pair(col(3,'“Surprise!”',ps('A surprise party depends on one thing. Jump out <b>too early</b>, and you are a person standing behind a sofa.'),A.surprise),
      col(4,'The same with a pass',ps('If you are already waiting there, somebody comes to keep you company. Arrive <b>when the passer looks up</b>.'),explore('timing3')),'Don’t live there. Arrive there')
 +wide('Good players aren’t in the space. They are next to it, looking uninterested, and then suddenly they are in it.')
 +band('Arrive with the ball, not before it.'),

 big(5,'Away, and back again',A.vini,
  ps('Bayern Munich against Real Madrid, the semi-final in 2024. <b>Vinícius Júnior</b> comes towards midfield as if he wants the ball. Kim Min-jae, the centre-back, goes with him.'),
  ps('That was the idea. Vinícius turns and runs into the space Kim has just left, and <b>Toni Kroos</b> has already passed it there. 1–0. Bayern’s coach said Kim had moved too early.'))
 +wide('It is the same strip of grass, used as a trick. If they follow you out, there is space behind them. If they don’t, turn and run at them.')
 +band('Whichever they choose, be glad.'),

 pair(col(6,'Get your body ready',ps('Stand <b>half turned</b>, with one shoulder to each goal. You can see the ball and the defence, and one touch takes you forward.'),drawn('between','The 6 passes between two opponents to the 10, who stands behind them and in front of two defenders.')),
      col(6,'And if it isn’t on?',ps('Then go away again, and come back in ten seconds. Most of these runs get no pass at all.','They still give a midfielder something to worry about.'),rule('Turn if you can. If you can’t, one touch and away.')))
 +table('What it gives and what it costs',('','What you get','What you pay'),('You turn','You are running at their defence','Nearly nothing. This is the dream'),('You are caught','A free kick, perhaps','They have the ball in the middle, and your team is spread out'))
 +band('Look over your shoulder before the ball comes.'),

 pair(col(7,'“Stay in the pocket!”',ps('It sounds clever. But a player who stands in the space for ten minutes becomes <b>furniture</b>, and somebody will simply stand next to it.'),A.statue,rule('A space is only empty until you have been in it for a while.')),
      col(8,'Your turn',ps('Drag the 10 to a place behind their midfield, where the 6 can still find them.'),drag('halfspace')))
 +end('Pick a number 10 and watch their head, not the ball. They look over a shoulder, drift a few steps and look again. Then the ball comes and they are free, and the commentator says “how did he get so much space?” You will know.','Stand where they can’t see you and the ball.','Arrive with the ball, not before it.','Stand half turned.','If they follow you, use the space behind them.')]
S[k]=[
 h1('Between the lines','Behind midfield, in front of defence')+idea('',['The driver can’t see the car.','It is in a hidden place.'],A.lorry),
 idea('Hide behind a midfielder',['They look at the ball.','So they can’t see the 10.'],board('pocket','Hide the 10'),'Stand where they can’t see you and the ball.'),
 idea('Not too early',['Jump out too early, and nobody is there.','Wait for the right moment.'],A.surprise),
 idea('When do you go?',['Try all three.','Which one works?'],explore('timing3'),'Arrive with the ball, not before it.'),
 idea('Vinícius, 2024',['He came back. The defender followed.','He ran into the space behind. Goal!'],A.vini),
 idea('Stand half turned',['Look at the ball and at their goal.','Then one touch takes you forward.'],drawn('between','The 6 passes between two opponents to the 10, who is behind them.')),
 idea('Keep moving',['Stand still, and somebody comes to mark you.'],A.statue),
 idea('Your turn',['Move the 10 behind their midfield.','Can the 6 still see you?'],drag('halfspace'),'',last('Watch a number 10. How often do they look around?'))]

# ---------------------------------------------------------------- 3.4
k='overload-and-switch'; INFO[k]=('Overload and switch','Make one side busy, then use the other one',A.TITLE3['switch'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'The other till',drop('Fifteen people are queueing at three tills. At the far end, a light comes on.','The people at the front can’t see it. The one who gets there first is the one who was <b>looking up</b>.'),A.tills),
       col(2,'The other wing',ps('You pass and pass on the left. They come across to help each other, because that is what good defenders do.','And then there is a lot of grass on the <b>right</b>.'),board('switch','Pull them over')))
 +trio(('An overload','is having more players than they do in one area.'),('A switch','is moving the ball to the other side, quickly.'),('The weak side','is the side where the ball isn’t.'))
 +band('Make a crowd here, to be free over there.'),

 pair(col(3,'A postcard from last week',ps('“Party on Friday!” it says. It is Sunday.','There was nothing wrong with the party. The news was <b>too slow</b>.'),A.postcard),
      col(4,'A pass from last week',ps('While the ball travels, they run. If it goes round the back with three touches each, they will be waiting when it arrives.'),explore('switches')),'It has to get there in time')
 +wide('A defender can run about seven metres in a second. A well-hit pass goes two or three times as fast. That difference is all you have, so don’t waste it.')
 +band('Switch fast, or don’t bother.'),

 big(5,'From full-back to full-back',A.robbo,
  ps('Liverpool against Manchester City, November 2019, thirteen minutes in. City are gathered round the ball on one side. <b>Trent Alexander-Arnold</b>, the right-back, hits it across the whole pitch.'),
  ps('<b>Andy Robertson</b>, the left-back, doesn’t have to slow down. He takes it with him and crosses, and Mo Salah heads it in. City’s players were still turning round.'))
 +wide('Two passes, about a hundred metres between them, and nobody in the middle touched the ball. Liverpool won 3–1.')
 +band('The ball crosses the pitch faster than any defender.'),

 pair(col(6,'When is it ready?',ps('Look at their <b>far full-back</b>. While they stand wide, wait. When they are in the middle of the pitch, helping, it is time.'),drawn('switch','Three teammates and four opponents are close together on the left. A long pass goes to the 7, alone on the right.')),
      col(6,'And who is there?',ps('A switch to an empty wing is just a throw-in for them. Somebody has to <b>stay out there</b>, bored, for as long as it takes.'),rule('No switch without a winger who waits.')))
 +table('Three ways to switch',('','What you get','What you pay'),('One long pass','It is there in two seconds','It is difficult, and it can be cut out'),('Two or three quick ones','Easier passes','One bad touch, and it is too late'),('Slowly, round the back','You keep the ball','Nothing has changed when it arrives'))
 +band('When their far full-back comes inside, go.'),

 pair(col(7,'Forty-one passes',ps('Keeping the ball in a corner feels like control. But the crowd is there <b>so that</b> you can leave it.','If you never switch, you have only made a small space smaller.'),A.stay,rule('The overload is the bait, not the meal.')),
      col(8,'Your turn',ps('You have the ball on the left, and most of them are here with you. Who gets it?'),tap('whenswitch')))
 +end('When a team passes in a corner, stop looking at the corner. Find the winger on the other side, and count to ten. If the ball gets there while the nearest defender is still running, sit up. Something is about to happen.','Make a crowd here, to be free over there.','Switch fast, or don’t bother.','Watch their far full-back.','Somebody has to wait on the other side.')]
S[k]=[
 h1('Overload and switch','Busy here, free there')+idea('',['Three tills have a long queue.','Look! One is empty.'],A.tills),
 idea('The other wing is empty',['They all come to the ball.','So pass to the other side.'],board('switch','Pull them over'),'Make a crowd here, to be free over there.'),
 idea('Too late',['The party was on Friday.','The postcard came on Sunday.'],A.postcard),
 idea('Fast or slow?',['Try all three.','Which one is too late?'],explore('switches'),'Switch fast, or don’t bother.'),
 idea('Liverpool, 2019',['A long pass from right to left.','One cross. One header. Goal!'],A.robbo),
 idea('When do you switch?',['Look at the defender on the far side.','Are they in the middle? Then go.'],drawn('switch','A long pass leaves a crowd on the left and goes to the 7, alone on the right.')),
 idea('Don’t stay in the crowd',['The 7 is waiting.','Look up!'],A.stay),
 idea('Your turn',['Many of them are on your side.','Who gets the ball?'],tap('whenswitch'),'',last('Find the winger without the ball. How much room do they have?'))]

# ---------------------------------------------------------------- 3.5
k='breaking-a-low-block'; INFO[k]=('Breaking a low block','What to do when eleven people are standing in front of their goal',A.TITLE3['block'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'A jar that won’t open',drop('You twist. You twist harder. You make a face. Then you try hot water, then a spoon, then your grandmother.','Twisting harder is still only <b>one idea</b>.'),A.jars),
       col(2,'A defence that won’t open',ps('They are twenty metres from goal, close together, and they don’t want the ball.','No way in works every time. So have <b>four</b>.'),explore('blockways')))
 +trio(('A low block','is a team waiting near its own goal, with everybody behind the ball.'),('Patience','is moving them again and again, until one is late.'),('Risk','is what you still need in the end. Somebody has to try something.'))
 +band('If it doesn’t work, don’t do it harder. Do it differently.'),

 pair(col(3,'Never poke a hedgehog',ps('Poke it, and you have a ball of needles. Sit down, look the other way, and out comes a <b>nose</b>.'),A.hedgehog),
      col(4,'Let them come out',ps('Pass backwards and they step up, because their coach has told them to. And behind them there is suddenly <b>grass</b>.'),board('lure','Go backwards')),'Make them want to come out')
 +wide('People groan when a team passes back from the edge of the area. Watch the defenders instead. If they step up, it worked.')
 +band('There is no space behind a low block, until it moves.'),

 big(5,'“Don’t shoot!”',A.kompany,
  ps('May 2019. Manchester City need to beat Leicester to stay ahead in the league. Leicester have defended well for seventy minutes. <b>Vincent Kompany</b>, a centre-back, has the ball a long way out.'),
  ps('His teammates tell him not to shoot. So does his coach. He has never scored from outside the area in the Premier League. He shoots. <b>1–0</b>, and six days later City are champions.'))
 +wide('Is it a good plan? As a habit, no. But a shot from there says “come out and stop me”. That time, nobody did.')
 +band('A threat from outside pulls defenders out.'),

 pair(col(6,'Find two against one',ps('They are strongest in the middle, so start on the <b>wings</b>. Put a winger and a full-back against one defender, and get to the goal line.'),drawn('block','The 10 stands in front of two rows of opponents. Two arrows go to the ends of the rows.')),
      col(6,'Or a quick one-two',ps('A pass into feet makes a centre-back step out. One touch away again, and somebody runs into the hole. You met this one as the <b>third man</b>.'),rule('One defender out of place is enough.')))
 +table('What it gives and what it costs',('','What you get','What you pay'),('Many players forward','Someone is free sooner or later','A lot of room behind you for a counter-attack'),('Waiting for the right moment','You keep the ball','The clock helps them, not you'))
 +band('Attack with many, but keep an eye on what is behind you.'),

 pair(col(7,'“Just put it in the box!”',ps('High balls towards three tall centre-backs are what a low block hopes for. They can head it away all night.','Cross when somebody is <b>arriving</b>, or when the defenders are moving.'),A.lump,rule('A cross is a pass. Who is it for?')),
      col(8,'Your turn',ps('You are the 10, outside the block. Where do you have one more than they do?'),tap('blocktap')))
 +end('When a team is stuck in front of a low block, count how many different things it tries in ten minutes. One thing, and it will probably end 0–0. Four, and somebody is going to be late for one of them.','Do it differently, not harder.','Go back to bring them out.','Look for two against one on the wing.','Keep an eye on what is behind you.')]
S[k]=[
 h1('Breaking a low block','They all stand near their goal')+idea('',['The jar won’t open.','Try another way.'],A.jars),
 idea('Four ways in',['Try them all.','None of them works every time.'],explore('blockways'),'Do it differently, not harder.'),
 idea('Poke a hedgehog?',['It rolls up into a ball.','Wait, and it comes out.'],A.hedgehog),
 idea('Go backwards',['They come out to press you.','Now there is space behind them.'],board('lure','Go backwards'),'There is no space behind them, until they move.'),
 idea('Kompany, 2019',['“Don’t shoot!” they said.','He did. 1–0!'],A.kompany),
 idea('Use the wings',['The middle is full.','Go wide, and make it two against one.'],drawn('block','Two arrows go round the ends of two rows of opponents.')),
 idea('Not just high balls',['Tall defenders like high balls.','Pass to somebody who is running.'],A.lump,'A cross is a pass. Who is it for?'),
 idea('Your turn',['Where do you have one more player?'],tap('blocktap'),'',last('Count the different things a team tries.'))]

# ---------------------------------------------------------------- 3.6
k='cutbacks-and-crosses'; INFO[k]=('Cutbacks and crosses','Why the best ball in front of goal often goes backwards',A.TITLE3['cut'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Pass the salt',drop('You can throw it. It might even work. But it has to miss the candles, and whoever catches it has about a second to be ready.','Or you can <b>slide it</b> along the table.'),A.salt),
       col(2,'Pass the ball',ps('A high cross has to get over everybody, and then somebody has to head it.','A cutback rolls along the ground to a player who is <b>facing the goal</b>.'),board('cutback','Get to the line')))
 +trio(('A cross','is a ball from the wing into the area.'),('A cutback','is pulled back from near the goal line.'),('The final ball','is the last pass before the shot.'))
 +band('A ball on the ground is easier to score from than one in the air.'),

 pair(col(3,'The tram brakes',ps('Everybody goes on travelling forward for a moment, whether they want to or not. Only one person had a hand on the <b>pole</b>.'),A.tram),
      col(4,'The defence brakes',ps('The winger gets to the line, and the defenders sprint towards their own goal. The ball goes the <b>other way</b>.','The 8 had simply stopped running. Which ball would you play?'),explore('deliver')),'Why nobody is marking the 8')
 +wide('It isn’t a clever pass. It works because defenders have to look at the ball, look at their goal, and run, and nobody can look behind them as well.')
 +band('When everybody runs forward, stop.'),

 big(5,'Five minutes in May',A.city3,
  ps('The last day of the 2021–22 season. Manchester City must win, and they are losing 2–0 to Aston Villa with a quarter of an hour left.'),
  ps('A cross, a cutback and a low ball to the far post. <b>Oleksandr Zinchenko</b> pulled the second one back to Rodri on the edge of the area. City won the league by one point.'))
 +wide('It was three different balls in, from both sides. If the defenders are waiting for one kind, send another.')
 +band('Mix them. A defence can’t wait for everything.'),

 pair(col(6,'Before you cross',ps('Look up <b>once</b>, before the last touch. Where are the defenders facing? Where is the space: in front of them, or behind?'),drawn('cut','The 7 is near the goal line and pulls the ball back to the 8, behind two defenders.')),
      col(6,'If you are in the middle',ps('Don’t all run to the same place. One to the near post, one to the far post, and one who <b>arrives late</b>.'),rule('Three runners, three different places.')))
 +table('Choose your ball',('','Good when','The price'),('High cross','You have somebody tall at the far post','Most of them are headed away'),('Low, across goal','Defenders are running back','It has to be hit perfectly'),('Cutback','You have reached the goal line','If it is cut out, they can counter-attack'))
 +band('Look up once, then choose.'),

 pair(col(7,'“Get it in the mixer!”',ps('In three Premier League seasons, about one cross in <b>fifty-one</b> led to a goal within six seconds.','So a cross isn’t useless. It just isn’t the reward for having no other ideas.'),A.odds,rule('Reach the goal line first, if you can.')),
      col(8,'Your turn',ps('You have reached the goal line, and everybody is running towards the goal. Who gets it?'),tap('finalball')))
 +end('When a winger gets near the goal line, don’t look at the winger. Look at the edge of the area. If somebody has stopped there, all alone, you know where the ball should go. Say it out loud, a second before it happens.','A ball on the ground is easier to score from.','When everybody runs forward, stop.','Three runners, three different places.','Mix your crosses.')]
S[k]=[
 h1('Cutbacks and crosses','The last pass before the shot')+idea('',['Throwing the salt is hard to catch.','Sliding it is easy.'],A.salt),
 idea('Pull the ball back',['Everybody runs to the goal.','The 8 stops, and is free.'],board('cutback','Get to the line'),'A ball on the ground is easier to score from.'),
 idea('The tram stops',['Everybody falls forward.','One person stands still.'],A.tram),
 idea('Four balls in',['Try them all.','Which one is easy to score from?'],explore('deliver'),'When everybody runs forward, stop.'),
 idea('City, 2022',['They were losing 2–0.','Three goals in about five minutes!'],A.city3),
 idea('Look up first',['Where do the defenders look?','Pass to the place behind them.'],drawn('cut','The 7 pulls the ball back to the 8, behind two defenders.')),
 idea('51 crosses, one goal',['Most crosses don’t work.','Get to the goal line first.'],A.odds),
 idea('Your turn',['You are on the goal line.','Who gets the ball?'],tap('finalball'),'',last('Look at the edge of the area. Is somebody alone there?'))]

# ---------------------------------------------------------------- 3.7
k='high-mid-or-low'; INFO[k]=('High, mid or low','Where a team chooses to start defending',A.TITLE3['height'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Where do you stop the salesman?',drop('At the gate, if you are quick and don’t mind running down the path in your slippers. At the door, like most people.','Or on the sofa, when he already has a <b>cup of tea</b>.'),A.salesman),
       col(2,'Where do you stop the attack?',ps('Near their goal, near the middle, or near your own. It is the same team in the same shape, only <b>moved</b>.'),explore('blocks')))
 +trio(('A high block','starts near their penalty area.'),('A mid block','waits near the halfway line.'),('A low block','waits near its own goal.'))
 +band('You can’t remove the space. You choose where to leave it.'),

 pair(col(3,'What gear is this hill?',ps('Nobody says “I am a third-gear person”. You look at the hill, and at your legs, and you <b>change</b>.'),A.gears),
      col(4,'What block is this match?',ps('Winning with ten minutes left? Drop. Losing? Go up. Is their striker very quick, or are your legs gone? Think again.'),drawn('height','Three players in a row move back from one line to the next, away from two opponents.')),'It isn’t a personality')
 +wide('Good teams use all three in the same match. They press a bad pass, wait when it’s calm, and drop when they have been beaten.')
 +band('Choose the height by the score, the clock and your legs.'),

 big(5,'The most beautiful defeat',A.inter,
  ps('Barcelona against Inter, April 2010, the second leg of the semi-final. Inter lead 3–1 from the first match. After 28 minutes Thiago Motta is sent off, and they have <b>ten players</b>.'),
  ps('So they stand in front of their goal for an hour. Barcelona have 73% of the ball and score once, six minutes from the end. Inter lose 1–0 and go to the final, which they win.'))
 +wide('José Mourinho called it the most beautiful defeat of his career. It cost them the ball, the match and a good deal of sleep. It gave them the trophy.')
 +band('A low block is fine, if a low score is what you need.'),

 '<div class="top" data-t="6"><h2>All of you, or none of you</h2><div class="two"><div>'+ps('Whatever the height, the block has to stay <b>short</b>. If the front goes up and the back stays at home, they have the whole living room in between.')+'</div><div>'+ps('So when you see one player decide to press on their own, look at the last row. If it hasn’t moved, it isn’t a high block. It is <b>one tired striker</b>.')+'</div></div></div>'
 +table('What it gives and what it costs',('','What you get','What you pay'),('High','You win the ball near their goal','A lot of space behind you, and tired legs'),('Mid','Something of everything','They can pass it at the back in peace'),('Low','Very little space behind you','They have the ball, and you are far from their goal'))
 +band('All of you go up, or none of you do.'),

 pair(col(7,'“They’re only defending”',ps('A low block looks frightened. But the further they come out, the more grass there is <b>behind them</b>.','Some teams aren’t hiding. They are waiting.'),A.cowards,rule('A low block needs somebody who can run.')),
      col(8,'Your turn',ps('You are one goal down with ten minutes left. They are passing it along the back. Where does your 9 start?'),drag('whichblock')))
 +end('At the next goal kick, find the defending team’s front player. Near the other penalty area, near the halfway line, or in their own half? Then look again after a goal. The block has often moved, and nobody on television has mentioned it.','You choose where to leave the space.','Choose by the score, the clock and your legs.','All of you go, or none of you do.','A low block needs somebody who can run.')]
S[k]=[
 h1('High, mid or low','Where do you start to defend?')+idea('',['Stop him at the gate.','Or at the door. Or on the sofa!'],A.salesman),
 idea('Three places to wait',['Try all three.','Where is the big space?'],explore('blocks'),'You choose where to leave the space.'),
 idea('Change gear',['A hill needs another gear.','So does a match.'],A.gears),
 idea('Go up, or drop back?',['You are losing: go up.','You are winning, and it is late: drop back.'],drawn('height','Three players in a row move back together.'),'Look at the score and the clock.'),
 idea('Inter, 2010',['They had ten players.','They stayed near their goal, and it worked.'],A.inter),
 idea('Go together',['If one goes up, everybody goes up.','If not, there is a big hole.'],board('stretched','Let them pass back'),'All of you go, or none of you do.'),
 idea('Are they scared?',['Maybe not.','There is lots of space to run into.'],A.cowards),
 idea('Your turn',['You are losing. Ten minutes left.','Where does the 9 start?'],drag('whichblock'),'',last('Find the front defender. How far up are they?'))]

# ---------------------------------------------------------------- 3.8
k='triggers-and-traps'; INFO[k]=('Triggers and traps','Pressing isn’t running. It is knowing when to',A.TITLE3['trap'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Grandmother’s footsteps',drop('One of you faces the wall and counts. The rest creep closer. The whole game is <b>when you move</b>.','Move while they are looking, and you go back to the start.'),A.footsteps),
       col(2,'Their back is turned',ps('A slow pass backwards. The centre-back has to turn round to fetch it, and for two seconds sees only their own goal.','<b>Now.</b> And all of you.'),board('trigger','Pass it back')))
 +trio(('A trigger','is the moment that tells the whole team to press.'),('A trap','is a pass you want them to play.'),('A cover shadow','is the area behind you that a pass can’t reach.'))
 +band('Wait together. Then go together.'),

 pair(col(3,'What a sheepdog knows',ps('It never bites a sheep. It runs in a curve and closes every way but one. The sheep think the pen was <b>their idea</b>.'),A.sheepdog),
      col(4,'What a striker knows',ps('The 9 runs in a curve too, so that one centre-back can’t pass to the other. The full-back looks free. That is <b>the pen</b>.'),board('trap','Leave the door open')),'Let them choose what you want')
 +wide('One runner can close two passes: run at one player, and keep the other one in your shadow.')
 +band('Don’t close every pass. Leave one, and wait beside it.'),

 big(5,'A nervous minute at Anfield',A.lfc,
  ps('Liverpool against Manchester City, January 2018. <b>Roberto Firmino</b> runs at John Stones. Stones doesn’t like it, and gives the ball to Nicolás Otamendi, who likes it even less.'),
  ps('By then two more red shirts have arrived. Otamendi loses it, and Liverpool score. They win 4–3, and end City’s unbeaten start to the league season.'))
 +wide('Jürgen Klopp’s team had a list: a loose ball, a pass backwards, a player facing the wrong way, a goal kick. When one of them came, nobody had to shout.')
 +band('Everybody knows the signal before the match starts.'),

 '<div class="top" data-t="6"><h2>What to wait for</h2><div class="two"><div>'+ps('A good trigger gives you <b>time</b>. While the ball rolls slowly, or somebody has to turn, you are covering ten metres for nothing.')+'</div><div>'+ps('And it has to be the same for everybody. If the 9 has seen it and the midfielders haven’t, there is a hole behind the 9 as big as a <b>car park</b>.')+'</div></div></div>'
 +table('Go or wait?',('','Go','Wait'),('The pass','Slow, backwards, or bouncing','Hard and flat, to feet'),('The player','Facing their own goal','Facing you, with their head up'),('The place','By the touchline','In the middle, with passes on both sides'),('Your teammates','Close behind you','Still getting back'))
 +wide('The touchline is a defender who never gets tired and never gets a yellow card.')
 +band('No trigger? Then stay where you are.'),

 pair(col(7,'“Look how hard they’re working!”',ps('A striker who chases everything gets applause, and nobody gets the ball. Three opponents can pass round one runner <b>all day</b>.'),A.lonely,rule('Pressing alone is just jogging.')),
      col(8,'Your turn',ps('Your team is waiting for a signal. Which of these four opponents is it?'),tap('taptrigger')))
 +end('When a defender gets a slow pass, shout “now!” before the pressing team moves. If they move with you, you have found their trigger. If only one of them moves, you have found out something about their week in training.','Wait together, then go together.','A slow pass backwards is a signal.','Leave one pass open, and wait beside it.','Pressing alone is just jogging.')]
S[k]=[
 h1('Triggers and traps','When to press')+idea('',['They are not looking.','Move now!'],A.footsteps),
 idea('A slow pass back',['The defender has to turn round.','Now everybody runs.'],board('trigger','Pass it back'),'Wait together. Then go together.'),
 idea('The sheepdog',['It closes every way but one.','The sheep go into the pen.'],A.sheepdog),
 idea('Leave one pass open',['They play it.','And you are waiting there.'],board('trap','Leave the door open'),'Leave one pass, and wait beside it.'),
 idea('Liverpool, 2018',['Firmino runs. Two more come.','City lose the ball.'],A.lfc),
 idea('Go or wait?',['Go when they are facing the wrong way.','Wait when their head is up.'],drawn('trap','Three teammates close in on an opponent next to the touchline.')),
 idea('Not on your own',['One runner. Three passers.','You will never get it.'],A.lonely,'Pressing alone is just jogging.'),
 idea('Your turn',['Which player is the signal?'],tap('taptrigger'),'',last('Shout “now!” when you see a slow pass back.'))]

# ---------------------------------------------------------------- 3.9
k='man-or-zone'; INFO[k]=('Player for player, or zones','Do you guard a person, or a place?',A.TITLE3['manzone'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'A school trip',drop('You can give every child an adult who follows them everywhere, even to the gift shop. Or you can put <b>one adult in each room</b>.','Both work. They go wrong in different ways.'),A.trip),
       col(2,'A back four',ps('Defenders have the same choice. Two attackers swap places, and somebody has to decide: do I go with <b>mine</b>, or stay in <b>my room</b>?'),explore('swap')))
 +trio(('Player for player','means you follow your opponent wherever they go.'),('Zonal','means you guard an area, and whoever is in it.'),('Passing on','means giving an attacker to the next defender.'))
 +band('Follow a person, or guard a place. Decide before kick-off.'),

 pair(col(3,'“Watch the one in the green hat”',ps('That is a good system, right up to the moment when they <b>swap hats</b>.'),A.hats),
      col(4,'“Watch the 9”',ps('Their 9 walks off towards midfield, and your 4 goes too, because that is the job.','Nobody is stupid here. The 9 is simply <b>taking the 4 for a walk</b>.'),board('follow','Follow the 9')),'How they will try to trick you')
 +wide('Attackers against player-for-player marking swap places and pull people about. Against zones, they stand on the borders, where two rooms meet.')
 +band('They will look for the weak spot in whichever you choose.'),

 big(5,'Everywhere, all night',A.atalanta,
  ps('The Europa League final, 2024. <b>Bayer Leverkusen</b> haven’t lost for 51 matches. <b>Atalanta</b> decide to mark them player for player all over the pitch, with one against one at the back.'),
  ps('Isak Hien, a centre-back, follows Florian Wirtz deep into Leverkusen’s half. It looks mad. Leverkusen can’t find a free player, Ademola Lookman scores three, and it finishes 3–0.'))
 +wide('It needs enormous legs, and nerves. If one of you is beaten, there is no one behind.')
 +band('Player for player is brave. Zones are patient.'),

 '<div class="top" data-t="6"><h2>Most teams do both</h2><div class="two"><div>'+ps('They guard zones, and when somebody comes into your room, you <b>stay close</b> until they leave it. Then you hand them over, with a word and a finger.')+'</div><div>'+ps('That word is the important part. A zone without talking is only four people standing on grass, each hoping it is <b>somebody else’s turn</b>.')+'</div></div></div>'
 +table('What it gives and what it costs',('','What you get','What you pay'),('Player for player','Everybody knows their job','You go where they want you to go'),('Zones','You keep your shape','Somebody can stand between two of you'),('Both','The best of each','A lot of talking, and a lot of practice'))
 +band('When you hand somebody over, say so.'),

 pair(col(7,'“He lost his man!”',ps('Perhaps he never had one. In a zone, the question isn’t who was closest to the scorer. It is <b>whose room</b> it was, and who should have said something.'),A.blame,rule('Before you blame somebody, ask what the plan was.')),
      col(8,'Your turn',ps('Now you are attacking, and they mark player for player. Your 9 has just taken a centre-back for a walk. Who gets the ball?'),tap('predict')))
 +end('When a striker walks towards midfield, look at the centre-back. If they follow all the way, it is player for player, and there is a hole behind them. If they stop after five metres and point, it is a zone. It takes three seconds to find out.','Follow a person, or guard a place.','Attackers will try to pull you away.','When you hand somebody over, say so.','Ask what the plan was before you blame anyone.')]
S[k]=[
 h1('Player for player, or zones','A person, or a place?')+idea('',['One adult for each child.','Or one adult in each room.'],A.trip),
 idea('Two attackers swap',['Do you follow yours?','Or do you stay? Try both.'],explore('swap'),'Follow a person, or guard a place.'),
 idea('Watch the green hat',['They swapped hats!','Now you watch the wrong one.'],A.hats),
 idea('Follow the 9?',['The 9 walks away. The 4 follows.','Now there is a hole.'],board('follow','Follow the 9'),'They will try to pull you away.'),
 idea('Atalanta, 2024',['Everybody had one player to follow.','It worked. They won 3–0.'],A.atalanta),
 idea('Many teams do both',['Guard your place.','Stay close when somebody comes in.'],drawn('manzone','On the left, two defenders stand next to two attackers. On the right, two defenders stand in two boxes.'),'When you hand somebody over, say so.'),
 idea('Whose player was it?',['Nobody said anything.','So nobody went.'],A.blame),
 idea('Your turn',['Your 9 took a defender away.','Who can run into the hole?'],tap('predict'),'',last('A striker walks back. Does the defender follow?'))]

# ---------------------------------------------------------------- 3.10
k='counter-press-or-drop'; INFO[k]=('Counter-press or drop','The three seconds after you lose the ball',A.TITLE3['six'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'The five-second rule',drop('You drop your toast. Everybody knows that if you pick it up quickly, it never happened.','Wait, and the <b>dog</b> has it. Then you need a new plan.'),A.toast),
       col(2,'The same rule for a ball',ps('The player who has just won it is looking down, and their teammates are still in the wrong places. So the nearest three go <b>straight at it</b>.'),board('counterpress','Lose the ball')))
 +trio(('Counter-pressing','is pressing in the first few seconds after you lose the ball.'),('Dropping','is running back to get behind the ball.'),('A transition','is the untidy moment when the ball changes teams.'))
 +band('They are never less ready than when they have just won it.'),

 pair(col(3,'The vase',ps('Is it within reach? Then grab it, and don’t think. Is it on the other side of the room? Then think about your <b>feet</b>.'),A.vases),
      col(4,'The midfielder',ps('Their midfielder has it, is facing your goal, and nobody is near. It is already on the floor.','Running at them now only means that they pass you. <b>Go home.</b>'),board('dropback','Lose the ball')),'When it is too late')
 +wide('The worst answer is half of each. If three of you press and seven of you run home, the hole in between belongs to them.')
 +band('Near the ball, go. Far from it, get back.'),

 big(5,'A goal you have met before',A.patri,
  ps('Barcelona against Wolfsburg, the 2023 final, just after half-time. Barcelona have a free kick, and it comes to nothing. Six of them are still on the left, close together.'),
  ps('So they win it back <b>at once</b>. The ball goes to Caroline Graham Hansen, and five teammates are already in the box. She passes low, and <b>Patri Guijarro</b> scores.'))
 +wide('In Level 2 this was a goal about movement. It is also a goal about losing the ball. Because they were close together, they could get it back.')
 +band('Stay close when you attack, and you are close when you lose it.'),

 '<div class="top" data-t="6"><h2>One second to decide</h2><div class="two"><div>'+ps('Nobody has time for a meeting. So you decide the rule in advance. At Guardiola’s Barcelona people talked of a <b>six-second</b> rule: hunt for a few seconds, and if you don’t have it by then, drop.')+'</div><div>'+ps('It isn’t only the ball you go for. One of you goes to the player. The others stand on the <b>short passes</b>, so that the only way out is a long, hopeful one.')+'</div></div></div>'
 +table('Go, or drop?',('Ask','Go','Drop'),('Is somebody within a few steps?','Yes','No'),('Which way are they facing?','Towards their own goal','Towards yours'),('Who is behind you?','Two or three teammates','Hardly anybody'))
 +table('What it gives and what it costs',('','What you get','What you pay'),('Counter-press','The ball, near their goal','If they get out, they are running at your defence'),('Drop','Your shape','They have the ball, and you start again'))
 +band('Decide the rule before the match, not during it.'),

 pair(col(7,'“Everybody after it!”',ps('Five players round one opponent looks like passion. It also means that somebody on the other side is <b>completely alone</b>, and one pass finds them.'),A.swarm,rule('Two or three hunt. The rest close the exits.')),
      col(8,'Your turn',ps('You have just lost the ball in midfield. One of your four should go to it. The others have different jobs.'),tap('decide')))
 +end('Next time a team loses the ball, don’t watch the ball. Count: one, two, three. Did the nearest players run towards it, or back? Do it five times. If it is always the same answer, that is a team with a plan.','The first seconds are the best ones.','Near the ball, go. Far from it, get back.','One to the ball, the others on the passes.','Never do half of each.')]
S[k]=[
 h1('Counter-press or drop','You lost the ball. What now?')+idea('',['Pick up your toast quickly.','Wait, and the dog has it.'],A.toast),
 idea('Go at once',['They have just won the ball.','They aren’t ready. Go!'],board('counterpress','Lose the ball'),'The first seconds are the best ones.'),
 idea('Can you reach it?',['Close: grab it.','Far away: step back.'],A.vases),
 idea('Too far away',['Nobody is near the ball.','So run back.'],board('dropback','Lose the ball'),'Near the ball, go. Far from it, get back.'),
 idea('Barcelona, 2023',['They lost the ball. They won it back.','Then they scored.'],A.patri),
 idea('One goes, others help',['One goes to the ball.','The others block the short passes.'],drawn('six','Three teammates run at an opponent who has the ball.')),
 idea('Not all of you',['Five go to the ball.','Somebody else is free!'],A.swarm),
 idea('Your turn',['Who should go to the ball?'],tap('decide'),'',last('When a team loses the ball, count to three. What do they do?'))]

# ---------------------------------------------------------------- 3.11
k='rest-defence'; INFO[k]=('Rest defence','The players who defend while you are attacking',A.TITLE3['rest'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Who’s watching the bags?',drop('The sea is lovely and everybody runs in. On the sand are six phones, three wallets and a car key.','Somebody has to sit there. It isn’t the best job, but it is why the others can <b>swim</b>.'),A.beach),
       col(2,'Who’s watching the 9?',ps('Your team is attacking, and seven of you are near their goal. Three stay behind, close to the one striker they have left up there.'),board('rest','Clear the cross')))
 +trio(('Rest defence','is the players who stay behind the ball while the others attack.'),('A counter-attack','is what they are there to stop.'),('One more','is how many you want: three against two, or two against one.'))
 +band('Defend while you are still attacking.'),

 pair(col(3,'The cat and the front door',ps('A cat is waiting for the moment when you open the door. If you are already <b>standing in the hall</b>, there isn’t one.'),A.hall),
      col(4,'Now take them away',ps('Here everybody has gone forward to help. It is the same attack and the same header out.'),board('caught','Clear the cross')),'Be in the way before it starts')
 +wide('The cross was no worse. The difference was made ten seconds earlier, by three people who didn’t go.')
 +band('It is too late to organise it after you lose the ball.'),

 big(5,'The space behind Lucy Bronze',A.bronze,
  ps('The 2023 World Cup final, England against Spain. After 29 minutes <b>Lucy Bronze</b>, England’s right-back, comes inside with the ball, into a crowd of Spanish midfielders, and loses it.'),
  ps('Spain look at the place she came from. It is empty. The ball goes there, Mariona Caldentey waits a moment, and <b>Olga Carmona</b> arrives and scores. It ends 1–0.'))
 +wide('Bronze is one of the best full-backs there has been, and coming inside is part of her game. The problem wasn’t that she went. Nobody was where she <b>had been</b>.')
 +band('If you leave your place, somebody has to be in it.'),

 '<div class="top" data-t="6"><h2>How many, and where?</h2><div class="two"><div>'+ps('Usually one more than they leave up front. If they leave two, keep three. But the number isn’t everything. Stand <b>close to them</b>, a little to the goal side, so that you get to the clearance first.')+'</div><div>'+ps('And keep somebody in the <b>middle</b>. The quickest way to your goal is straight, so make them go round.')+'</div></div></div>'
 +table('What it gives and what it costs',('Behind the ball','What you get','What you pay'),('Two','Eight can attack','One mistake, and they are through'),('Three','Usually enough, and you win many second balls','One attacker fewer'),('Five','You will sleep well','You won’t score much'))
 +band('One more than they leave up front, and close to them.'),

 pair(col(7,'“They’re just standing there”',ps('Two centre-backs on the halfway line, doing nothing. Now look at the opponent between them, who also can’t do anything.','That is a very <b>busy</b> nothing.'),A.idle,rule('If the counter-attack never starts, somebody did their job.')),
      col(8,'Your turn',ps('Your 6 couldn’t resist, and has gone into the penalty area. Drag them to where they are needed.'),drag('fixrest')))
 +end('When a team has a corner, don’t watch the corner. Look at the halfway line. Count the defenders there, and count the attackers. If it is the same number, hold on to your chair.','Defend while you are attacking.','One more than they leave up front.','Stand close to them, and in the middle.','If you leave your place, somebody fills it.')]
S[k]=[
 h1('Rest defence','Some stay back while others attack')+idea('',['Everybody swims.','One of you watches the bags.'],A.beach),
 idea('Three stay back',['Seven attack. Three stay.','They win the ball again.'],board('rest','Clear the cross'),'Defend while you are still attacking.'),
 idea('The cat wants to go out',['You are already in the way.','So it can’t.'],A.hall),
 idea('Everybody went forward',['Only one player is at home.','Oh no.'],board('caught','Clear the cross')),
 idea('Spain’s goal, 2023',['Bronze left her place, and lost the ball.','Spain ran into the space.'],A.bronze,'If you leave your place, somebody has to fill it.'),
 idea('How many stay?',['They leave two. You keep three.','Stand close to them.'],drawn('rest','Three players stay behind, near one opponent, while five attack.')),
 idea('Are they lazy?',['No. They stop the counter-attack before it starts.'],A.idle),
 idea('Your turn',['The 6 went too far.','Move the 6 back to a good place.'],drag('fixrest'),'',last('At a corner, look at the halfway line. Who is there?'))]

# ---------------------------------------------------------------- 3.12
k='the-counter-attack'; INFO[k]=('The counter-attack','Go while their house is empty',A.TITLE3['counter'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Low tide',drop('For an hour you can walk to the island. The path is dry and the sun is out, and there is no need to run.','There is no need to stop for a <b>picnic</b> either. The sea is coming back.'),A.tide),
       col(2,'Low defence',ps('When they attack, they leave their places. When they lose the ball, those places are empty, for about <b>ten seconds</b>.'),board('counter','Win the ball')))
 +trio(('A counter-attack','is going forward quickly after winning the ball, before they are organised.'),('The first pass','gets you out of the crowd.'),('A decoy run','takes a defender away without needing the ball.'))
 +band('They are open because they were attacking. Go before they close.'),

 pair(col(3,'The stick you didn’t throw',ps('You swing your arm. The dog sprints thirty metres after nothing at all. It isn’t kind, but you do have the garden <b>to yourself</b>.'),A.stick),
      col(4,'The run that didn’t get the ball',ps('Lukaku runs inside. A defender goes with him, because you can’t ignore Lukaku. So the right wing is <b>empty</b>.'),A.decoy),'Run without the ball')
 +wide('In a counter-attack, everybody who runs is asking a defender a question. The ball only has to go to the one who gets no answer.')
 +band('Run wide of each other, so that one defender can’t watch two of you.'),

 big(5,'Twelve seconds in Rostov',board('belgium','Catch the corner'),
  ps('Belgium against Japan at the 2018 World Cup. It is 2–2 in the fourth added minute, and Japan have a corner. They send players forward to win it. <b>Thibaut Courtois</b> catches it.'),
  ps('Watch what everybody does. <b>De Bruyne</b> runs with the ball, Lukaku runs without it, twice, and Chadli has sprinted almost the whole length of the pitch. Extra time never came.'),'Play it a step at a time. The positions are placed by eye.')
 +band('First pass forward, then run, then choose.'),

 '<div class="top" data-t="6"><h2>What the first pass is for</h2><div class="two"><div>'+ps('You have just won the ball, so you are standing in a <b>crowd</b>. The first pass gets it out, forward if you can, to somebody who is able to turn.')+'</div><div>'+ps('After that, carry it <b>straight at them</b>. As long as you don’t pass, the defenders have to go backwards and guess. Pass when one of them comes.')+'</div></div></div>'
 +table('Go, or keep it?',('Look at','Go','Keep it'),('Numbers','Three against three, or better','One against four'),('The first pass','Somebody is free ahead of you','Everybody is behind you'),('The match','You need a goal','You lead, and everybody is tired'))
 +table('What it gives and what it costs',('','What you get','What you pay'),('A quick attack','A defence out of its places','If it fails, you are the ones who are spread out'))
 +band('Get out of the crowd first. Then run at them.'),

 pair(col(7,'“Go, go, go!”',ps('The crowd stands up, and one player runs at six. It would be more use to <b>stop</b>, wait for the others and keep the ball.','A counter-attack is a chance, not an order.'),A.brake,rule('If they are home already, don’t knock.')),
      col(8,'Your turn',ps('You have just won it. Where does the first pass go?'),tap('firstpass')))
 +end('When a team wins the ball, look up the pitch at once and count: attackers against defenders. You have about two seconds. If it is even, stay on your feet. If it is one against five, and they go anyway, you may sigh.','Go before they close.','First pass out of the crowd.','Run wide of each other.','If it isn’t on, keep the ball.')]
S[k]=[
 h1('The counter-attack','Go before they get back')+idea('',['The path is dry now.','Go before the sea comes back.'],A.tide),
 idea('Their places are empty',['They were attacking. You win the ball.','Go fast!'],board('counter','Win the ball'),'Go before they close.'),
 idea('There was no stick',['The dog ran anyway.','It was a trick.'],A.stick),
 idea('Lukaku is the trick',['A defender follows him.','Now Meunier is free.'],A.decoy),
 idea('Belgium, 2018',['Japan had a corner.','A few seconds later, Belgium scored.'],board('belgium','Catch the corner'),'First pass forward, then run.'),
 idea('Run at them',['Get out of the crowd first.','Then run straight at them.'],drawn('counter','The 8 runs at two defenders. Two teammates run wide on each side.')),
 idea('Not always',['One of you. Six of them.','Slow down, and keep the ball.'],A.brake),
 idea('Your turn',['You won the ball.','Who gets the first pass?'],tap('firstpass'),'',last('When a team wins the ball, count: how many against how many?'))]

# ---------------------------------------------------------------- 3.13
k='attacking-set-plays'; INFO[k]=('Attacking set plays','A free chance to do exactly what you practised',A.TITLE3['corner'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'The break',drop('Fifteen balls in a triangle are easy to keep an eye on. Then somebody hits them.','Now keep an eye on <b>all of them</b>.'),A.snooker),
       col(2,'The corner',ps('Four of you stand close together, so nobody can tell who is going where. As the ball comes, you <b>burst</b>.','Four runs, and one of them is the real one.'),board('bunch','Take the corner')))
 +trio(('A set play','is a corner, a free kick or a throw-in. The ball is still, and you have time.'),('A routine','is a plan everybody has practised.'),('A screen','is standing in a defender’s way, so that a teammate gets free.'))
 +band('Three of the runs are for show.'),

 pair(col(3,'The pram in the aisle',ps('Your little brother is after you. There is a pram in the way. It isn’t doing anything. It is just <b>there</b>.'),A.pram),
      col(4,'The 5 in the area',ps('The 5 isn’t doing anything either. But the 4’s marker has to go round, and that takes <b>one second</b>.'),board('screen','Start the run')),'Somebody in the way')
 +wide('Careful, though. You may stand where you are already standing. Step into somebody’s path, or hold them, and it is a free kick to the other team.')
 +band('One second is a lot in a penalty area.'),

 big(5,'The love train',A.train,
  ps('At the 2018 World Cup, England lined up at corners one behind another, like people <b>queueing for a bus</b>. That was also its name in training. Fans called it the love train.'),
  ps('England scored twelve goals in that tournament, and nine came from set plays. Against Tunisia, deep in added time, Harry Maguire headed one on and <b>Harry Kane</b> finished it.'))
 +wide('Their manager, Gareth Southgate, had studied basketball and American football to see how players get free in a crowd. Good ideas don’t mind which sport they work in.')
 +band('Stand together, so that nobody can mark you one by one.'),

 '<div class="top" data-t="6"><h2>It isn’t only corners</h2><div class="two"><div>'+ps('In 2022–23, about <b>four in a hundred</b> crossed corners in the Premier League led to a goal. It doesn’t sound like much, until you remember that you get five or so in a match.')+'</div><div>'+ps('In 2025–26, Arsenal scored <b>nineteen</b> goals from corners, a Premier League record. The old one was sixteen. That is what practice looks like.')+'</div></div></div>'
 +table('Three free chances',('','What helps','The price'),('Corner','A good kicker, and runs that don’t all go the same way','Your tall defenders are up there. Who is at home?'),('Free kick from the side','Offside still counts, so time the run','One runner too early spoils it'),('Long throw','You can’t be offside from a throw-in','You need somebody who can really throw'))
 +band('Always leave somebody at home.'),

 pair(col(7,'“Just swing it in”',ps('You can, and once in a while a head gets in the way. But this is the only time in a match when <b>nobody is disturbing you</b>.','So it would be a pity to improvise.'),A.sketch,rule('Know your run before the ball is kicked.')),
      col(8,'Your turn',ps('It is a corner, and the 4 is your best header. Which teammate is there to set the 4 free?'),tap('findscreen')))
 +end('Before the next corner, don’t look at the kicker. Find a player who is standing suspiciously still, close to a defender. Then watch what that defender does when the ball comes. You will start to see screens everywhere, even in supermarkets.','Stand together, then burst.','A screen buys one second.','Know your run before the kick.','Leave somebody at home.')]
S[k]=[
 h1('Attacking set plays','Corners, free kicks and throw-ins')+idea('',['Balls in a triangle are easy to watch.','Now they go everywhere!'],A.snooker),
 idea('Four runs',['Four players stand together.','Then they all run. One is free.'],board('bunch','Take the corner'),'Stand together, then burst.'),
 idea('Something is in the way',['The pram stops your brother.','You get away.'],A.pram),
 idea('The 5 is in the way',['The defender has to go round.','The 4 gets free.'],board('screen','Start the run'),'One second is enough.'),
 idea('England, 2018',['They stood in a line.','They scored nine goals from set plays.'],A.train),
 idea('Leave somebody at home',['Your tall defenders go up.','Who is watching your goal?'],drawn('corner','The 7 takes a corner. The 4 runs towards the ball while the 5 stands beside a defender.')),
 idea('Practise it',['Nobody disturbs you at a corner.','So have a plan.'],A.sketch),
 idea('Your turn',['Who helps the 4 to get free?'],tap('findscreen'),'',last('At a corner, find somebody who stands very still.'))]

# ---------------------------------------------------------------- 3.14
k='defending-set-plays'; INFO[k]=('Defending set plays','Eleven people, one box, and something always left open',A.TITLE3['box'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'The roof is leaking',drop('Put a bucket under each of the big leaks, and let somebody go round with a mop.','You don’t have a bucket for every drop. So first find out <b>where it pours</b>.'),A.buckets),
       col(2,'Here comes a corner',ps('It pours right in front of goal, so most of you guard <b>places</b> there. Then two of you look after <b>people</b>: their best headers.'),board('hybrid','Take the corner')))
 +trio(('Zonal','means you guard a place and attack the ball when it comes.'),('Player for player','means you stay with one opponent.'),('A hybrid','is both at once, and it is what most teams do.'))
 +band('Guard the best places and the best headers.'),

 pair(col(3,'The second shake',ps('You shake the bottle, and nothing comes. You relax. You shake it <b>once more</b>.'),A.ketchup),
      col(4,'The second ball',ps('The first header goes out, and everybody breathes. But the ball is only twenty metres away, and it is coming <b>back</b>.'),board('second','Head it away')),'It isn’t over')
 +wide('Run out together. You get close to the ball, and any attacker who doesn’t come with you may be offside.')
 +band('Clear it, then get out. All of you.'),

 big(5,'The second try at Wembley',A.kelly,
  ps('The final of Euro 2022, England against Germany, 1–1 in extra time. <b>Lauren Hemp</b> takes a corner in the 110th minute. Lucy Bronze gets a touch, and it drops in front of goal.'),
  ps('<b>Chloe Kelly</b> tries to poke it in, and it’s saved. It is still there, so she tries again. England are European champions, in front of 87,192 people.'))
 +wide('Germany had defended the first ball, and the second one as well. It was the third that did it.')
 +band('The ball is dangerous until it is far away.'),

 '<div class="top" data-t="6"><h2>What will you leave open?</h2><div class="two"><div>'+ps('FIFA studied the corners at the 2022 World Cup. Guarding places and guarding people worked <b>equally well</b>, and most teams mixed them.')+'</div><div>'+ps('So the question isn’t which is right. It is what you are leaving open, and whether they have <b>noticed</b>.')+'</div></div></div>'
 +table('Something is always open',('If you','You are strong','And open'),('Guard places','In front of goal','To somebody who runs in and jumps'),('Guard people','Against their best headers','To screens, and to being pulled away'),('Put players on the posts','On the goal line','In front of goal, where you have fewer'),('Leave nobody up front','In your own area','To another attack, because nobody chases the clearance'))
 +band('Choose what to leave open, before they choose it for you.'),

 pair(col(7,'“Put a man on the post!”',ps('He might clear one off the line in a season. He also isn’t anywhere else.','At that World Cup, only <b>five teams</b> did it.'),A.post,rule('Every player you put somewhere is missing somewhere else.')),
      col(8,'Your turn',ps('A corner is coming. One of their players has been forgotten. Drag the 3 to where they are needed.'),drag('fixbox')))
 +end('At the next corner, look at the defenders’ eyes. The ones watching the ball are guarding a place. The ones watching a person are guarding a person. Then find the attacker nobody is looking at.','Guard the best places and the best headers.','Clear it, then get out together.','The ball is dangerous until it is far away.','Something is always open. Know what.')]
S[k]=[
 h1('Defending set plays','You can’t guard everything')+idea('',['Put buckets under the big leaks.','Use a mop for the rest.'],A.buckets),
 idea('Defend a corner',['Some guard a place.','Some guard a person.'],board('hybrid','Take the corner'),'Guard the best places and the best headers.'),
 idea('The second shake',['First, nothing comes out.','Then everything does!'],A.ketchup),
 idea('The second ball',['You head it away.','Now run out, all of you!'],board('second','Head it away'),'Clear it, then get out.'),
 idea('Chloe Kelly, 2022',['Her first try was saved.','She tried again. England won!'],A.kelly),
 idea('Something is open',['You have eleven players.','You can’t be everywhere.'],drawn('box','Three defenders stand in front of goal and one marks an attacker. Another attacker is free.')),
 idea('A player on the post?',['One corner of the goal is safe.','But an attacker is free.'],A.post),
 idea('Your turn',['They have a free player.','Move the 3.'],drag('fixbox'),'',last('At a corner, find the attacker nobody is looking at.'))]
