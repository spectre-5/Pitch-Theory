"""Level 1, seven lessons. Each is written twice: N[...] is the notes, S[...] the easy-read slides.
The number given to each idea (1, 2, 3...) is its slide, so the switch lands on the same idea."""
import art as A
from notes import pair, col, ps, rule, trio, big, end, title, disc
from slides import idea, end as last
def board(s,first): return f'<figure class="w" data-p="bd" data-s="{s}" data-first="{first}"></figure>'
def explore(s): return f'<figure class="w task" data-p="explore" data-s="{s}"></figure>'
def tap(s): return f'<figure class="w task" data-p="tap" data-s="{s}"></figure>'
def drag(s): return f'<figure class="w task" data-p="drag" data-s="{s}"></figure>'
def drop(a,*b): return f'<p class="drop">{a}</p>'+ps(*b)
def wide(s): return f'<p class="wide">{s}</p>'
def table(cap,head,*rows,hot=None): return f'<table><caption>{cap}</caption><thead><tr>'+''.join(f'<th>{x}</th>' for x in head)+'</tr></thead><tbody>'+''.join(f'<tr{" class=hot" if i==hot else ""}><th>{r[0]}</th>'+''.join(f'<td>{x}</td>' for x in r[1:])+'</tr>' for i,r in enumerate(rows))+'</tbody></table>'
band=lambda s:rule(s,'band')
N,S,INFO={}, {}, {}
def h1(t,s): return f'<h1>{t}</h1><p class="sub">{s}</p>'

# ---------------------------------------------------------------- 1.1
k='space-time-numbers'; INFO[k]=('Space, time and numbers','The three things every team is fighting for',A.TITLE['space'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Crossing the road',drop('A car is coming. If it is far away, you can finish your sentence and stroll across. If it is close, you stay on the kerb.','The road is the same both times. What changes is how much <b>time</b> you have.'),A.road),
       col(2,'Getting the ball',ps('Now swap the car for a defender. If they start ten metres away, you can touch the ball, look up and decide.','If they start two metres away, you get one touch. That is called being <b>under pressure</b>.'),A.gaps))
 +trio(('Space','is grass you can use before an opponent gets there.'),('Time','is what space buys you.'),('Numbers','means having more players than they do around the ball.'))
 +band('More space means more time to think.'),

 pair(col(3,'One parent, two toddlers',ps('The parent catches one of them. Of course, that leaves the other one alone with the biscuit tin.','One person can’t be in <b>two places</b>.'),A.toddlers),
      col(4,'One defender, two attackers',ps('Run at the defender and they have to choose. If they stop you, your teammate is free.','Coaches call this an <b>overload</b>, and the player nobody is marking is the <b>free player</b>.'),board('twoone','Bring a teammate')),'Two against one')
 +wide('Numbers made the space. Space gave the time. And a player with time is the one who can hurt you.')
 +band('Two against one means somebody is free. Find them.'),

 pair(col(5,'Look both ways',ps('You check left and right before you step off the kerb. Checking halfway across is a bit late.'),A.bothways),
      col(5,'Look before the ball comes',ps('Good midfielders do the same. They glance over both shoulders while the ball is still on its way. It is called <b>scanning</b>.'),A.scan),'How to get more time')
 +'<div class="two top"><div>'+ps('FIFA’s analysts picked out this habit in Aitana Bonmatí, the best player at the 2023 Women’s World Cup. She knows where the space is before she has the ball.')+'</div><div>'
 +ps('Does it work? In a study of one Premier League club, players who looked around more completed <b>slightly</b> more passes. Skill and the difficulty of the pass mattered more.')+'</div></div>'
 +band('Look before the ball comes, not after.'),

 big(6,'Who has the most time?',tap('mosttime'),
  ps('Extra players are not free, though. You didn’t gain one. You <b>moved</b> one, so you are a player short somewhere else.'),
  ps('And the runner who went forward to help is on the wrong side of the ball if the pass goes wrong.'),'You have the ball. Which teammate would have the most time? Look at the space around them, not at how close they are to goal.')
 +table('Before you pass, ask',('','Question','If the answer is good'),('Space','How far away is the nearest opponent?','They won’t be rushed'),('Time','Can they look up before anybody arrives?','They can choose'),('Numbers','Do we have an extra player here?','Somebody is free')),

 pair(col(7,'An empty cinema',ps('You can have a whole cinema to yourself, as long as you don’t mind that the film is showing <b>next door</b>.'),A.cinema),
      col(7,'An empty corner',ps('“Get into space!” is only half right. By the far corner flag you will be alone all day, because nobody needs to mark you.'),A.corner,rule('Space only counts if the ball can reach you there.')))
 +end('In the next match, pick any midfielder. Just before the ball reaches them, look at the nearest opponent and guess: one second, or three? After ten minutes you will be guessing right, and you will have stopped watching the ball.','More space means more time.','Two against one means somebody is free.','Look before the ball comes.','Being alone isn’t enough. Be alone somewhere useful.')]
