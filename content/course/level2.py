"""Level 2, the nine lessons that aren't The third man. Written twice, like level1.py: N[...] is the notes, S[...] the easy-read slides.
The number given to each idea (1, 2, 3...) is its slide, so the switch lands on the same idea."""
import art2 as A
from level1 import board, explore, tap, drag, drop, wide, table, band, h1
from notes import pair, col, ps, rule, trio, big, end, title
from slides import idea, end as last
N,S,INFO={}, {}, {}

# ---------------------------------------------------------------- 2.1
k='make-the-pitch-big'; INFO[k]=('Make the pitch big','Why standing by the touchline doing nothing is a job',A.TITLE2['big'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'The sheet that’s too small',drop('You know the one. Pull it over this corner of the mattress, and it pops off that one.','While nobody touches it, it covers the bed perfectly well. It only fails when somebody <b>pulls</b>.'),A.sheet),
       col(2,'The defence that’s too small',ps('Four defenders cover the middle nicely while they stand close together. So don’t let them.','Send your wingers out to the touchlines, and watch which corner pops off.'),board('stretch','Send the wingers out')))
 +trio(('Width','means somebody near each touchline.'),('Depth','means somebody far forward, and somebody behind the ball.'),('The gap','is what you get when defenders have to choose.'))
 +band('Stand far apart, and the defenders have to as well.'),

 pair(col(3,'A wasp comes to the picnic',ps('Nobody has been stung. Everybody takes three steps back anyway, just in case.','And now there is nobody next to the <b>jam</b>.'),A.wasp),
      col(4,'A striker runs at goal',ps('The centre-backs don’t dare to lose sight of the 9, so they go back too.','And now there is nobody next to the <b>10</b>.'),board('depth','Send the 9 forward')),'Then stretch them the other way')
 +wide('Neither the winger nor the striker touched the ball. They moved four people just by being somewhere annoying.')
 +band('Width opens gaps beside defenders. Depth opens the space in front of them.'),

 big(5,'Round, not through',A.bayern,
  ps('May 2026, the semi-final of the Women’s Champions League. Bayern Munich came to Barcelona and packed the middle, which is sensible against a team that loves short passes.','So Barcelona stopped going through, and went <b>round</b>.'),
  ps('Caroline Graham Hansen crossed early from the right. Salma Paralluelo arrived at the far post, all the way over from the left, and scored. Barcelona won 4–2.','One winger crosses and the other one finishes. That only works if they both started <b>wide</b>.'))
 +table('Crosses before half-time',('','How many'),('First match','6'),('Second match','21'),hot=1),

 pair(col(6,'Everybody helps',ps('Somebody drops their keys in a full lift. Five people bend down to help, and nobody can move.','The kindest thing you can do is <b>get out</b>.'),A.lift),
      col(6,'Everybody helps the 8',ps('A teammate is in trouble, so you run towards them. So does everyone else, and each of you brings a defender along.','Go away instead, and <b>take yours with you</b>.'),A.garage),'“Go and help!”')
 +table('Being spread out has a price',('','What you get','What you pay'),('Passing','Gaps between the defenders','Longer passes. A slow one gives them time to close up'),('If you lose it','','Lots of empty grass around you'))
 +band('Sometimes the best help is to go away.'),

 pair(col(7,'“He hasn’t touched it!”',ps('A winger who stands on the touchline for ten minutes can look lazy.','Look at the defender nearest to them, who can’t help the others. <b>That</b> is what the winger is doing.'),A.lazy,rule('Standing still in the right place is a job.')),
      col(8,'Your turn',ps('The 11 has wandered inside to look for the ball. Drag them to the place that opens the biggest gap for the 8 to run into.'),drag('winger')))
 +end('Find a winger who hasn’t had the ball for two minutes. Look at the defender nearest to them, and at the gap that defender has left. Then watch who uses it.','Stand far apart. It pulls them apart too.','Width opens gaps beside defenders.','Depth opens space in front of them.','Go away, and take your defender with you.')]
S[k]=[
 h1('Make the pitch big','Why standing by the touchline is a job')+idea('',['The sheet is too small.','Pull one corner. Another corner comes off.'],A.sheet),
 idea('Stretch the defence',['Your wingers go out wide.','The defenders follow. A gap opens.'],board('stretch','Send the wingers out'),'Stand far apart, and the defenders have to as well.'),
 idea('A wasp comes',['Everybody steps back.','Now the jam is free.'],A.wasp),
 idea('The 9 is the wasp',['The 9 runs at goal.','The defenders go back. Now the 10 has room.'],board('depth','Send the 9 forward')),
 idea('Barcelona went round',['Bayern stood in the middle.','Barcelona crossed from the side and scored.'],A.bayern),
 idea('Too much help',['Everybody runs to the ball.','Now nobody has room. Go away!'],A.garage,'Sometimes the best help is to go away.'),
 idea('Is the winger lazy?',['No. The winger keeps a defender busy.','That makes room for other players.'],A.TITLE2['big'].join(('<figure><svg viewBox="0 0 230 120" role="img" aria-label="Two wingers stand wide. The two defenders are far apart, and a pass goes between them.">','</svg></figure>')),'Standing still in the right place is a job.'),
 idea('Your turn',['Move the 11.','Open a gap for the 8.'],drag('winger'),'',last('Look at a winger without the ball. Who is busy watching them?'))]

