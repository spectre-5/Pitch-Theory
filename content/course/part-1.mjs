export default {
  n: 1, name: 'Read the game', dek: 'See what is happening before you decide what to do about it.',
  testDek: 'Five short moves you have not seen. Say what is going on in each.',
  lessons: [
    {
      id: 'moments', name: 'The moments of a match', dek: 'Attack, defence and the seconds in between.', label: 'Principle', src: ['faPhases', 'uefaFour', 'fifaEfi'],
      idea: ['A match keeps moving between four moments: you have the ball, you have just lost it, they have it, you have just won it. Set plays are a fifth, with their own rules.', 'The first question is always which moment you are in. The two short ones, just after the ball changes hands, decide a lot, because one side is still spread out from attacking.'],
      cost: 'Going forward at every turnover means giving the ball straight back when the other side is already set.',
      real: ['UEFA’s observers, Erik ten Hag among them, broke down a set of Champions League semi-finalists by these same four moments.', '[[m:klopp|Jürgen Klopp]] built teams around the two short moments. [[m:guardiola|Pep Guardiola]] builds his around having the ball, so that the short moments are easier to control.'],
      task: 'Open the builder and find the turnovers instructions. Play one match on “Counter at once” and the same match on “Keep it and settle”, and see how the chances change.',
      scenes: [
        { T: 'block', O: 'o_attack', ow: '9:30,36 5:46,36 2:54,40', ball: 6, q: 'You have just won the ball. Their full-backs are up the pitch. What now?',
          opts: [
            { t: 'Forward, into the space they left', ok: 2, play: ['b>9 9:62,20 | The striker goes before they can turn.', '9:75,23 10:63,42 5:51,14 | Two against two, with room to run into.'], why: 'They are still in their attacking positions. For a few seconds there is more space ahead of you than you will get at any other time.' },
            { t: 'Out to the wing, then look', ok: 1, play: ['b>5 o4:46,13 | Safe, but it takes a moment.', 'o5:45,32 o6:42,42 o7:42,22 | They use that moment to get back.'], why: 'You keep the ball, which is worth something. The gap behind them closes while you do it.' },
            { t: 'Into the striker who is marked', ok: 0, play: ['b>o2 o2:50,37 10:47,42 | Their centre-back reads it and steps in.'], why: 'Forward is right, but the pass has to go where the space is, not into the one player who is covered.' }
          ] },
        { T: 'mid', O: 'oMid', ball: 5, q: 'You win it again, but this time all ten of them are behind the ball. What now?',
          opts: [
            { t: 'Force it into the striker', ok: 0, play: ['b>o6 o6:64,33 | Two midfielders close the lane.'], why: 'The rush only makes sense while they are out of place. Here they are not.' },
            { t: 'Keep it, and move them first', ok: 2, play: ['b>2 | Back, so everyone can take up position.', 'b>1 1:50,9 | Then out to the free side.'], why: 'The short moment is over before it began. This is now an ordinary attack, so settle, spread out and make them move.' },
            { t: 'Straight out to the winger', ok: 1, play: ['b>8 o1:75,9 | It arrives, but the winger is alone.'], why: 'The ball is safe and high. With nobody up in support, one defender is enough to stop it.' }
          ] }
      ]
    },
    {
      id: 'with-the-ball', name: 'Principles with the ball', dek: 'Go forward if you can. If you can’t, make it possible.', label: 'Principle', src: ['faTen', 'faIn'],
      idea: ['The FA teaches five principles for the team with the ball: penetration, creating space, movement, support and creativity.', 'They work as a list of questions. Can we go forward? If not, who can make the space, who can move into it, and does the player on the ball have help?'],
      cost: 'Every player who goes to help leaves a place empty. Too much support crowds the ball and brings more defenders with it.',
      real: ['The order matters to coaches with very different teams. [[m:de-zerbi|Roberto De Zerbi]] waits for the opponent to come and then goes through. [[m:postecoglou|Ange Postecoglou]] wants the forward pass as soon as it is there.'],
      task: 'In the builder, set the tempo to “Patient” and then to “Quick” with the same team. Note which one creates the better chance, and say which principle it leaned on.',
      scenes: [
        { T: 'attack', O: 'oMid', ow: '1:82,10 5:72,8', ball: 8, q: 'Your winger is stuck against two. Drag the midfielder to where they help most.',
          place: { who: 6, spots: [
            { at: [75, 15], r: 5, ok: 2, play: ['b>6 | An angle inside, away from both defenders.', 'b>5 5:63,31 10:88,63 | And the ball is out of the corner.'], why: 'Close enough for a simple pass, and off to one side so the defender cannot block it. That is support.' },
            { at: [77, 4], r: 3.5, ok: 1, play: ['b>6 o5:73.5,5 | It works, but the second defender is already there.'], why: 'The pass is easy, but you have brought the trouble with you. Three of you are now in one corner.' },
            { at: [84, 20], r: 5, ok: 0, play: ['b>o1 o1:82.7,10 | The defender is standing in the way.'], why: 'You are free, but hidden. If the player on the ball cannot see a clear line to you, you are not helping.' }
          ], miss: { why: 'From there you are too far away to be a pass. Come nearer, and to one side of the defenders.', show: true } } },
        { T: 'attack', tw: '9:79,33 5:62,30', O: 'oMid', ow: '2:80,24 3:80,42 1:78,11 6:66,32', ball: 6, q: 'Now the gap between their centre-backs is open. What do you want first?',
          opts: [
            { t: 'The pass through the gap', ok: 2, play: ['b>9 9:90,33 | The run and the pass go together.', 's>104.5,31 | One touch, and a shot.'], why: 'Penetration comes first. Everything else is there to make this pass possible, so when it is on, play it.' },
            { t: 'The short pass back for support', ok: 1, play: ['b>5 5:60,24 o2:80,29 o3:80,38 | They close the gap.'], why: 'Nothing is lost, but the best moment of the move is. Support is for when you cannot go forward.' },
            { t: 'Wide, to stretch them more', ok: 0, play: ['b>8 8:77,4 o1:80,8 o2:81,27 | The gap has gone, and the winger is marked.'], why: 'They were already stretched. Making space is only useful if somebody then uses it.' }
          ] }
      ]
    },
    {
      id: 'without-the-ball', name: 'Principles without the ball', dek: 'Press, delay, cover, stay compact, and keep your head.', label: 'Principle', src: ['faOut', 'faTen'],
      idea: ['The FA’s five for the defending side are delaying, pressing, cover and balance, compactness, and control and restraint.', 'The nearest player decides between two of them. With help close by, press. Without it, delay: stay between the ball and the goal, slow the attacker down and let the others get back.'],
      cost: 'Delaying gives up ground, and it only works if team-mates use the time. Pressing gives up the space behind you.',
      real: ['[[m:simeone|Diego Simeone]]’s teams are known for compactness and patience. [[m:gasperini|Gian Piero Gasperini]]’s press all over the pitch and accept the space that leaves.'],
      task: 'In the builder, compare “Drop off” and “Step up” for how the block behaves. Say which principle each one is.',
      scenes: [
        { T: 'block', tw: '4:29,55 3:24,42 8:47,50', O: 'o_attack', ow: '8:35,60 9:27,34 1:50,57 6:34,45', ball: 'o8', q: 'Their winger runs at your full-back. Your midfielder is still too far away to help. What should the full-back do?',
          opts: [
            { t: 'Go and win it', ok: 0, play: ['4:33.4,58 o8:29,63 | One step past, and nobody is behind you.', 'o8:16,57 3:18,45 | The winger is in.'], why: 'If you miss, there is no cover. A tackle you do not have to make is a risk you do not have to take.' },
            { t: 'Hold them up and wait', ok: 2, play: ['o8:30,60 4:25,56 8:36,54 | Show them the outside, keep your distance.', 'o8:28,61 4:24,57 8:31,56 | Now it is two against one.'], why: 'That is delaying. You gave up a few metres and got a second defender in return.' },
            { t: 'Run back to the penalty area', ok: 1, play: ['o8:25,57 4:17,48 3:16,41 | You are goal-side, but the winger is not under any pressure.'], why: 'You protected the goal, which matters most. You also gave the winger all the time they wanted to pick a cross.' }
          ] },
        { T: 'block', tw: '4:29,57 3:24,46 8:39,58 7:36,48', O: 'o_attack', ow: '8:34,62 9:22,36 1:50,57 6:42,45', ball: 'o8', q: 'Same winger, but now your midfielder is right behind them and a centre-back covers you. What now?',
          opts: [
            { t: 'Press together', ok: 2, play: ['4:32.4,60.4 8:36,61 o8:34,63 | Nowhere to go but the touchline.', 'b>4 o8:35.5,65 | The ball comes loose and it is yours.'], why: 'Help is there on both sides and the line does the rest. With cover, waiting only lets them out.' },
            { t: 'Keep delaying', ok: 1, play: ['b>o1 | They turn round and play back out.'], why: 'No harm done. But you had them caught, and you let them go.' },
            { t: 'Leave it to the midfielder', ok: 0, play: ['4:22,52 o8:27,62 8:33,60 | The winger runs into the space you left.'], why: 'The nearest player leads the press. If you back away, the help behind them has nothing to help with.' }
          ] }
      ]
    },
    {
      id: 'shape', name: 'Shape, not formation', dek: 'The numbers on the team sheet are only a starting point.', label: 'Principle', src: ['analysts', 'fifaThree', 'uefaPro'],
      idea: ['A formation is where the players line up. Shape is where they actually stand, and it changes with the ball. A 4-3-3 can attack as a 3-2-5 and defend as a 4-4-2.', 'So describe a team twice: once with the ball, once without. Then ask how long it takes to get from one to the other.'],
      cost: 'The further apart the two shapes are, the longer the run between them, and the more space there is while it happens.',
      real: ['Eighteen analysts working in Spanish professional football told researchers they treat formations as flexible reference points, not as a team’s identity.', '[[m:arteta|Mikel Arteta]] and [[m:luis-enrique|Luis Enrique]] both start from a 4-3-3 here, and neither attacks in one.'],
      task: 'Pick a 4-3-3 in the builder and look at each phase in turn. Write down the shape you see in build-up and in the block.', read: 'total-football',
      scenes: [
        { T: 'attack', tw: '4:52,56', O: 'oMid', ball: 5, q: 'You have five players up front already. Drag the left-back to complete a 3-2-5.',
          place: { who: 1, spots: [
            { at: [59, 23], r: 5.5, ok: 2, play: ['b>1 | Three behind, two in midfield, five ahead.', 'b>6 6:74,17 | The extra midfielder finds a way forward.'], why: 'Beside the holding midfielder you help build the attack, and you are close to the middle if the ball is lost.' },
            { at: [57, 9], r: 6, ok: 1, play: ['b>1 o5:64,11 | Safe and simple, but only one player is left in midfield.'], why: 'This is a 4-1-5. It keeps the width, at the price of leaving one player to hold the middle.' },
            { at: [76, 10], r: 6, ok: 0, play: ['b>o5 o5:67.5,21 6:76,24 | Six ahead of the ball, and no short pass.'], why: 'The winger already has that lane. You are in each other’s way and there is a hole behind you both.' }
          ], miss: { why: 'Count the lines again: three at the back, two in front of them, five high up. The missing player is the second midfielder.', show: true } } },
        { T: 'block', tw: '5:50,8', O: 'o_mid', ow: '9:33,34 6:44,46 7:44,19', ball: 'o5', q: 'The ball is lost and the team drops into a 4-4-2. Drag the left winger into the new shape.',
          place: { who: 5, spots: [
            { at: [38, 15], r: 5, ok: 2, play: ['b>o7 6:40.5,23 5:40.5,15.5 | Two lines of four, and no way through.'], why: 'The attacker is now a midfielder. The shape without the ball needs a line of four across the pitch.' },
            { at: [51, 9], r: 6, ok: 1, play: ['b>o7 6:41,24 | They can play inside you.'], why: 'Some teams do leave a winger up to counter. It is a choice, and the full-back pays for it.' },
            { at: [26, 8], r: 6, ok: 0, play: ['b>o7 o7:42,18 9:49,31 6:39,25 | Five at the back, and too much room in front of them.'], why: 'You have gone past your job. The back line did not need help, the midfield did.' }
          ], miss: { why: 'Look at the other three midfielders. The fourth place in their line, on the left, is empty.', show: true } } }
      ]
    },
    {
      id: 'good-chances', name: 'What makes a good chance', dek: 'Distance, angle, pressure and the goalkeeper.', label: 'Principle', src: ['fifaEfi', 'asaPasses', 'distance'],
      idea: ['Not all shots are equal. Closer is better, central is better, and a clear sight of goal is better still. Expected goals, or xG, puts a number on it: how often a shot like this one goes in.', 'Use it to ask one question before every shot. Can one more pass make this much better?'],
      cost: 'The extra pass can also be cut out. Against a packed box, a shot from outside may be the best you will get.',
      real: ['Goals from outside the box rose from 8% at the 2022 World Cup to 16% in 2026. Deep defending was one of the explanations given. So “never shoot from distance” is too strong.', 'In five leagues studied by American Soccer Analysis, shots that followed a through ball or a cut-back were scored more than 25% of the time.'],
      task: 'Play a match in the builder and look at the chances. Pick the best one and name the pass that made it good.',
      scenes: [
        { T: 'attack', tw: '10:96,53 9:91,34 7:84,45', O: 'oLow', ow: '0:103,38 1:92,24 2:95,30 3:93,43 4:93,55.5 8:85,53 7:82,39', ball: 10, q: 'You are inside the box but the angle is tight. What is the best chance here?',
          opts: [
            { t: 'Shoot from here', ok: 0, play: ['s>103.5,39 0:24,34 | The goalkeeper has almost nothing to cover.'], why: 'You are close, but from the side the goal is only a sliver. Distance is one part of a chance and angle is the other.' },
            { t: 'Square it to the striker', ok: 2, play: ['b>9 9:95.5,36 o3:93.5,40 | Across the goalkeeper.', 's>104.5,32 | An open goal, or close to it.'], why: 'Central, near, and the goalkeeper has to turn and move. One pass turned a poor shot into a very good one.' },
            { t: 'Back to the edge of the box', ok: 1, play: ['b>7 7:84,45 o4:94,50 o8:87,57 o7:83,40 | There is time, but the block is set.'], why: 'You keep the attack going. The shot from there is longer and has bodies in front of it.' }
          ] },
        { T: 'attack', tw: '7:86,40 9:92,31 10:93,51 6:78,24', O: 'oLow', ow: '0:102,35 2:94,31.5 3:93,37 4:91,44 1:92,22 7:89,39 6:84,29 8:82,50', ball: 7, q: 'Edge of the box, three defenders in front of you. The striker is marked, the winger is not. What now?',
          opts: [
            { t: 'Shoot through the bodies', ok: 0, play: ['s>89,39 | Blocked.'], why: 'Pressure and bodies in the way count as much as distance. This shot rarely reaches the goalkeeper.' },
            { t: 'Into the striker', ok: 0, play: ['b>o2 o2:92,33 9:90,29 | The defender gets there first.'], why: 'The striker is closest to goal, but with a defender tight there is no chance to turn or shoot.' },
            { t: 'Out to the free winger', ok: 2, play: ['b>10 10:94,48.5 o4:92,41 | A little wider, and completely free.', 's>104.5,36 | Time to pick a corner.'], why: 'You gave up a little angle and got a clear shot. A free player further out is often the better chance.' }
          ] }
      ]
    }
  ],
  test: [
    { T: 'attack', O: 'oMid', ow: '8:69,56', ball: 7, lead: ['b>o8 o8:73,52 7:75,47 | The pass is read.'], q: 'What is this moment, and what is the first job?',
      opts: [
        { t: 'You are defending: drop into the block', ok: 0, why: 'You will get there, but not yet. The team is still spread out from attacking, and the ball is right beside you.' },
        { t: 'You have just lost it: press or delay', ok: 2, play: ['7:74.6,50 10:77,58 4:66,56 | Three close in at once.'], why: 'The seconds after a loss are their own moment. The nearest players press or slow the ball while the rest recover.' },
        { t: 'You are attacking: spread out', ok: 0, why: 'The ball is no longer yours. Spreading out now gives them the pitch.' }
      ] },
    { T: 'attack', tw: '9:79,36', O: 'oMid', ow: '3:80,43 2:80,29', ball: 5, lead: ['b>7 7:71,49 o7:69,43'], q: 'The striker sprints behind the defence and the pass goes with them. Which principle decided this?',
      opts: [
        { t: 'Penetration', ok: 2, play: ['b>9 9:91,38 | Behind the last line.'], why: 'The ball went past defenders and towards goal. The run and the space both served that.' },
        { t: 'Support', ok: 0, why: 'Support gives the player on the ball a safe option near them. This run went away from the ball, towards goal.' },
        { t: 'Compactness', ok: 0, why: 'That belongs to the side without the ball. Theirs was missing it, which is why the gap was there.' }
      ] },
    { T: 'block', O: 'o_mid', ow: '9:33,34', ball: 'o5', tw: '9:52,24 10:47,37', lead: ['b>o6 o6:49,48 7:41,42', 'b>o5 7:39,39'], q: 'They pass around you and never get through. What is keeping them out?',
      opts: [
        { t: 'Pressing', ok: 0, why: 'Nobody has gone to win the ball. The block is holding its place and letting them have it out there.' },
        { t: 'Compactness', ok: 2, why: 'The lines are close together and the gaps between players are small, so there is no pass inside.' },
        { t: 'Creativity', ok: 0, why: 'That is a principle for the side with the ball, and it is what they are lacking.' }
      ] },
    { T: 'attack', O: 'oFive', ball: 5, q: 'Your line-up says 4-3-3. What shape is the team in now?',
      opts: [
        { t: 'A 2-3-5', ok: 2, why: 'Two centre-backs, then the full-backs beside the holding midfielder, then five across the front. Count the lines, not the team sheet.' },
        { t: 'A 4-3-3', ok: 0, why: 'That is how they lined up. The full-backs have moved up level with the midfielder and the other two midfielders have joined the attack.' },
        { t: 'A 4-4-2', ok: 0, why: 'Look for a line of four in midfield. There is not one.' }
      ] },
    { T: 'attack', tw: '10:93,60 9:92,35 7:84,40 6:80,25', O: 'oLow', ow: '4:92,55 3:94,42 2:94,32 1:92,24 8:85,53 7:86,34', ball: 10, q: 'Which of these is the best chance, if the pass gets there?',
      opts: [
        { t: 'A shot from the winger, wide in the box', ok: 0, why: 'The angle is narrow and a defender is close. It is the easiest of the three to try and the hardest to score.' },
        { t: 'A first-time shot for the midfielder in the middle', ok: 2, why: 'Central, in front of goal, and nobody is within reach. A clear view beats a few metres.' },
        { t: 'A header for the striker between two defenders', ok: 1, why: 'Closest to goal, so it is not a bad answer. But it is contested and in the air, which makes it much harder to score.' }
      ] }
  ]
};