S[k]=[
 h1('Space, time and numbers','The three things every team is fighting for')+idea('',['A car is far away. You have time to cross.','A car is close. You wait.'],A.road),
 idea('A defender is like the car',['Far away: you have time.','Close: you have to hurry.'],A.gaps,'More space means more time.'),
 idea('One parent, two toddlers',['The parent can only hold one.','The other one is free.'],A.toddlers),
 idea('One defender, two attackers',['The defender can only stop one.','Pass to the other one.'],board('twoone','Bring a teammate'),'Two against one means somebody is free.'),
 idea('Look first',['Look left. Look right.','Do it before the ball comes.'],A.scan,'Look before the ball comes, not after.'),
 idea('Your turn',['Who has the most space?'],tap('mosttime')),
 idea('Alone is not enough',['The 11 has lots of room.','But the ball can’t get there.'],A.corner,'Be alone somewhere useful.',last('Look at the nearest opponent. Is the player in a hurry?'))]

# ---------------------------------------------------------------- 1.3
k='centre-and-half-spaces'; INFO[k]=('The centre and the half-spaces','How to make three defenders look at each other',A.TITLE['half'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Who’s getting the door?',drop('The doorbell rings. Three of you are the same distance away, so all three of you look at each other.','Nobody is being lazy. It just isn’t <b>clearly anybody’s job</b>.'),A.door),
       col(2,'Who’s getting the 10?',ps('A defence has the same problem. Put a player in the gap between three defenders, and each one thinks it might be somebody else’s job.'),board('gap','Send in the 10')))
 +trio(('Full-backs','defend the two outsides, usually against a winger.'),('Centre-backs','defend the middle, in front of goal.'),('Between the lines','is the strip between the defenders and the midfielders.'))
 +band('Stand near several defenders and belong to none of them.'),

 big(3,'So who goes?',explore('whogoes'),
  ps('Defenders can cope with a player who is clearly theirs. What they hate is a player who <b>might</b> be.'),
  ps('The 10 hasn’t beaten anybody. The 10 has just asked a question with no good answer.'),'The 10 has the ball. Choose who goes, and see what it costs.')
 +table('Every answer opens something',('Who goes?','What opens up'),('The full-back','The winger is alone on the outside'),('The centre-back','There is a hole in front of goal'),('The midfielder','The player who passed is free again'),('Nobody','The 10 turns and runs at the defence')),

 pair(col(4,'Stand in the doorway',ps('In the kitchen, you only see the kitchen. In the <b>doorway</b> you can follow both conversations, and you hear about dessert first.'),A.doorway),
      col(4,'Stand in the half-space',ps('From the wing you have to turn inside to see the goal. From the centre you have to turn away from it to find the wing. From here you can <b>see both</b>.'),A.halfsee),'Why there, and not dead centre?')
 +wide('There is another reason. In the centre there are two centre-backs, so one can step out while the other covers. In the half-space the question is harder.')
 +band('Whoever comes to you leaves a hole behind.'),

 pair(col(5,'Spain got in there',ps('At the 2023 Women’s World Cup, Spain passed into the middle far more often than most teams, and won it.','Germany did it even more, and went home after the group stage. Getting there <b>helps</b>. It doesn’t finish the job.'),A.bars),
      col(6,'One answer: a spare defender',ps('Some teams add a third centre-back. One can step out to the 10, and two still stay at home.','It costs them a player further up the pitch.'),A.threecb),'What happens in real matches')
 +wide('Manchester City’s men used these gaps too. From <span class="nb">2016–17</span>, Kevin De Bruyne and David Silva were given the freedom to stand where the question was hardest.')
 +band('Good places help. You still have to use them.'),

 pair(col(7,'It isn’t a magic zone',ps('The half-space is a strip of grass. If a midfielder is standing on your toes, you are in the half-space and you are also <b>marked</b>.','When the defenders shuffle across, the gap moves. So move with it.'),A.marked,rule('Look for the doubt, not the strip.')),
      col(8,'Your turn',ps('Your 6 has the ball. Drag the 10 to the place that gives the defenders the biggest problem.'),drag('findgap')))
 +end('In the next match, find the gap between one full-back and the centre-back next to them. Watch only that gap for five minutes. Who keeps arriving in it? And which defender points at somebody else?','Stand near several defenders and belong to none.','Whoever comes to you leaves a hole.','From the half-space you see the goal and the wing.','The gap moves, so move with it.')]