# ---------------------------------------------------------------- 2.2
k='help-the-player-on-the-ball'; INFO[k]=('Help the player on the ball','Being nearby isn’t the same as being useful',A.TITLE2['help'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'The seat behind the pillar',drop('You are in the third row, very close to the band. You are also behind a pillar, so you paid to look at a pillar.','You don’t need to get closer. You need to move <b>one seat along</b>.'),A.pillar),
       col(2,'The teammate behind the defender',ps('The 8 is close and has plenty of room. But there is a defender in the way, and a pass can’t go through a person.','Three steps to the side, and it can.'),board('shadow','Look at the shadow')))
 +trio(('Support','is giving the player on the ball somewhere to put it.'),('A passing angle','is a clear straight line between you and the ball.'),('The shadow','is everything a defender hides behind them.'))
 +band('Help means a clear line to the ball, not just being close.'),

 pair(col(3,'Round the table',ps('Your brother is chasing you round the kitchen table. While you can go <b>either way</b>, he has to guess.','Push the table against the wall, and the game is over.'),A.chase),
      col(4,'Round the defender',ps('One pass is easy to guess. With two, the defender leans one way and the ball goes the other.','Three players who can all reach each other make a <b>triangle</b>.'),board('triangle','Make them lean')),'One way out, or two?')
 +wide('After every pass the old angle has gone. So pass, take a few steps, and make a new one.')
 +band('One option is a guess. Two is a problem.'),

 big(5,'Piggy in the middle, for professionals',A.rondo,
  ps('Five in a ring, one in the middle. It is called a <b>rondo</b>, and professionals play it nearly every day.','You pass, take two steps, and you are a new option. Then you do it again, a few hundred times.'),
  ps('Johan Cruyff said that everything in a match is in a rondo, except one thing. Can you think what it is?','<b>Shooting.</b> There isn’t a goal.'))
 +table('How close is close?',('If you stand','What happens'),('Too near','You bring a second defender with you'),('Too far','The pass takes so long that everybody has read it'),('About right','One defender can’t reach both of you in a step or two'),hot=2),

 big(6,'Two goals down at half-time',A.guijarro,
  ps('The 2023 Women’s Champions League final. Barcelona were losing 2–0 to Wolfsburg. They came out and kept making the same little triangles, only quicker.'),
  ps('<b>Patri Guijarro</b> had been part of them all day. Three minutes after half-time she scored. Two minutes later she scored again. Barcelona won 3–2.'))
 +wide('A midfielder who spends the whole match offering an angle is hard to keep track of. Nobody followed her into the box.')
 +band('After you pass, move.'),

 pair(col(7,'“I’m free! I’m free!”',ps('Your hand is up and there is nobody within ten metres. There is also a defender standing exactly between you and the ball.','Free means the ball can <b>reach you</b>.'),A.imfree,rule('Before you shout, look for the straight line.')),
      col(8,'Your turn',ps('The 6 can already pass back to the 4. Drag the 8 to give them a second pass, one that goes forward.'),drag('angle')))
 +end('Pause the picture when a player gets the ball under pressure. Count the teammates they could reach with a simple pass along the ground. Two or more, and they will probably be fine. None, and you can say “oh dear” before anybody else in the room.','Help is a clear line, not just being close.','Give two options, not one.','Not too near, not too far.','After you pass, move.')]
S[k]=[
 h1('Help the player on the ball','Close is not enough')+idea('',['You sit behind a pillar. You can’t see.','Move one seat. Now you can.'],A.pillar),
 idea('Get out of the shadow',['The 8 is behind a defender.','The 8 moves to the side. Now the pass is on.'],board('shadow','Look at the shadow'),'Help means a clear line to the ball.'),
 idea('Two ways to run',['You can go left or right.','Your brother has to guess.'],A.chase),
 idea('Two ways to pass',['The defender leans one way.','The ball goes the other way.'],board('triangle','Make them lean'),'One option is a guess. Two is a problem.'),
 idea('A game to practise',['Five players keep the ball from one.','It is called a <b>rondo</b>.'],A.rondo),
 idea('Barcelona, 2023',['They were losing 2–0 at half-time.','They kept passing and moving. They won 3–2.'],A.guijarro,'After you pass, move.'),
 idea('Are you free?',['Somebody is in the way.','So you are not free.'],A.imfree),
 idea('Your turn',['Move the 8.','Give the 6 a pass that goes forward.'],drag('angle'),'',last('When a player is in trouble, count their easy passes.'))]

