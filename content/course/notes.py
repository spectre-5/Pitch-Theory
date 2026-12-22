"""The notes: how each lesson reads by default. A page sets two columns side by side, usually everyday life on the left and football on the right."""
import third as T
def pic(n): return f'<figure class="w" data-p="{n}"></figure>'
def rule(s,c=''): return f'<aside class="rule {c}"><b>Rule</b><p>{s}</p></aside>'
def ps(*a): return ''.join(f'<p>{x}</p>' for x in a)
def col(t,h,text,fig,after=''):
    """Three slots, so headings, words and drawings line up across the two columns."""
    return f'<section data-t="{t}">'+(f'<h3>{h}</h3>' if h else '<i></i>')+f'<div>{text}</div><div>{fig}{after}</div></section>'
def pair(a,b,head=''): return f'<div class="top">{f"<h2>{head}</h2>" if head else ""}<div class="pair">{a}{b}</div></div>'
def big(t,h,fig,a,b,lead=''): return f'<div class="big top" data-t="{t}"><h2>{h}</h2>'+(f'<p class="sub2">{lead}</p>' if lead else '')+f'{fig}<div class="two"><div>{a}</div><div>{b}</div></div></div>'
def trio(*a): return '<dl class="trio">'+''.join(f'<div><dt>{k}</dt><dd>{v}</dd></div>' for k,v in a)+'</dl>'
def title(h,sub,art): return f'<div class="title"><div><h1>{h}</h1><p class="sub">{sub}</p></div><svg viewBox="0 0 230 120" aria-hidden="true">{art}</svg></div>'
move=T.line(26,94,118,28,b=19)+T.line(118,28,150,94,a=17,b=19,bend=-26)+T.line(150,94,222,94,'run',17,0)+T.us(26,94,1)+T.us(118,28,2)+T.us(150,94,3)+T.them(86,94)
grid='<path class="hot-cell" d="M150 28H226V46H150Z"/><path class="pl" d="M2 10H226V110H2ZM76 10V110M150 10V110M2 28H226M2 46H226M2 74H226M2 92H226"/><path class="pin" d="M188 38C180 28 177 23 177 17A11 11 0 0 1 199 17C199 23 196 28 188 38Z"/><circle class="pinhole" cx="188" cy="17" r="4"/>'
def disc(n): return f'<svg viewBox="-14 -14 28 28" aria-hidden="true">{T.us(0,0,n)}</svg>'
def end(s,*lines): return f'<section class="end"><div><h2>If you only remember one thing</h2><p>{s}</p></div><div><h3>The rules again</h3><ol>'+''.join(f'<li>{x}</li>' for x in lines)+'</ol></div></section>'
opts='<div class="opts" role="group" aria-label="Choose a player">'+''.join(f'<button type="button" data-k="{k}" aria-pressed="false" aria-label="Player {k}">{k}</button>' for k in 'ABCD')+'</div><p class="say" aria-live="polite">One of the four is the third man.</p>'

third=[
 title('The third man','How to reach a player you can’t pass to',move)
 +pair(col(1,'A note in class','<p class="drop">You have a note for Maya, but the teacher is standing right between you. Throw it and it gets caught.</p><p>So you hand it to Sam, by the window. Sam can see you, and Sam can see Maya.</p>',T.note,ps('The teacher can only block <b>one line</b>. Going through Sam uses two others.')),
       col(2,'Now swap the desks for grass',ps('You are the 6, and you want the 8. An opponent is in the way. The 9 is further up, and can see you both.','Pass to the 9, who gives it to the 8 with one touch.'),T.grass))
 +trio((disc(6)+'The first man','starts it, and can’t reach the player they want.'),(disc(9)+'The second man','is the one everybody watches.'),(disc(8)+'The third man','is the one it was all for.'))
 +rule('If you can’t reach a player, find the teammate who can.','band'),

 pair(col(3,'The magician',ps('A magician lifts a cup. You look at it, because that is where something is happening. Meanwhile, the ball slides under a different one.'),T.cups),
      col(4,'The defenders',ps('When the ball goes to the 9, they all turn to look at the 9. For about a second, <b>nobody is watching the 8</b>.'),T.eyes),'Why nobody sees it coming')
 +'<p class="wide">Good teams use that second on purpose. The pass to the 9 isn’t really there to find the 9. It is there to turn every head.</p>'
 +rule('The ball pulls the eyes. Run where the eyes aren’t.','band'),

 pair(col(5,'Why the 9 gives it away',ps('Reversing a car into a street is hard. Driving into the same street forwards is easy.')+T.cars+ps('The 9 has their back to the goal. The 8 is <b>facing forward</b>, with the whole pitch in view. So the 9 lets the 8 drive.'),T.face,ps('This is also why a pass backwards is often a good one. Look at who gets it, and which way they are facing.')+rule('Give the ball to the player who can see the goal.')),
      col(6,'When to run',ps('In a relay, the next runner sets off while the baton is still coming, so they are already fast when they take it.')+T.relay+ps('The 8 does the same. The signal is the <b>first pass</b>, not the second. Try it.'),T.timing,rule('Start your run when the first pass leaves.'))),

 big(8,'The third man in a World Cup final',T.final,
  ps('Argentina against France, 2022. It is 1–0 after 36 minutes. Lionel Messi has French players around him, and flicks the ball to Julián Álvarez.','Álvarez plays it first time into the space ahead.'),
  ps('Who is running there? <b>Alexis Mac Allister.</b> He slides it across to Ángel Di María, and it is 2–0.','France were watching the pass and the player who got it. Nobody was watching the run.'))
 +'<table><caption>It is the classroom again</caption><thead><tr><th></th><th>In class</th><th>On the pitch</th><th>In the final</th></tr></thead><tbody><tr><th>Starts it</th><td>You</td><td>The 6</td><td>Messi</td></tr><tr><th>Passes it on</th><td>Sam</td><td>The 9</td><td>Álvarez</td></tr><tr class="hot"><th>The third man</th><td>Maya</td><td>The 8</td><td>Mac Allister</td></tr></tbody></table>',

 pair(col(7,'What can go wrong',ps('Carrying a sofa round a corner takes people who all turn at the same moment. The third man needs three players with the same idea.','If the 9 loses the ball, the 8 has already run past it, and the opponent is heading <b>straight at your goal</b>.'),T.lost,rule('Keep somebody behind the ball.')),
      col(9,'Your turn',ps('The 4 is passing to the 10, who has a defender on their back.','Who will be free after that? Tap a player.'),T.quiz,opts))
 +end('When a pass goes in to the striker’s feet, don’t look at the striker. Look around them for somebody who has started to run. Find them before the second pass does, and you are watching football like a coach.','Can’t reach a player? Find the teammate who can.','Run where the eyes aren’t.','Give it to the player who can see the goal.','Leave with the first pass.')]