S[k]=[
 h1('The centre and the half-spaces','How to make three defenders look at each other')+idea('',['The doorbell rings.','Everybody thinks somebody else will go.'],A.door),
 idea('Stand in the gap',['The 10 stands between three defenders.','Each one thinks: is that my job?'],board('gap','Send in the 10'),'Stand near several defenders and belong to none of them.'),
 idea('Who goes?',['Pick a defender.','See what goes wrong.'],explore('whogoes'),'Whoever comes to you leaves a hole behind.'),
 idea('Why stand there?',['The 10 can see the wing.','The 10 can see the goal too.'],A.halfsee),
 idea('It helps, but not always',['Spain passed into the middle a lot. They won.','Germany did it more. They went out early.'],A.bars),
 idea('One way to stop it',['Use one more centre-back.','One goes. Two stay.'],A.threecb),
 idea('Not a magic place',['You can still be marked there.','If the gap moves, you move.'],A.marked),
 idea('Your turn',['Move the 10 into the best gap.'],drag('findgap'),'',last('Watch the gap next to a full-back. Who runs into it?'))]

# ---------------------------------------------------------------- 1.4
k='positions-and-roles'; INFO[k]=('Positions and roles','Where a player starts, and what they are asked to do',A.TITLE['roles'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Two cooks, one counter',drop('Two people stand at the same counter. One chops and one bakes. Ask where they stand and you get one answer. Ask what they do and you get two.','Nobody would call them the same cook.'),A.kitchen),
       col(2,'Two left-backs, one spot',ps('A left-back always starts in the same place. One coach says “run round the outside”. Another says “come inside and help us keep the ball”.','Same <b>position</b>, different <b>role</b>.'),A.twoways))
 +trio(('Position','is where a player starts. It is what the team sheet says.'),('Role','is the job the coach gives them from there.'),('Together','they tell you what to expect from a player.'))
 +band('A position is an address. A role is a job.'),

 big(3,'Meet the eleven',board('eleven','Meet the defenders'),
  ps('You will hear these names in every match, so here they all are in one go.'),
  ps('The numbers are an old habit. Real shirts stopped obeying them years ago, but coaches <b>still talk this way</b>.'))
 +trio(('The 6','stays in front of the defence.'),('The 8','runs back and forth between both ends.'),('The 10','plays just behind the striker, who is the 9.'))
 +band('Learn the numbers once and you can follow any coach.'),

 pair(col(4,'Round the outside',ps('The 11 dribbles inside, so the wing is empty. The 3 runs round to fill it. That run is called an <b>overlap</b>.'),board('outside','Dribble inside')),
      col(5,'Into the middle',ps('Now the 3 walks into midfield instead. A left-back who does this is called an <b>inverted full-back</b>.'),board('inside','Come inside')),'One left-back, two jobs')
 +table('Each job costs you something',('','What you get','What you pay'),('Outside','The winger is free to come in towards goal','A long run, and a hole behind it if you lose the ball'),('Inside','An extra player in the middle','The wing is left to one player')),

 pair(col(6,'Rachel Daly changed both',ps('Daly started every game at left-back when England won the Euro in 2022. That summer she joined Aston Villa, who made her their striker.','She scored <b>22 league goals</b> that season. Nobody in the league got more.'),A.daly),
      col(7,'Arsenal changed one job',ps('Kieran Tierney liked to charge up the outside. In 2022–23 Oleksandr Zinchenko replaced him and moved <b>into midfield</b>.','So Gabriel Martinelli, in front of him, stayed out wide and took on his full-back from there.'),A.arsenal),'Two real examples')
 +wide('Zinchenko’s job changed, and so did Martinelli’s. Change one role and you have usually changed two.')
 +band('Change one player’s job, and the players around them change too.'),

 pair(col(8,'“What’s he doing there?”',ps('“He’s the left-back! Why is he in the middle?” Probably because somebody asked him to be.','If a player keeps turning up in the same odd place, it isn’t a mistake. It is <b>the plan</b>.'),A.tally,rule('Judge the job, not the team sheet.')),
      col(9,'Your turn',ps('The coach tells the 3: “Give us an extra player in midfield.” Drag them to where that job is done.'),drag('leftback')))
 +end('Pick one full-back and ignore everybody else for ten minutes. Each time their team has the ball, ask one question: outside, inside, or stay at home? By the tenth minute you will know what their coach told them.','A position is where you start.','A role is what you do from there.','The same position can have opposite roles.','Change one role and you change two.')]