# ---------------------------------------------------------------- 2.3
k='when-to-go-forward'; INFO[k]=('When to go forward','The safe pass keeps the ball. The brave one wins the match',A.TITLE2['fwd'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Behind a tractor',drop('You could stay here all day, quite safely, at 20 kilometres an hour. Or you could overtake.','You can’t stay for ever. But you don’t pull out <b>just because you are bored</b> either.'),A.overtake),
       col(2,'Behind their midfield',ps('You can pass sideways all day too. To score, somebody has to go past them.','A pass that goes past a whole row of opponents <b>breaks a line</b>.'),board('line','Pass through the row')))
 +trio(('Is there a gap?','And is it still there by the time the ball arrives?'),('What do I gain?','Can my teammate do something with it?'),('What if it fails?','How bad is it, from here?'))
 +band('Look forward first. Then ask what it costs.'),

 pair(col(3,'Two slips on the stairs',ps('It is the same foot and the same slip. From the bottom step you pretend it didn’t happen. From the top, it is a different sort of day.'),A.stairs),
      col(4,'Two lost balls',ps('Lose it near their goal, and they still have eighty metres to go. Lose it near yours, and they have <b>twenty</b>.'),A.prices),'The same mistake, a different price')
 +wide('This is where most of the football brain lives. The question isn’t only “will it work?” It is also “where am I standing?”')
 +band('Near your own goal, a risk costs a lot. Near theirs, very little.'),

 big(5,'Four passes, four prices',explore('passes'),
  ps('There is no single right answer here, so play them all and see what each one buys.'),
  ps('The last one, into the space behind the defence for somebody to run on to, is a <b>through ball</b>.'),'Your 8 has the ball in midfield. Where should it go?')
 +table('How to choose',('','What you get','What you pay'),('Go forward early','Defenders who aren’t organised yet','If you force it, an afternoon of chasing'),('Keep the ball','Time for your teammates to catch up','If you only ever do this, nothing happens')),

 pair(col(6,'A bad day?',ps('September 2017, Manchester City against Liverpool. After half-time City complete 91% of their passes. Kevin De Bruyne manages only 79%.'),A.percent,ps('City won <b>5–0</b>. He made two of the goals, and was named man of the match.')),
      col(6,'A very good one',ps('He tried harder passes than everybody else, so more of them failed. Two seasons later the ones that worked looked like this.'),A.season,ps('Pep Guardiola hates losing the ball, and he let him go on trying.')),'The man who gives it away')
 +wide('Around him were players whose job was to keep the ball, and to be ready when he lost it. A team needs both.')
 +band('Somebody has to be allowed to lose it.'),

 pair(col(7,'“Why are they going backwards?”',ps('Because there is a puddle. You take a few steps back so that you can jump <b>over</b> it.','A pass back does the same. Three defenders come out to chase it, and leave a gap behind them.'),A.puddle,rule('Before you groan, look at what happens next.')),
      col(8,'Your turn',ps('You are the 10, and the scores are level with ten minutes left. Your team is in good order behind you. Tap the teammate you would pass to.'),tap('killer')))
 +end('Choose the most creative player on the pitch and keep two counts: passes that went wrong, and chances they made. If the first number is small, ask yourself whether they are really trying.','Look forward first.','Ask what it costs if it fails.','A pass back can open the way forward.','Somebody has to be allowed to lose it.')]
S[k]=[
 h1('When to go forward','Safe pass or brave pass?')+idea('',['You are behind a slow tractor.','Can you go past? Look first.'],A.overtake),
 idea('Pass through the row',['Four players are in the way.','One pass goes past all four.'],board('line','Pass through the row'),'Look forward first. Then ask what it costs.'),
 idea('A slip on the stairs',['At the bottom, it is nothing.','At the top, it is bad.'],A.stairs),
 idea('Where are you?',['Near your goal, losing the ball is bad.','Near their goal, it is not so bad.'],A.prices),
 idea('Four passes',['Try them all.','See what you get.'],explore('passes')),
 idea('Kevin De Bruyne',['He tried hard passes. Many went wrong.','But he made 20 goals in one season.'],A.season,'Somebody has to be allowed to lose it.'),
 idea('Why go back?',['You step back to jump over a puddle.','A pass back can help you go forward.'],A.puddle),
 idea('Your turn',['There are ten minutes left.','Who gets the ball?'],tap('killer'),'',last('Pick one clever player. Count the chances they make.'))]

