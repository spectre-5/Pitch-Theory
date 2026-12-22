export default {
  n: 2, name: 'Build up', dek: 'Get out from the back with the ball, whatever the press looks like.',
  testDek: 'Five presses. Find the way out of each one.',
  lessons: [
    {
      id: 'free-player', name: 'Find the free player', dek: 'Count their first line, then find who is spare.', label: 'Principle', src: ['thesisSpace', 'cvPos', 'fifaKeeper'],
      idea: ['Before the first pass, count. If two of them press and three of you are building, including the goalkeeper, somebody is free.', 'The free player is often not the nearest one. Moving the ball makes the pressing players choose, and the choice shows you who is open.'],
      cost: 'Every pass near your own goal is a risk. If you cannot find the spare player quickly, the numbers stop helping you.',
      real: ['Goalkeepers took 52% of goal kicks in the 2026 World Cup group stage, against 91% in 2022. In the rest a defender starts, which leaves the goalkeeper free as an extra passer.', '[[m:de-zerbi|Roberto De Zerbi]] is known for having a centre-back stand still on the ball until somebody comes.'],
      task: 'Set build-up height to “Deep to invite the press” in the builder. Watch how many of them come, and who that leaves free.', read: 'build-up-shapes',
      scenes: [
        { T: 'build', O: 'oPress2', ow: '9:21,26 10:25,37', ball: 2, q: 'Two of them press. One is on you, one is screening the midfielder. Who is free?',
          opts: [
            { t: 'The midfielder in front of you', ok: 0, play: ['b>o10 o10:24,29.5 | The screen steps across.'], why: 'That lane is the one they are guarding. They want you to try it.' },
            { t: 'The other centre-back, through the goalkeeper', ok: 2, play: ['b>0 o9:14,29 | The goalkeeper is the third player.', 'b>3 3:19,46 | They cannot cover all three of you.', '3:31,47 o10:27,42 | And there is grass ahead.'], why: 'Three against two. You could not pass straight across, so the goalkeeper made the angle.' },
            { t: 'The full-back on this side', ok: 1, play: ['b>1 o5:32,9 | The winger was waiting for it.'], why: 'It keeps the ball, but near the line with a winger arriving. That is where a press wants you to go.' }
          ] },
        { T: 'build', O: 'oPress3', ow: '8:19,20 9:27,33 10:20,47', ball: 0, q: 'Now three press. Both centre-backs are covered and so is the midfielder. Who is free?',
          opts: [
            { t: 'The right-back, over the first line', ok: 2, play: ['B>4 o10:24,54 | Over the winger’s head.', '4:36,60 o7:42,52 | One pass has beaten three players.'], why: 'Their winger went inside to press, so the full-back was left. When the first line grows, the free player is further away.' },
            { t: 'The centre-back', ok: 0, play: ['b>3 o10:18.8,45.5 | They arrive with the ball.', 'b>o10 3:16,43 | And it is lost in front of goal.'], why: 'This was the free player against two. Against three it is a trap.' },
            { t: 'Long to the striker', ok: 1, play: ['B>9 5:32,38 o2:65,33 | A fair fight, at best.'], why: 'It avoids the danger, and sometimes that is enough. But you had a free player and gave them a duel instead.' }
          ] }
      ]
    },
    {
      id: 'build-shapes', name: 'Build-up shapes', dek: 'Choose the first line to suit the press.', label: 'Principle', src: ['fifaThree', 'fifaKeeper'], read: 'build-up-shapes',
      idea: ['A useful rule of thumb is one more than they press with. Against two, build with three. Against one, two is enough and the spare player can go higher.', 'The third player can come from midfield, from full-back or from goal. Who it is matters less than when they arrive.'],
      cost: 'Each extra player at the back is one fewer ahead of the ball. A safe first pass is worth little if there is nobody to give the second one to.',
      real: ['At the 2026 World Cup, FIFA’s analysts showed France making a back three by dropping a midfielder. The same three were then in place if the ball was lost.', '[[m:amorim|Ruben Amorim]] and [[m:conte|Antonio Conte]] start with three, so nobody has to move.'],
      task: 'In the builder, build up with a 4-3-3 against a team that presses with two. Change one midfielder’s role so that three start the move.',
      scenes: [
        { T: 'build', O: 'oPress2', ow: '9:23,27 10:23,41', ball: 2, q: 'Two strikers press your two centre-backs. Drag the holding midfielder to help.',
          place: { who: 5, spots: [
            { at: [13, 34], r: 5, ok: 2, play: ['b>5 | Now it is three against two.', 'b>3 3:20,48 | The far side is open.', '3:32,49 | And away.'], why: 'Between the centre-backs you make a line of three, and two pressers cannot cover it.' },
            { at: [30, 34], r: 6, ok: 1, play: ['b>0 o9:15,29 | The goalkeeper has to be the third player.'], why: 'This can work if your goalkeeper is good on the ball. You have kept a player ahead, but the first pass is harder.' },
            { at: [44, 34], r: 7, ok: 0, play: ['b>1 o5:32,9 o9:20.5,19 | Everyone is covered, so it goes wide and gets stuck.'], why: 'You moved away from the problem. Two against two at the back is not enough to play out.' }
          ], miss: { why: 'Count the first line. Two of yours against two of theirs needs one more, and the place for them is between the centre-backs.', show: true } } },
        { T: 'build', tw: '5:22,34 0:8,34', O: 'oPress2', ow: '9:29,34 10:43,34', ball: 2, q: 'This team presses with one. Your midfielder has dropped again. Where are they more use?',
          place: { who: 5, spots: [
            { at: [36, 33], r: 4.5, ok: 2, play: ['2:27,24 o9:29,29 | The centre-back can just walk forward.', 'b>5 5:36,28 | And now there is somebody to pass to.'], why: 'Two already beat one. The extra player belongs behind their striker, where the next pass goes.' },
            { at: [14, 34], r: 6, ok: 0, play: ['b>5 | Three against one.', 'b>3 o9:26,40 | Easy passes, and nobody ahead to receive one.'], why: 'Very safe, and very slow. You have two spare players at the back and one too few in midfield.' },
            { at: [25, 42], r: 5, ok: 1, play: ['b>5 | You have the ball, but you are still in front of their striker.'], why: 'It is a pass. It does not get you past anybody.' }
          ], miss: { why: 'One presser needs only two of yours to beat. Put the midfielder beyond that presser, in the middle.', show: true } } }
      ]
    },
    {
      id: 'third-man', name: 'The third man', dek: 'Reach a marked player through somebody else.', label: 'Principle', src: ['fifaThird', 'thesisSpace'], read: 'third-man',
      idea: ['You want to reach a team-mate, but a defender blocks the line. So you play to somebody else, who lays it off first time to the player you wanted all along.', 'Defenders watch the ball. While it goes in and comes back, the third player gets free, already facing forward.'],
      cost: 'Three players have to see the same thing at the same time. A heavy touch or a late run gives the ball away in the middle.',
      real: ['FIFA’s coaching page asks for a firm first pass, a bounce pass in as few touches as possible, and a run timed so nobody can track it.', 'You will see it in the teams of [[m:guardiola|Pep Guardiola]] and [[m:de-zerbi|Roberto De Zerbi]] more than most.'],
      task: 'Set the build-up route to “Through midfield” and watch the first three passes. Look for the one that goes in and straight back out.',
      scenes: [
        { T: 'build', O: 'oPress2', ow: '9:20,30 10:23.5,39 7:42,44 8:44,58', ball: 3, q: 'You want your holding midfielder on the ball, but a striker blocks the line. How do you get it there?',
          opts: [
            { t: 'Pass anyway, but harder', ok: 0, play: ['b>o10 | Straight into the striker.'], why: 'Speed does not help when somebody is standing in the way.' },
            { t: 'Into the other midfielder, who sets it back', ok: 2, play: ['b>7 7:35,48 o7:39,47.5 | In, with a marker following.', 'b>5 5:32,37 | And out, first time.', '5:43,36 o6:46,31 | Free, and facing forward.'], why: 'The marker followed the ball and the striker had already been passed. That is the third man.' },
            { t: 'Wide to the full-back', ok: 1, play: ['b>4 7:40,49 o7:43,47 o8:33,60 | Kept, but outside the press and not through it.'], why: 'A sound choice if the middle is closed. Here it was open, you just needed one more player to reach it.' }
          ] },
        { T: 'attack', tw: '9:79,34', O: 'oMid', ball: 5, lead: ['b>9 9:75,33.5 o2:78.5,32 6:75,21 | The striker comes short and the centre-back follows.'], q: 'The striker has a defender in their back. Who is the third man?',
          opts: [
            { t: 'Nobody, turn with it', ok: 0, play: ['b>o2 o2:77,33 9:74.5,35.5 | The defender is too tight.'], why: 'Turning into a defender is the hard way to do an easy thing. The free player can already see the goal.' },
            { t: 'The midfielder running past', ok: 2, play: ['b>6 6:78,24 o1:80,18 | Laid off into the run.', '6:89,27 9:80,37 | Through the hole the centre-back left.'], why: 'The defender stepped out, so there is a gap behind. The player arriving from the side is the one who can use it.' },
            { t: 'The player who passed it in', ok: 1, play: ['b>5 5:62,35 | Back where it started.'], why: 'That is a wall pass. It is safe, and it does move them, but you end up facing the same block.' }
          ] }
      ]
    },
    {
      id: 'full-back-inside', name: 'The full-back inside', dek: 'An extra midfielder, and an empty wing.', label: 'Choice', src: ['pepInvert', 'thesisSpace'], read: 'inverted-full-back',
      idea: ['When a full-back steps into midfield you gain a player where the game is decided. Their winger has to choose between following inside and staying out.', 'It is one coach’s answer, not a rule. The width then has to come from the winger, and the space on the flank has to be somebody’s job.'],
      cost: 'If the ball is lost, the flank is empty. A quick winger who stays high is exactly the wrong opponent for it.',
      real: ['[[m:guardiola|Pep Guardiola]] has explained in interviews why he uses full-backs inside and why he trusted a young one with the job. [[m:arteta|Mikel Arteta]] has used it too.', '[[m:conte|Antonio Conte]] goes the other way. His wide players stay wide and run the whole flank.'],
      task: 'In the builder, give one full-back an inside role and leave the other wide. Look at the build-up shape, then at who covers the flank.',
      scenes: [
        { T: 'build', O: 'oPress2', ow: '9:25,29 10:26,37 5:43,13 6:42,27 7:43,41', ball: 2, q: 'They have your midfield matched. Drag the left-back to where they change that.',
          place: { who: 1, spots: [
            { at: [31, 21], r: 4.5, ok: 2, play: ['b>1 o6:38,24 | One more in the middle than they expected.', 'b>6 6:43,18 | Their midfielder came out, so the next one is free.'], why: 'Their two central midfielders now have too many to watch. Whoever they leave gets the ball.' },
            { at: [25, 8], r: 6, ok: 1, play: ['b>1 o5:32,9 | Their winger comes, and it is one against one.'], why: 'The ordinary place, and a safe one. It does not change the numbers in midfield.' },
            { at: [46, 6], r: 7, ok: 0, play: ['b>0 o9:15,31 | You are out of reach, so it goes back.'], why: 'High and wide is your winger’s place. The build-up has just lost a player.' }
          ], miss: { why: 'The problem is in the middle, just behind their two strikers. That is where one more player hurts them.', show: true } } },
        { T: 'build', tw: '1:30,20 5:32,38 2:18,28', O: 'oPress2', ow: '9:26,40 5:36,6 10:28,30', ball: 6, lead: ['b>o6 6:42,26 | The ball is lost with the full-back inside.'], q: 'Their winger stayed wide and high. What does the left-back do now?',
          opts: [
            { t: 'Press the ball in the middle', ok: 0, play: ['b>o5 1:38,24 6:43,28 o5:32,6 | One pass, and the whole flank is open.', 'o5:18,10 2:14,24 | Nobody can get there.'], why: 'Tempting, because the ball is close. But the space that hurts you is the one you left.' },
            { t: 'Sprint back to the flank', ok: 2, play: ['b>o5 1:27,11 | Back in time to meet the winger.', 'o5:29,5 1:24.5,9 2:16,22 | Slowed down, with cover arriving.'], why: 'Going inside is only half the job. The other half is getting back, and it starts the moment the ball is lost.' },
            { t: 'Leave it to the centre-back', ok: 1, play: ['b>o5 2:22,14 1:22,27 | The centre-back goes out, and you fill in behind.'], why: 'Many teams do it this way, and it can work. It needs a quick centre-back and it opens the middle for a moment.' }
          ] }
      ]
    },
    {
      id: 'goalkeeper', name: 'The goalkeeper’s choice', dek: 'Short, through the press, or over it.', label: 'Principle', src: ['fifaKeeper', 'uefaMan2'],
      idea: ['The goalkeeper decides last and sees the most. The question is how many of them have come forward.', 'If few press, go short. If many press, there are fewer of them behind the ball, and the longer pass becomes the good one. Long is not a failure when it goes to the right place.'],
      cost: 'A long pass is harder to complete, and a short one lost is a chance against you. Neither is the safe option by itself.',
      real: ['Bayern met PSV’s man-to-man press in the Champions League by going over it. Their goalkeeper played 63% of his passes long that night, against 37% on average in the seven matches before, and one of them led to the winning goal.', '[[m:guardiola|Pep Guardiola]] and [[m:slot|Arne Slot]] both want a goalkeeper who can do either.'],
      task: 'Play one match in the builder with the route set to “Long to the forwards” against a team that presses high, then one against a team that does not press.',
      scenes: [
        { T: 'build', O: 'oPress3', ow: '8:20,22 9:14,33 10:20,46 5:27,10 7:27,58 6:32,33 1:58,8 2:64,33 3:60,46 4:58,60', ball: 0, q: 'They have pushed up man for man. Six of them are near your box. Where should the ball go?',
          opts: [
            { t: 'Short to a centre-back', ok: 0, play: ['b>2 o8:18.8,23 | There is a player on every one of you.', 'b>o8 2:16,25.5 | And it is lost.'], why: 'They want this pass. When everyone near you is marked, near is not safe.' },
            { t: 'Over them, to the striker', ok: 2, play: ['B>9 9:58,33 o2:60,33 6:48,26 7:48,42 | One against one, with runners arriving.', 'b>7 7:53,42 | The second ball is yours.'], why: 'Six of them came to press, so there are few left behind. The pass skips all six.' },
            { t: 'Chipped to a full-back', ok: 1, play: ['B>1 1:23,6 o5:25,8 | It arrives, but so does the marker.'], why: 'Against a looser press this is the way out. Here the full-back is marked as well.' }
          ] },
        { T: 'build', O: 'oMid', ow: '9:44,30 10:44,38 5:58,14 6:56,28 7:56,40 8:58,54 1:74,15 2:75,28 3:75,40 4:74,53', ball: 0, q: 'This team stands off and waits near halfway. Where should the ball go?',
          opts: [
            { t: 'Over them, to the striker', ok: 0, play: ['B>o2 o2:67,32 9:64,34 | Four defenders, and one of yours.'], why: 'Nobody came forward, so there is nobody to skip. You have given the ball to a set defence.' },
            { t: 'Hold it until they come', ok: 1, play: ['0:13,34 | Some teams do wait, to draw them out.'], why: 'It can work against a team that loses patience. If they do not, nothing happens.' },
            { t: 'Short, and walk forward', ok: 2, play: ['b>2 | Free.', '2:31,24 5:40,33 1:36,7 | Thirty metres without a challenge.'], why: 'They have given you the space, so take it. The harder question comes later, when you reach their block.' }
          ] }
      ]
    }
  ],
  test: [
    { T: 'build', O: 'oPress2', ow: '9:22,42 10:26,33', ball: 3, q: 'Two press. One is on you, the other screens the midfielder. What is the way out?',
      opts: [
        { t: 'Back to the goalkeeper, then the other side', ok: 2, play: ['b>0 o9:14,38', 'b>2 2:20,22', '2:32,22'], why: 'Three against two. The goalkeeper is the extra player, and the far centre-back is the free one.' },
        { t: 'Through to the midfielder', ok: 0, play: ['b>o10 o10:23.5,39'], why: 'The second striker is standing there for that pass.' },
        { t: 'Dribble past the striker', ok: 0, play: ['b>o9 o9:19.4,43'], why: 'If it goes wrong there is only the goalkeeper behind you. A pass solves it without the risk.' }
      ] },
    { T: 'build', tw: '5:15,34', O: 'oPress3', ow: '8:19.5,22 9:18.5,33.5 10:20,46', ball: 0, q: 'You built with three and they pressed with three. What is the best change?',
      opts: [
        { t: 'Bring one more midfielder back', ok: 1, why: 'Four against three gives you the extra player, so it can work. It also brings one more opponent and leaves fewer ahead.' },
        { t: 'Use the space they left: find a full-back over the top', ok: 2, play: ['B>4', '4:36,58'], why: 'Three of them are high and narrow, so the outside is empty. The spare player has moved there.' },
        { t: 'Keep the shape and pass faster', ok: 0, why: 'Three against three has no spare player to find, however quick the pass.' }
      ] },
    { T: 'attack', tw: '9:79,35', O: 'oMid', ball: 5, lead: ['b>9 9:75,35 o3:78.4,36.5 7:74,47'], q: 'The striker has come short with a centre-back behind them. What is the third-man pass?',
      opts: [
        { t: 'Lay it to the midfielder running into the gap', ok: 2, play: ['b>7 7:79,44', '7:90,41'], why: 'The centre-back left the line, and the midfielder is already facing goal.' },
        { t: 'Turn and shoot', ok: 0, play: ['b>o3 o3:77,35.3 9:74.5,33'], why: 'With a defender that close, the turn is the hardest option on the pitch.' },
        { t: 'Back to the player who gave it', ok: 1, play: ['b>5'], why: 'You keep it, and that is all. The gap closes.' }
      ] },
    { T: 'build', tw: '1:31,21', O: 'oPress2', ow: '5:40,5', ball: 2, q: 'Your left-back plays inside. Their left-over winger is quick and never tracks back. What is the main risk?',
      opts: [
        { t: 'Too few players in midfield', ok: 0, why: 'The opposite. Midfield is what you gained.' },
        { t: 'The flank behind the full-back, if you lose the ball', ok: 2, why: 'That is the price of the idea. Decide before the match who covers it.' },
        { t: 'The left winger has nobody to pass to', ok: 1, why: 'The winger is more alone, so it is a cost. The bigger one comes when you lose the ball.' }
      ] },
    { T: 'build', O: 'oPress3', ow: '8:20,22 9:13,34 10:20,46 5:27,10 7:27,58 6:32,33 1:58,8 2:64,32 3:60,45 4:58,60', ball: 0, q: 'Everyone near your goalkeeper is marked. What does that tell you?',
      opts: [
        { t: 'There is space further up, so go long', ok: 2, play: ['B>9 9:58,35 6:49,27 7:49,43'], why: 'Every player pressing you is one fewer at the back. Count who came, and you know what they left.' },
        { t: 'You need to pass short more quickly', ok: 0, play: ['b>3 o10:18.8,45', 'b>o10 3:16,42.5'], why: 'With a marker on each player, quick passes only move the problem.' },
        { t: 'Kick it out of play and reset', ok: 1, why: 'Better than losing it in front of goal. But you had a real way out.' }
      ] }
  ]
};