S[k]=[
 h1('Positions and roles','Where a player starts, and what they are asked to do')+idea('',['Two cooks stand in the same place.','One chops. One bakes.'],A.kitchen),
 idea('Two left-backs',['They start in the same place.','One goes outside. One goes inside.'],A.twoways,'A position is where you start. A role is your job.'),
 idea('Meet the eleven',['Every place has a name and a number.'],board('eleven','Meet the defenders')),
 idea('Job one: go outside',['The 11 goes inside.','The 3 runs round the outside.'],board('outside','Dribble inside')),
 idea('Job two: come inside',['The 3 goes into midfield.','Now there is one more player there.'],board('inside','Come inside')),
 idea('Rachel Daly',['England used her at left-back.','Villa made her a striker. She scored 22 league goals.'],A.daly),
 idea('One change makes two',['Zinchenko came inside.','So Martinelli stayed wide.'],A.arsenal,'Change one job, and other jobs change too.'),
 idea('Is he lost?',['He keeps going to the same place.','So it is the plan.'],A.tally),
 idea('Your turn',['Your team needs help in midfield.','Move the 3.'],drag('leftback'),'',last('Watch one full-back. Outside, inside, or home?'))]

# ---------------------------------------------------------------- 1.5
k='reading-a-formation'; INFO[k]=('Reading a formation','What 4-2-3-1 means, and how far to trust it',A.TITLE['rows'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'The school photo',drop('Four at the back, two in front of them, then three, then one small person sitting on the floor.','You could describe that photo over the phone with four numbers: <b>four, two, three, one</b>.'),A.schoolphoto),
       col(2,'The team photo',ps('A <b>formation</b> is the same thing. Start with the defenders and count each row, working towards the other goal.','Everyone knows where the goalkeeper stands, so nobody counts them.'),board('count','Count the defenders')))
 +trio(('Start at the back','The first number is always the defenders.'),('Leave out the keeper','That leaves ten players to count.'),('Check your sum','The numbers must add up to ten.'))
 +band('Count the rows from the back. They should add up to ten.'),

 big(3,'Three you will meet every weekend',A.three.replace('<figure class="','<figure class="t3 '),
  ps('<b>4-4-2</b> is two rows of four and two strikers. <b>4-3-3</b> is three midfielders and three up front.'),
  ps('<b>3-5-2</b> has three centre-backs. Out wide it has a pair of <b>wing-backs</b>, who look after a whole side of the pitch each.'))
 +table('What a formation can and can’t tell you',('','It tells you','It doesn’t tell you'),('Where','Which rows have plenty of players','What each player has been asked to do'),('When','How they stand while things are calm','Where they will be ten seconds later'))
 +wide('You don’t need to learn a long list. If you can count rows, you can read one you have never seen before.')
 +band('A formation is a count, not a plan.'),

 pair(col(4,'A photo gets old quickly',ps('Four people sit round a table. You take a photo, and one of them gets up to look in the fridge.','It is still the same family. It just isn’t <b>the same photo</b>.'),A.fridge),
      col(5,'So does a 4-3-3',ps('Watch the two wingers. Nobody comes on and nobody goes off, but when they walk back the name changes to 4-5-1.'),board('drop','Lose the ball')),'The same people, a different number')
 +wide('So a 4-3-3 and a 4-5-1 are often the same team, on a good day and a bad one.')
 +band('A team can change its number just by walking.'),

 big(6,'One eleven, all summer',A.england,
  ps('England’s coach, Sarina Wiegman, picked the same eleven players to start all six matches at Euro 2022. No coach had done that before at a men’s or women’s Euro.'),
  ps('In the final against Germany they lined up in a 4-2-3-1. When Germany kept the ball for a while, the same eleven became a <b>4-5-1</b>. England won 2–1 after extra time.'))
 +table('Count it from the back',('Row','Who','What it is called'),('Four','The defenders','A back four'),('Two','Keira Walsh and Georgia Stanway','A double pivot'),('Three','Fran Kirby in the middle, a winger each side','Two wingers and a 10'),('One','Ellen White','The striker')),

 pair(col(7,'“Five at the back? Cowards”',ps('A formation tells you where players stand, not how brave they are.','A back five can have two wing-backs who spend the whole day in the <b>other team’s half</b>.'),A.highlow,rule('Look at how high the rows are, not just how many are in them.')),
      col(8,'Your turn',ps('Your team is in a 4-4-2 and winning. “Four-five-one!” shouts the coach. Drag the 10 to make it one.'),drag('fourfive')))
 +end('Wait until one team is defending and has had a few seconds to settle. Count the back row first, then the next. Then look at the graphic they showed before kick-off, and see whether you agree.','Count from the back.','Leave out the keeper and get to ten.','A formation is a photo, and players move.','It shows where they stand, not what they do.')]