# ---------------------------------------------------------------- 2.4
k='press-delay-cover'; INFO[k]=('Press, delay, cover','The best thing a defender can do is often nothing much, very well',A.TITLE2['press'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'How not to catch a chicken',drop('Dive at it, and you will be lying in the yard while the chicken looks at you from the roof.','Stand in its way, take small steps, and wait. Somebody is coming with <b>a box</b>.'),A.chicken),
       col(2,'How not to stop a winger',ps('Defending isn’t only taking the ball. It is stopping them doing what they want.','So stay about two metres away, side on, and go backwards as they come. Every second you win, your teammates are <b>running home</b>.'),A.jockey))
 +trio(('Pressure','is getting close enough to be a nuisance.'),('Delay','is slowing them down until help arrives.'),('Cover','is standing behind the one who goes to the ball.'))
 +band('If you can’t win it, slow it down.'),

 pair(col(3,'The friend with the rope',ps('One of you climbs. The other stands on the ground holding the rope, and looks as if they are doing nothing.','They are the reason the climber <b>dares</b>.'),A.climb),
      col(4,'The friend behind you',ps('The nearest defender goes to the ball. The next one stays a few steps behind, on the inside.','If the first one is beaten, it isn’t a disaster. It is <b>somebody else’s turn</b>.'),board('cover2','Go to the ball')),'Two defenders, two jobs')
 +wide('If you both go to the ball, one quick touch beats you both. And if neither of you goes, they will simply keep walking.')
 +band('One goes to the ball. The next one covers.'),

 big(5,'One against two',A.vvd,
  ps('Liverpool against Tottenham, March 2019. It is 1–1 with five minutes left. Moussa Sissoko has the ball, Son Heung-min is beside him, and there is one defender in the way.'),
  ps('<b>Virgil van Dijk</b> goes to neither of them. He stays in between and moves backwards, so the pass to Son is never quite on. Sissoko has to shoot with his weaker foot. It goes over the bar.'))
 +wide('“I see Sissoko and I know he’s right-footed, and Son normally finishes these chances,” he said afterwards. Liverpool won it in the last minute.')
 +band('Nothing happened, which was the plan.'),

 pair(col(6,'“Get stuck in!”',ps('The defender lunges and the attacker moves the ball ten centimetres. Now there is a person on the grass where there used to be a defender.'),A.lunge),
      col(6,'So when do you go in?',ps('When you are likely to win it. The best sign is a <b>heavy touch</b>, when the ball runs too far from their foot.'),A.heavy),'Dive in, or wait?')
 +table('Look at the attacker',('','Wait','Go'),('The ball','Close to their foot','A metre away or more'),('Their head','Up, looking at you','Down, or facing the other way'),('Behind you','Nobody','A teammate'),)
 +band('Stay on your feet until the ball is loose.'),

 pair(col(7,'But you can’t wait for ever',ps('A good player will walk you all the way back into your own penalty area, and then shoot.','Near goal, somebody has to <b>step up</b>.'),A.backup,rule('Delay buys time. It doesn’t win the ball.')),
      col(8,'Your turn',ps('Your 2 has gone to the winger. Drag the 5 to the place where you would cover.'),drag('cover')))
 +end('When a winger runs at a full-back, take your eyes off them for a second and look behind the full-back. If somebody is there, the full-back will get closer. If nobody is, you will see them go backwards.','If you can’t win it, slow it down.','One goes, the next one covers.','Dive in only when the ball is loose.','Near goal, somebody has to step up.')]
S[k]=[
 h1('Press, delay, cover','How to stop an attacker')+idea('',['Dive at a chicken, and it runs away.','Stand in its way, and it stops.'],A.chicken),
 idea('Stop a winger the same way',['Stay two metres away.','Go back slowly. Help is coming.'],A.jockey,'If you can’t win it, slow it down.'),
 idea('One climbs, one holds the rope',['The rope makes the climber brave.'],A.climb),
 idea('One goes, one covers',['The 2 goes to the ball.','The 5 stands behind, to help.'],board('cover2','Go to the ball'),'One goes to the ball. The next one covers.'),
 idea('Van Dijk against two',['He stayed between them.','The shot went over the bar.'],A.vvd),
 idea('When do you go in?',['Wait while the ball is close to them.','Go when it runs away from them.'],A.heavy,'Stay on your feet until the ball is loose.'),
 idea('Don’t wait for ever',['Near your goal, they can shoot.','Somebody has to step up.'],A.backup),
 idea('Your turn',['The 2 has gone to the ball.','Move the 5 to help.'],drag('cover'),'',last('Look behind the full-back. Is anybody there?'))]

# ---------------------------------------------------------------- 2.5
k='compact-and-balanced'; INFO[k]=('Compact and balanced','You can’t guard a whole pitch. Luckily, you don’t have to',A.TITLE2['compact'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Guard the chips',drop('There are seagulls everywhere. You could try to keep them off the whole beach.','Or you could put your arms round the <b>chips</b>.'),A.chips),
       col(2,'Guard the middle',ps('A pitch is 7,140 square metres, and you have ten players and a goalkeeper. That is about 650 each.','So give some of it away. Nobody scores from the far touchline.'),board('squeeze','Look at their 9')))
 +trio(('Compact','means close together, from side to side and from front to back.'),('Balanced','means somebody still watches the far side.'),('A low block','is a team doing all this near its own goal.'))
 +band('Guard the part that matters. Give the rest away.'),

 pair(col(3,'Pull a net, and it lets fish in',ps('It is the same net with the same amount of string. Pull it out wide, and every hole gets <b>bigger</b>.'),A.nets),
      col(4,'Pull a team, and it lets passes in',ps('Your front six run up to press. Your back four stay at home. Look at the hole in between.'),board('stretched','Let them pass back')),'Where the holes come from')
 +wide('This is how most teams come apart. Nobody was lazy. Half of them went and half of them stayed.')
 +band('If some of you go, all of you go.'),

 pair(col(5,'A dolphin!',ps('Everybody rushes to one side of the boat to look. It is a good moment for <b>one person</b> to stay where they are.'),A.boat),
      col(6,'The ball!',ps('When the ball goes to one side, the whole team slides over. The player furthest away comes across too, but <b>not all the way</b>.'),A.slide),'Everybody slides, nearly')
 +table('What it gives and what it costs',('','What you get','What you pay'),('Close together','No room for passes through the middle','The far side is open to a quick switch'),('Moving as one','The next defender is only a few steps away','You all have to concentrate, all the time'))
 +band('When the ball moves, everybody moves.'),

 big(7,'The best defence in Qatar',A.morocco,
  ps('Before the semi-final of the 2022 World Cup, Morocco had let in <b>one goal</b> all tournament, and they had scored that one themselves.'),
  ps('They knocked out Spain on penalties and beat Portugal 1–0. They were the first African team to reach a World Cup semi-final.'))
 +wide('Nearly four metres doesn’t sound like much. It is four metres less room for the best passers in the world.')
 +band('Small in both directions: narrow, and short.'),

 pair(col(8,'“He’s left his man!”',ps('Somebody on television always points at the attacker who is alone on the far side. That is usually <b>on purpose</b>.','The ball is 50 metres away. The defender can be useful in the middle, and run if they have to.'),A.faraway,rule('Far from the ball isn’t the same as free.')),
      col(9,'Your turn',ps('The 8 has wandered off, and there is a hole in the middle. Drag them to where they are needed.'),drag('hole')))
 +end('Find the defending team’s last row and its front row, and guess the distance between them. Do it again when they are losing with twenty minutes to go. It is usually much bigger, and you will know where the next chance is coming from.','Guard the part that matters.','Stay narrow, and stay short.','When the ball moves, everybody moves.','Somebody keeps an eye on the far side.')]