pmap=[
 title('The pitch as a map','How to say exactly where the ball is',grid)
 +pair(col(1,'Finding Maya','<p class="drop">Maya rings from the park and says she is standing by a tree. It is true, and it is no help at all.</p><p>She needs to tell you two things: <b>how far along</b> the park she is, and <b>how far across</b>.</p>',pic('park')),
       col(2,'Finding the ball',ps('There are no trees on a pitch, so coaches imagine lines on it.','One set tells you how far a team has got. The other tells you how close to the middle they are.'),pic('map')))
 +trio(('How far along','is the <b>third</b>: own, middle or final.'),('How far across','is the <b>lane</b>: wing, half-space or centre.'),('Put together','they make an address, such as “left wing, final third”.'))
 +rule('Every place has two names: a third and a lane.','band'),

 big(3,'The thirds tell you the job',pic('cake'),
  ps('Carry a birthday cake from the kitchen to the table. It is the same cake all the way, but the job changes from room to room.'),
  ps('A pitch is the same. A brave pass can be brilliant in one third and a <b>terrible idea</b> in another.'),'Move the slider, and watch the ball above the cake.')
 +trio(('Own third','Don’t lose it. A mistake here is close to your goal.'),('Middle third','Get past people. This is where it is crowded.'),('Final third','Make a chance. A lost ball costs less here, so you can take a risk.'))
 +rule('Don’t lose it. Then get past people. Then make a chance.','band'),

 pair(col(4,'At the table',ps('Sit at the end by the wall, and you can only talk to a few people. Sit in the middle, and you can talk to everybody.'),pic('table')),
      col(5,'On the pitch',ps('On the wing, the <b>touchline</b> is the wall. In the centre you can play in any direction, but that is where the defenders wait.'),pic('directions')),'The lanes tell you your options')
 +'<p class="wide">Neither place is better. Teams go wide to find room, and come inside to find choices.</p>'
 +rule('The middle gives you choices. The wing gives you room.','band'),

 pair(col(6,'Which part of the map pays?',ps('At the Women’s Euro in 2025, 78 goals came from open play. That means no corners, free kicks or penalties.','Have a guess before you look.'),pic('goals'),rule('The part that pays is small, and in the middle.')),
      col(7,'They really do paint the lines',ps('In 2022, Vincent Kompany had extra lines marked on Burnley’s training pitches.','They help players see how well they are <b>sharing the pitch out</b>.'),pic('paint'),rule('If three of you are in one lane, one of you should move.'))),

 pair(col(8,'The map flips',ps('Face a friend, and your right isn’t their right. Thirds are the same: they belong to a <b>team</b>, not to the grass.','When the ball changes hands, every name swaps over.'),pic('flip'),rule('Before you name a place, ask who has the ball.')),
      col(9,'Your turn on the radio',ps('Three calls are coming in, and your team attacks to the right.','Tap the part of the pitch that fits.'),pic('radio')))
 +end('For five minutes of the next match you watch, say nothing but addresses. “Left wing, middle third. Centre, middle third.” Then notice which one the ball keeps coming back to.','A place has two names: a third and a lane.','The third tells you the job.','The lane tells you your options.','Ask who has the ball first.')]