S[k]=[
 h1('Reading a formation','What 4-2-3-1 means')+idea('',['Count the rows in the photo.','Four. Two. Three. One.'],A.schoolphoto),
 idea('Count a team',['Start with the defenders.','Don’t count the goalkeeper.'],board('count','Count the defenders'),'The numbers should add up to ten.'),
 idea('Three to know',['You will see these a lot.','Count the rows in each one.'],A.three.replace('<figure class="','<figure class="t3 ')),
 idea('A photo gets old',['One person gets up.','It is the same family, but a new photo.'],A.fridge),
 idea('The same team, a new number',['Two players walk back.','4-3-3 is now 4-5-1.'],board('drop','Lose the ball'),'A team can change its number just by walking.'),
 idea('England, Euro 2022',['They played 4-2-3-1 in the final.','They won.'],A.england),
 idea('Is five at the back scared?',['Not always.','Look how high up the players are.'],A.highlow),
 idea('Your turn',['Move the 10.','Make it a 4-5-1.'],drag('fourfive'),'',last('Wait until a team is defending. Then count the rows.'))]

# ---------------------------------------------------------------- 1.6
k='why-the-shape-keeps-changing'; INFO[k]=('Why the shape keeps changing','Every team has at least two shapes',A.TITLE['shape'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'One umbrella, two shapes',drop('When it rains, you want your umbrella as big as possible. On a crowded bus, you want it as small as possible.','You don’t own two umbrellas. You change <b>one</b>.'),A.umbrella),
       col(2,'One team, two shapes',ps('With the ball, spread out. There is more room to pass, and defenders have more ground to cover.','Without it, stay close together and block the way to your goal. No single shape is good at <b>both</b>.'),A.bigsmall))
 +trio(('In possession','means your team has the ball.'),('Out of possession','means the other team has it.'),('In between','there are a few seconds when you are in neither shape.'))
 +band('With the ball, be big. Without it, be small.'),

 big(3,'Watch one team do it',board('two','Win the ball'),
  ps('Eleven players, no substitutions, and two different answers to “what formation do they play?”'),
  ps('Both answers are right. The full question is <b>“when?”</b>'),'Keep an eye on the 5, in the back row.')
 +table('Two shapes, two prices',('','What you get','What you pay'),('Changing shape','A good shape for attacking and a good one for defending','A few seconds of gaps while you change'),('The player who moves','An extra player where you need one','Somebody has to be good at two jobs'))
 +band('One team, two shapes. Always ask when.'),

 pair(col(4,'One person gets up',ps('Four people are squeezed onto a sofa. When one gets up, nobody makes a plan. The others just <b>shuffle</b> until it feels right.'),A.sofashuffle),
      col(5,'One player leaves their row',ps('A team changes shape in much the same way. This is a 4-3-3. Choose who moves, and watch the rest shuffle.'),explore('moves')),'It starts with one person')
 +band('If a shape looks strange, find the player who left their row.'),

 big(6,'The man with two addresses',A.city,
  ps('In spring 2023, John Stones was a Manchester City centre-back who kept turning up <b>in midfield</b>. That gave City an extra player in the middle, next to Rodri.','If opponents sent somebody in to deal with him, City’s players outside had more room.'),
  ps('When City lost the ball, he ran back and was a centre-back again.','They won the Premier League, the FA Cup and the Champions League that season. It wasn’t the only reason, but it was a good one.'))
 +table('Same eleven, two answers',('','Back row','Shape','Where is Stones?'),('With the ball','Three','3-2-4-1','In midfield'),('Without it','Four','4-4-2','In defence')),

 pair(col(7,'“It’s a 4-3-3”',ps('When? That graphic before kick-off is <b>one photo</b> from a very long film.','If two friends are arguing about a team’s formation, there is a good chance they are both right.'),A.film,rule('Ask: with the ball, or without it?')),
      col(8,'Your turn',ps('You are the 5. You had stepped into midfield, and now the ball is gone. Drag yourself to where the team needs you.'),drag('getback')))
 +end('Choose one team and count its back row twice: once when they have the ball in the other half, and once when they are defending near their own goal. If the numbers are different, find the player who moved.','With the ball, spread out.','Without it, squeeze together.','Always ask which moment you are looking at.','The change usually starts with one player.')]