S[k]=[
 h1('Compact and balanced','You can’t guard it all')+idea('',['You can’t guard the whole beach.','So guard the chips.'],A.chips),
 idea('Guard the middle',['Your team comes close together.','Now their 9 has no room.'],board('squeeze','Look at their 9'),'Guard the part that matters. Give the rest away.'),
 idea('A net with big holes',['Pull the net out. The holes get bigger.','The fish swim through.'],A.nets),
 idea('A team with a big hole',['Six players run forward. Four stay back.','There is a big hole in the middle.'],board('stretched','Let them pass back'),'If some of you go, all of you go.'),
 idea('One stays',['Four people go to look at the dolphin.','One stays, so the boat doesn’t tip.'],A.boat),
 idea('The team slides',['Everybody moves towards the ball.','One player still watches the far side.'],A.slide),
 idea('Morocco, 2022',['They stayed very close together.','They let in only one goal before the semi-final.'],A.morocco),
 idea('Alone on the far side',['The ball is far away.','The defenders have time to run.'],A.faraway),
 idea('Your turn',['There is a hole in the middle.','Move the 8.'],drag('hole'),'',last('How far is it from the back row to the front row?'))]

# ---------------------------------------------------------------- 2.6
k='offside-as-a-weapon'; INFO[k]=('Offside as a weapon','The line isn’t painted on the grass. The defenders carry it with them',A.TITLE2['off'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Where does the queue end?',drop('Nobody has painted a line on the ground. The queue ends wherever the last person is <b>standing</b>.','If they take two steps forward, the end moves two steps forward.'),A.queue),
       col(2,'Where does offside begin?',ps('It is the same idea. The line is wherever the <b>second-last opponent</b> is standing. The last one is usually the goalkeeper.','Be closer to their goal than that opponent and the ball, in their half, and you are in an offside position.'),board('rule','Look at A')))
 +trio(('Level is fine','You have to be past them, not next to them.'),('Behind the ball is fine','Wherever the defenders are.'),('Three free passes','A goal kick, a throw-in and a corner.'))
 +band('The defenders decide where the line is.'),

 pair(col(3,'“Who wants to go first?”',ps('Everyone else in the row takes one step back. You haven’t moved a muscle, and you have just <b>volunteered</b>.'),A.volunteer),
      col(4,'The offside trap',ps('Four defenders take one big step forward, just before the pass. The striker hasn’t moved either, and is now <b>offside</b>.'),board('trap','Hurry the 8')),'How to be caught standing still')
 +wide('It takes all four. If one of them is a metre behind, everybody is onside, and there is nobody between the striker and the goalkeeper.')
 +band('Step up together, or don’t step up.'),

 big(5,'High, middle or low?',explore('height'),
  ps('A defence that stands far from its own goal is playing a <b>high line</b>. It leaves the other team hardly any room to play in.'),
  ps('But all the grass you took away in front has to go somewhere. It is <b>behind you</b>.'),'Choose how high your defence stands, and see what each height gives away.')
 +table('Every height has a danger',('','What is safe','What is not'),('High','The space in front of you','The space behind you'),('Middle','A bit of both','A bit of both'),('Low','The space behind you','Every mistake is near your goal')),

 pair(col(6,'Real Madrid walked into it',ps('October 2024. Barcelona’s defenders stood almost on the halfway line. Madrid were caught offside <b>twelve times</b>, and lost 4–0.'),A.flags),
      col(7,'Inter ran round it',ps('The same season, the same line. Inter won the ball and passed <b>at once</b>, for runners who started late. They went through after 3–3 and 4–3.'),A.inter),'The same line, two very different nights')
 +wide('The line hadn’t changed. What had changed was how much time the passer had, and when the runners set off.')
 +band('A high line needs pressure on the ball. Without it, it is a gift.'),

 pair(col(8,'“He was miles off!”',ps('A sprinter ten metres past the start line isn’t cheating, if they were behind it <b>when the gun went</b>.','Offside is the same. What matters is where the striker was when the pass was played, not where they are now.'),A.gun,rule('Hold your groan for the replay.')),
      col(9,'Your turn',ps('Now you are the 9. The defence is high and the 8 is about to pass. Drag yourself to where you should be at that moment.'),drag('behind')))
 +end('When a long pass is coming, don’t watch the ball. Watch the four defenders. Do they step up together, or does one of them drop? You will know whether it is offside before the flag goes up.','The defenders decide where the line is.','Step up together, or not at all.','High up, the danger is behind you.','It is judged when the pass is played.')]
