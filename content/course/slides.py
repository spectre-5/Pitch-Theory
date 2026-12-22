"""The easy-read version: one idea on a slide, very few words. Lessons 2.9 and 1.2 are here; the rest of Level 1 is in level1.py."""
import third as T
def pic(n): return f'<figure class="w" data-p="{n}"></figure>'
P=lambda ps:''.join(f'<p>{p}</p>' for p in ps)
rule=lambda s:f'<aside class="rule"><b>Rule</b><p>{s}</p></aside>'
def idea(title,words,fig,r='',extra=''): return '<div class="idea"><div>'+(f'<h2>{title}</h2>' if title else '')+P(words)+f'</div><div>{fig}</div>{rule(r) if r else ""}</div>{extra}'
def end(s): return f'<section class="end"><h2>If you only remember one thing</h2><p>{s}</p></section>'
opts='<div class="opts" role="group" aria-label="Choose a player">'+''.join(f'<button type="button" data-k="{k}" aria-pressed="false" aria-label="Player {k}">{k}</button>' for k in 'ABCD')+'</div><p class="say" aria-live="polite">One of the four is the third man.</p>'
slides_t=[
 '<h1>The third man</h1><p class="sub">How to reach a player you can’t pass to</p>'+idea('',['You have a note for Maya.','The teacher is in the way.','Give it to Sam. Sam gives it to Maya.'],T.note),
 idea('Now swap the desks for grass',['The 6 can’t pass to the 8.','So the 6 passes to the 9.','The 9 passes to the 8. The 8 is the <b>third man</b>.'],T.grass,'If you can’t reach a player, find the teammate who can.'),
 idea('Watch the cup',['You look at the cup that moves.','You miss the ball.'],T.cups),
 idea('Every head turns',['Everybody looks at the ball.','Nobody looks at the 8.','Now the 8 can run.'],T.eyes,'The ball pulls the eyes. Run where the eyes aren’t.'),
 idea('Why the 9 gives it away',['The 9 can’t see the goal.','The 8 can.','So the 9 gives the ball to the 8.'],T.face,'Give the ball to the player who can see the goal.'),
 idea('When to run',['Go when the first pass goes.','Not before. Not after.','Try it.'],T.timing,'Start your run when the first pass leaves.'),
 idea('What can go wrong',['The 9 can lose the ball.','Then the 8 is too far forward to help.'],T.lost,'Keep somebody behind the ball.'),
 idea('The third man in a World Cup final',['Messi passes to Álvarez.','Everybody watches them.','<b>Mac Allister</b> is the third man. He sets up the goal.'],T.final),
 idea('Your turn',['The 4 passes to the 10.','Who is free next? Tap a player.'],T.quiz+opts,'',end('Don’t watch the striker. Look for the runner.'))]
slides_m=[
 '<h1>The pitch as a map</h1><p class="sub">How to say exactly where the ball is</p>'+idea('',['Maya is by a tree. Which tree?','Ask two things.','How far along? How far across?'],pic('park')),
 idea('A pitch works the same way',['Coaches draw lines on the pitch.','Three thirds. Five lanes.'],pic('map'),'Every place has two names: a third and a lane.'),
 idea('The thirds tell you the job',['Carry the cake to the table.','The job changes in each room.','Move the slider.'],pic('cake'),'Don’t lose it. Then get past people. Then make a chance.'),
 idea('Where you sit matters',['By the wall: a few people.','In the middle: everybody.'],pic('table')),
 idea('The lanes tell you your options',['On the wing you have fewer passes.','In the centre you have more passes, and more defenders.'],pic('directions'),'The middle gives you choices. The wing gives you room.'),
 idea('Which part of the map pays?',['Look at 78 goals.','Where were they shot from? Guess first.'],pic('goals'),'The part that pays is small, and in the middle.'),
 idea('They really do paint the lines',['Some teams paint the lanes on the grass.','Then players can see if they are too close together.'],pic('paint'),'If three of you are in one lane, one of you should move.'),
 idea('The map flips',['Your end is their end, the other way round.','When you lose the ball, the names swap.'],pic('flip'),'Before you name a place, ask who has the ball.'),
 idea('Your turn on the radio',['Your team attacks to the right.','Read the call. Tap the right place.'],pic('radio'),'',end('Watch a match. Say where the ball is: “left wing, middle third”.'))]