S[k]=[
 h1('Why the shape keeps changing','Every team has at least two shapes')+idea('',['Rain: open the umbrella.','No rain: fold it up.'],A.umbrella),
 idea('A team does it too',['With the ball, spread out.','Without it, stay close.'],A.bigsmall,'With the ball, be big. Without it, be small.'),
 idea('Watch one team',['First they defend. Then they win the ball.','Count the rows again.'],board('two','Win the ball')),
 idea('One person gets up',['Then the others move too.'],A.sofashuffle),
 idea('One player moves',['Pick a player.','Watch the others move.'],explore('moves'),'Look for the player who left their row.'),
 idea('John Stones',['With the ball, he was in midfield.','Without it, he was in defence.'],A.city),
 idea('One photo',['The graphic shows one moment.','The match has many.'],A.film,'Ask: with the ball, or without it?'),
 idea('Your turn',['You are the 5. Your team lost the ball.','Where do you go?'],drag('getback'),'',last('Count the back row with the ball. Count it again without the ball.'))]

# ---------------------------------------------------------------- 1.7
k='the-four-moments'; INFO[k]=('The four moments','We have it, we lose it, they have it, we win it',A.TITLE['moments'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Who has the remote?',drop('You have the remote and all is well. Then you put it down for a second. Now your sister is choosing, and you are planning how to get it back.','The loudest part is always <b>in between</b>.'),A.remote),
       col(2,'Who has the ball?',ps('A match looks like two things taking turns: we attack, they attack. But there are a few seconds in between when <b>neither team is ready</b>.','Those seconds are called a <b>transition</b>.'),A.circle))
 +trio(('Two long moments','We have it, and they have it.'),('Two short ones','We lose it, and we win it.'),('Always shared','When you are losing it, they are winning it.'))
 +band('We have it. We lose it. They have it. We win it.'),

 big(3,'Once round the circle',board('around','Lose the ball'),
  ps('You are the green team. Follow the ball all the way round.'),
  ps('Look how far apart your team is when the pass is cut out. That is what makes the short moments <b>dangerous</b>.'))
 +table('What each moment is for',('Moment','What you want'),('We have it','Keep it, move them about and make a chance'),('We lose it','Chase it or drop back, and decide quickly'),('They have it','Protect your goal, and make them play where you want'),('We win it','Look forward first. Go if they are spread out')),

 pair(col(4,'The bus is leaving',ps('If the doors are still open, run. If it is halfway down the road, sprinting after it only makes you <b>tired as well as late</b>.'),A.bus),
      col(5,'The ball is gone',ps('You can chase it at once, all together. That is called <b>counter-pressing</b>. Or you can run back and get organised.'),A.chasedrop),'Just lost it: run, or wait?')
 +table('Both are good answers',('','What you get','What you risk'),('Chase it','You may win it close to their goal','One good pass leaves lots of you on the wrong side of the ball'),('Drop back','You are soon in your tidy shape','They have the ball, and time to use it'))
 +band('Chase it or drop back, but choose quickly.'),

 big(6,'Two passes and a shot',A.spain,
  ps('Sydney, the 2023 Women’s World Cup final, 29 minutes gone. England’s right wing-back, Lucy Bronze, dribbles inside and loses the ball. The wing behind her is <b>empty</b>.'),
  ps('Spain don’t wait. Ona Batlle plays it out to that side, Mariona Caldentey slides it on, and the left-back, <b>Olga Carmona</b>, runs past and shoots into the far corner. It was the only goal of the final.'))
 +wide('It was no fluke. No team at that World Cup won the ball back near the other goal more often than Spain.')
 +band('The gap is where somebody has just left.'),

 pair(col(7,'Go, or keep it?',ps('Winning the ball isn’t an order to charge. If the other team is already back, a <b>counter-attack</b> is just a quick way to lose it again.'),A.gokeep,rule('Are they still out of position? Then go. If not, keep it.')),
      col(8,'Your turn',ps('Your team has just lost the ball and wants it back at once. Tap the player who has to go first.'),tap('react')))
 +end('Each time the ball changes hands, count to five out loud and watch only the team that lost it. Do they swarm round the ball, or turn and run home? Warn whoever is on the sofa with you first.','There are four moments, and they go round in a circle.','The two short ones are called transitions.','After losing it, chase or drop back.','After winning it, go or keep it.')]