S[k]=[
 h1('Offside as a weapon','The defenders move the line')+idea('',['The queue ends at the last person.','If they move, the end moves.'],A.queue),
 idea('The offside line',['It is where the second-last opponent stands.','Go past it too early, and you are offside.'],board('rule','Look at A'),'The defenders decide where the line is.'),
 idea('Everyone steps back',['You didn’t move.','But now you are in front.'],A.volunteer),
 idea('The offside trap',['The defenders step forward together.','The 9 didn’t move. Now the 9 is offside.'],board('trap','Hurry the 8'),'Step up together, or don’t step up.'),
 idea('How high?',['Choose one.','See what goes wrong.'],explore('height')),
 idea('Real Madrid, 2024',['They were offside twelve times.','Eight times it was Mbappé.'],A.flags),
 idea('Inter, 2025',['They passed quickly.','The runners started late. It worked.'],A.inter),
 idea('Is that fair?',['When the gun goes, you are behind the line.','After that, you can run past it.'],A.gun,'Look at the moment of the pass.'),
 idea('Your turn',['You are the 9.','Stand close to the line, but not past it.'],drag('behind'),'',last('Watch the defenders, not the ball. Do they step up?'))]

# ---------------------------------------------------------------- 2.7
k='more-better-placed-or-better'; INFO[k]=('More, better placed, or better','The only three ways to have the upper hand',A.TITLE2['three'])
N[k]=[
 title(*INFO[k])
 +'<div class="big three" data-t="1">'+drop('The car won’t start. You could fetch two friends. You could push it from the top of a slope. Or you could ring your aunt, who is very strong.')+A.stuck+'</div>'
 +'<div class="big three" data-t="2">'+ps('Football has the same three answers. Eleven against eleven ought to be a draw, so every tactic you have ever heard of is after one of them.')+A.fights+'</div>'
 +trio(('More of you','Three against two, so somebody is free.'),('Better placed','The numbers are equal, but one of you is behind their backs.'),('Simply better','Your player can beat their player.'))
 +band('More of you, better placed, or simply better.'),

 pair(col(3,'Get one more',ps('This is a <b>numerical advantage</b>. It is hard to get, because the other team can count too.','You usually have to borrow somebody from another part of the pitch.'),board('more','Bring the 9 back')),
      col(4,'Stand somewhere awkward',ps('This is a <b>positional advantage</b>. You haven’t brought anybody extra.','You have just put one player where the defenders <b>aren’t looking</b>.'),A.between),'Two you can arrange')
 +wide('Neither of them lasts. The defenders will turn round in a second or two, so if the pass is slow, it is gone.')
 +band('Find the advantage first. Then get the ball to it, quickly.'),

 pair(col(5,'Then leave them to it',ps('The third kind is the oldest. If your winger is quicker and cleverer than their full-back, get everybody else <b>out of the way</b>.','That is an <b>individual advantage</b>.'),A.alone),
      col(6,'Swap one for another',ps('Put lots of players on the left, and the defenders go there to even things up.','Now your best dribbler is on the right with <b>one tired defender</b>.'),A.crowdside),'One you have to own')
 +table('Which one have you got?',('','Give the ball to','The catch'),('More','The player left over','You are a player short somewhere else'),('Better placed','The one behind their backs','It lasts about a second'),('Better','Your best dribbler, alone','They have to win the fight')),

 big(7,'The night Messi moved',A.falsenine,
  ps('Real Madrid against Barcelona, 2009. The night before, Pep Guardiola rang Lionel Messi. Start on the wing, he said, but when I signal, <b>drop in behind the midfielders</b>.'),
  ps('So there was no striker where a striker should be. That is a <b>false nine</b>. Madrid’s centre-backs had nobody to mark, and didn’t dare to follow him.'))
 +wide('An extra man, in a good place, who also happened to be Messi. All three kinds at once. It finished 6–2 to Barcelona, in Madrid.')
 +band('The best teams have more than one kind.'),

 pair(col(8,'“We need another striker!”',ps('A band doesn’t sound better with three drummers and no singer.','Send on a third striker, and there may be nobody left in midfield to <b>give them the ball</b>.'),A.band,rule('More only helps in the right place.')),
      col(9,'Your turn',ps('Your 4 has the ball. Three opponents are looking after four of you, so somebody has been left over. Tap them.'),tap('free')))
 +end('When a chance comes, rewind ten seconds and ask which of the three it was. Was somebody free? Was somebody standing in a clever place? Or did somebody just beat their opponent? You will soon see that every team has a favourite.','More, better placed, or better.','Extra players here are missing somewhere else.','Find the advantage, then pass quickly.','Three drummers don’t make a band.')]