S[k]=[
 h1('The four moments','We have it, we lose it, they have it, we win it')+idea('',['You have the remote. You put it down.','Now who has it?'],A.remote),
 idea('A match goes round',['We have it. We lose it.','They have it. We win it.'],A.circle,'There are four moments.'),
 idea('Go round once',['You are the green team.','Follow the ball.'],board('around','Lose the ball')),
 idea('Run for the bus?',['Doors open: run.','Bus gone: wait.'],A.bus),
 idea('You lose the ball',['You can chase it.','Or you can go back.'],A.chasedrop,'Choose quickly.'),
 idea('Spain win the final',['England lost the ball. One side was empty.','Spain went there and scored.'],A.spain),
 idea('You win the ball',['Are they spread out? Go.','Are they back? Keep it.'],A.gokeep),
 idea('Your turn',['Your team wants the ball back.','Who goes first?'],tap('react'),'',last('When a team loses the ball, do they chase it or run back?'))]

# ---------------------------------------------------------------- 1.8
k='how-to-watch-a-match'; INFO[k]=('How to watch a match','What to look at when everybody else is watching the ball',A.TITLE['watch'])
N[k]=[
 title(*INFO[k])
 +pair(col(1,'Watch the cake',drop('Everyone is singing, and everyone is looking at the candles. That is a good moment to be the dog.','By the time somebody turns round, the <b>sausages</b> are gone.'),A.party),
       col(2,'Watch the ball',ps('The ball is the cake. You watch it, the camera watches it, and so do the defenders.','But one player has the ball and <b>twenty-one don’t</b>. Most of what happens next is being arranged by them.'),A.crowd))
 +trio(('On the ball','is what the player with it is doing.'),('Off the ball','is what everybody else is doing.'),('Three minutes','is about how long one player has the ball in a match, Johan Cruyff used to say.'))
 +band('Look where the ball isn’t.'),

 big(3,'Look at the far side',board('across','Pass to the left'),
  ps('A long pass from one side to the other is called a <b>switch of play</b>. On television it seems to come from nowhere.'),
  ps('If you had been watching the far side, you would have seen it coming. The 7 <b>never moved</b>. The defenders did all the work.'),'Try not to look at the ball. Look at the 7, right at the bottom.')
 +band('If everybody goes one way, look the other way.'),

 pair(col(4,'One thing at a time',ps('You don’t shop by staring at the whole supermarket. You look for milk, then eggs, then bread.','You will walk past a lot of biscuits. That is <b>fine</b>.'),A.shopping),
      col(5,'One question at a time',ps('Nobody can watch twenty-two players, and that includes people who do it for a living.','So choose one question, and <b>swap</b> when you have your answer.'),A.timeline),'You can’t watch everything')
 +trio(('What shape?','Count the rows, with the ball and without it.'),('Who has room?','Find the player who keeps getting time.'),('What changed?','Ask it after every goal and every substitution.'))
 +band('Ask one question at a time.'),

 big(6,'Three questions, one final',A.wideman,
  ps('Argentina against France, 2022. Ángel Di María stayed wide on the left, and he kept finding himself with <b>room</b>.'),
  ps('A midfielder ran inside France’s right-back and a full-back ran forward too. So France couldn’t get two people to him.'))
 +table('You could miss every goal and still tell this story',('Question','What you would have seen'),('What shape?','Argentina in a 4-3-3, with Di María wide on the left'),('Who has room?','Di María, who won a penalty and scored the second goal'),('What changed?','France took off two forwards before half-time, and later put four attackers up front. It finished 3–3, and Argentina won on penalties')),

 pair(col(7,'Go back ten seconds',ps('The replay starts when the glass hits the floor. The story started when somebody put it <b>on the edge of the table</b>.','Goals are the same. Ask where the attack found its first free player, before you blame the keeper.'),A.glass,rule('For every goal, go back ten seconds.')),
      col(8,'Your turn',ps('This time we have hidden the ball. Work out where it must be from where the defenders have gone. Then tap the attacker who could hurt them most.'),tap('hidden')))
 +end('Give the first ten minutes to shapes. Then, every time the ball goes to one wing, look at the other one and find the player waiting there. You are now watching a different match from everybody else in the room, and it is a better one.','Look where the ball isn’t.','Ask one question at a time.','After a goal or a substitution, ask what changed.','Before you blame anybody, go back ten seconds.')]
S[k]=[
 h1('How to watch a match','What to look at')+idea('',['Everybody looks at the cake.','Nobody sees the dog.'],A.party),
 idea('Everybody looks at the ball',['The defenders look at it too.','So the 7 is free.'],A.crowd,'Look where the ball isn’t.'),
 idea('Look at the far side',['Watch the 7, not the ball.'],board('across','Pass to the left')),
 idea('One thing at a time',['First milk. Then eggs. Then bread.'],A.shopping),
 idea('Three questions',['What shape? Who has room?','What changed?'],A.timeline,'Ask one question at a time.'),
 idea('Di María had room',['He stayed wide.','France couldn’t send two players to him.'],A.wideman),
 idea('Go back ten seconds',['The glass was already on the edge.','Goals start early too.'],A.glass),
 idea('Your turn',['Where is the ball?','Who could hurt them most?'],tap('hidden'),'',last('When the ball goes to one side, look at the other side.'))]
ORDER=list(N)