S[k]=[
 h1('More, better placed, or better','Three ways to win')+idea('',['The car won’t start.','Get friends. Find a slope. Or call your strong aunt.'],A.stuck),
 idea('The same three in football',['<b>More</b> players.','A <b>better place</b>.','A <b>better</b> player.'],A.fights,'More of you, better placed, or simply better.'),
 idea('More of you',['The 9 comes back to help.','Now it is three against two.'],board('more','Bring the 9 back')),
 idea('Better placed',['The 10 stands behind them.','They are looking the other way.'],A.between),
 idea('Better',['Your 11 is a great dribbler.','Everybody else moves away.'],A.alone),
 idea('Swap one for another',['Lots of players go left.','Now the 7 has only one defender.'],A.crowdside),
 idea('Messi, 2009',['Messi moved back into midfield.','Nobody marked him. Barcelona won 6–2.'],A.falsenine),
 idea('Three drummers',['More is not always better.','Who will sing?'],A.band,'More only helps in the right place.'),
 idea('Your turn',['One player is free.','Who is it?'],tap('free'),'',last('When there is a chance, ask: more, better placed, or better?'))]

# ---------------------------------------------------------------- 2.8
k='two-against-one'; INFO[k]=('Two against one','One defender can’t be in two places. Keep reminding them',A.TITLE2['two1'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'A water fight',drop('There are two of you, and one person with a hose. If you both stand and wait, they can soak whoever they like.','So one of you <b>runs straight at them</b>. You get wet. Your friend walks past, dry.'),A.hose),
       col(2,'A right-back',ps('If you pass now, the defender just walks across, and it is one against one.','So run at them first. They can stop you or stop the pass. <b>Not both</b>.'),board('commit','Run at them')))
 +trio(('Wall pass','You pass, run past, and get it straight back.'),('Overlap','Your teammate runs past you on the outside.'),('Underlap','The same run, on the inside.'))
 +band('Run at the defender first. Then they have to choose.'),

 pair(col(3,'A wall that’s always free',ps('You are on your own in the street, with a friend to get past. Kick it against the garage, run round them, and there it is again.'),A.garagewall),
      col(4,'A 9 who is a wall',ps('The 8 passes to the 9 and <b>doesn’t stop to admire it</b>. The midfielder turns to look at the ball, and the 8 has gone.'),board('wall','Pass to the 9')),'Pass, run, get it back')
 +wide('It is also called a one-two, because that is how long it takes.')
 +band('Pass and go. The second after you pass is the best one.'),

 pair(col(5,'Past a slow walker',ps('If they are near the shops, you go round by the road. If they are near the road, you go by the shops.','You don’t have a favourite side. You look at <b>where they aren’t</b>.'),A.pavement),
      col(6,'Past a full-back',ps('If the 11 has come inside with the ball, run outside. If the 11 is out by the touchline, run <b>inside</b>.'),board('lap','Go outside')),'Which side?')
 +table('Look at where the defender isn’t',('If','Then','Called'),('The ball is inside','Run outside','Overlap'),('The ball is outside','Run inside','Underlap'),('There is space behind them','Play it off a teammate','Wall pass'))
 +band('Ball inside, run outside. Ball outside, run inside.'),

 big(7,'A very long one-two',A.alba,
  ps('The final of Euro 2012, Spain against Italy, just before half-time. Jordi Alba, the left-back, gets the ball in his own half and gives it to <b>Xavi</b>. Then he runs.'),
  ps('“Xavi was looking for someone but he couldn’t see anybody, so I just ran and he passed to me,” he said. It was 2–0, and Spain won 4–0.'))
 +table('What the run gives and costs',('','What you get','What you pay'),('The runner','The defender has to look at them, even without the ball','There is a hole where they came from'),('The moment','One defender, two problems','Three seconds later, a second defender arrives')),

 pair(col(8,'“I’ve passed it. My job’s done”',ps('The pass is only the first half of the move. The defender follows the ball with their eyes, because everybody does.','For a second <b>nobody is watching you</b>. Stand still, and you have wasted it.'),A.passwatch,rule('Pass, then go.')),
      col(9,'Your turn',ps('You are the 3. The 11 is out on the touchline, and the right-back has gone out to them. Drag yourself to where the 11 can find you.'),drag('under')))
 +end('Pick a full-back and count their runs past the winger. Most of the time they won’t get the ball. Watch what the defender does anyway. If they take one step towards the runner, the run has worked.','Run at the defender first.','Pass and go.','Ball inside, run outside.','Ball outside, run inside.')]
S[k]=[
 h1('Two against one','One defender, two problems')+idea('',['One person has a hose.','You run at them. Your friend walks past.'],A.hose),
 idea('Run at the defender',['The 11 runs at the defender.','Now the 3 is free.'],board('commit','Run at them'),'Run at the defender first. Then they have to choose.'),
 idea('Use the wall',['Kick the ball at the wall.','Run past. Get it back.'],A.garagewall),
 idea('The 9 is a wall',['The 8 passes to the 9.','The 8 runs. The 9 gives it back.'],board('wall','Pass to the 9'),'Pass and go.'),
 idea('Go round',['Somebody walks slowly in front of you.','Go where they aren’t.'],A.pavement),
 idea('Outside or inside?',['Ball inside: run outside.','Ball outside: run inside.'],board('lap','Go outside')),
 idea('Jordi Alba, 2012',['He passed and ran.','Xavi gave it back. Goal!'],A.alba),
 idea('Don’t stop',['You passed the ball.','They look at the ball, not at you. Go!'],A.passwatch),
 idea('Your turn',['You are the 3.','Run where the defender isn’t.'],drag('under'),'',last('Watch a full-back run past the winger. Who looks at them?'))]

# ---------------------------------------------------------------- 2.10
k='what-formations-give-and-cost'; INFO[k]=('What each formation gives and costs','There is no best one, and here is why',A.TITLE2['count'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Ten olives, one pizza',drop('You can share them out, or pile them on the slice you like best. What you can’t do is have <b>eleven</b>.','So one wonderful slice always means some rather plain ones.'),A.pizzas),
       col(2,'Ten players, one pitch',ps('A formation shares out ten players in the same way. A 3-5-2 fills the middle, so there is only <b>one player on each wing</b>.','No shape is strong everywhere. If it were, it would have too many people in it.'),A.thin))
 +trio(('4-4-2','Two tidy rows, but only two in the middle.'),('4-3-3','Three in the middle, but space behind the wingers.'),('3-5-2','A busy centre, but thin on the wings.'))
 +band('Strong in one place means thin in another.'),

 big(3,'Lay one on top of the other',board('overlay','Look up front'),
  ps('You play 4-3-3. They play 4-4-2. Nobody has kicked the ball yet, and one of your players is <b>already free</b>.'),
  ps('You haven’t outplayed anyone. That is just what those two shapes do to each other, on every pitch, every weekend.'),'You are green. Count each part of the pitch.')
 +wide('A coach looks at this before the match and thinks: there is my free player. Now how do we get the ball to them?')
 +band('Count the middle first.'),

 big(4,'Try one on',explore('shapes'),
  ps('They stay in their 4-4-2. Change your own shape, and see where you win and where you lose.'),
  ps('This is “usually”, not “always”. The players matter more than the numbers, and the shape keeps changing.'))
 +table('What the common ones are like',('','Usually strong','Usually thin'),('4-4-2','Two rows that are hard to get through','The middle, with only two'),('4-3-3','Three in midfield','Behind the wingers'),('4-2-3-1','In front of the defence','Up front, with a lonely striker'),('3-5-2','The centre','The wings')),

 pair(col(5,'Which is best?',ps('Ask somebody whether rock is better than paper. It depends what <b>you</b> have chosen.','If there were a best formation, everybody would play it. Then somebody would find out how to beat it.'),A.rps),
      col(6,'Mourinho does his sums',ps('In 2004 many English teams played 4-4-2. José Mourinho’s Chelsea played 4-3-3, with <b>Claude Makélélé</b> behind two other midfielders.','Leave him, and he had time to look up. Go to him, and one of the others was free.'),A.makelele),'It depends who you are playing')
 +wide('“I will always have an advantage against a pure 4-4-2 where the central midfielders are side by side,” he said. Chelsea won the league and let in 15 goals in 38 matches.')
 +band('The free player is there from the start. The work is finding them.'),

 pair(col(7,'“4-4-2 is old-fashioned”',ps('So were flared trousers, twice. Formations don’t go out of date. They go <b>in and out of fashion</b>, depending on what everybody else is playing.','Teams still defend in two rows of four every week.'),A.fashion,rule('Judge a shape by who it is playing.')),
      col(8,'Your turn',ps('The white team play 3-5-2, and they have pushed up. Tap the green player who is in the space this shape leaves.'),tap('weak')))
 +end('Look at both formations before kick-off and count the central midfielders. If one team has an extra one, guess who it will be. Then see how long it takes them to find that player, and what the other coach does about it.','Strong in one place means thin in another.','Lay the shapes on top of each other and count.','There is no best one. It depends who you play.','Find the free player, then get them the ball.')]
S[k]=[
 h1('What each formation gives and costs','There is no best one')+idea('',['You have ten olives.','Put them all on one slice, and the others are bare.'],A.pizzas),
 idea('Ten players',['A 3-5-2 has lots of players in the middle.','It has few on the wings.'],A.thin,'Strong in one place means thin in another.'),
 idea('Count the middle',['You have three. They have two.','So one of yours is free.'],board('overlay','Look up front')),
 idea('Try a shape',['Choose one.','Where are you strong? Where are you thin?'],explore('shapes')),
 idea('Which is best?',['Rock beats scissors. Paper beats rock.','No shape beats them all.'],A.rps),
 idea('Chelsea, 2004',['Three midfielders against two.','One was always free. They won the league.'],A.makelele),
 idea('In and out of fashion',['Old trousers come back.','So do old formations.'],A.fashion),
 idea('Your turn',['The white team play 3-5-2.','Which green player is in the space?'],tap('weak'),'',last('Count the players in the middle before the match starts.'))]
