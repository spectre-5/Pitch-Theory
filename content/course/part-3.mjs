export default {
  n: 3, name: 'Create chances', dek: 'Stretch them, move them, and choose the last pass.',
  testDek: 'Five attacks, against deep defences and high ones.',
  lessons: [
    {
      id: 'width', name: 'Width and half-spaces', dek: 'Stretch the back line, then use the gap.', label: 'Principle', src: ['tgHalf', 'thesisPirlo', 'fifaThree'], read: 'half-spaces',
      idea: ['A defence wants to stay narrow. A player on the touchline makes one defender choose between going out and leaving a gap, or staying in and leaving the winger free.', 'The gap opens in the half-space, the lane between the wing and the middle. From there you can see the goal and still have both sides to pass to.'],
      cost: 'The player holding the width may hardly touch the ball. If the pass out is slow, the defence simply moves across with it.',
      real: ['Bayern’s training pitches under [[m:guardiola|Pep Guardiola]] were marked to show the half-spaces. Pirlo’s coaching thesis asks for players who hold the width and others between the lines.', 'FIFA’s 2026 World Cup analysts gave the inside channels a topic of their own.'],
      task: 'Set the attack’s focus to one side in the builder and pick a wide role for that winger. Watch what their full-back does.',
      scenes: [
        { T: 'attack', tw: '10:80,45 7:72,44 4:63,55', O: 'oMid', ow: '4:79,51 8:67,51', ball: 5, q: 'Their back four is narrow and comfortable. Drag the right winger to change that.',
          place: { who: 10, spots: [
            { at: [79, 63], r: 6, ok: 2, play: ['B>10 o4:80.5,60 | The full-back has to come out.', 'b>7 7:76,47 o7:67,41 | And the lane inside them is open.'], why: 'You did not have to beat anyone. Standing there was enough to pull the line apart.' },
            { at: [76, 53], r: 4, ok: 1, play: ['b>4 | You are in the right lane, but nobody has made the gap yet.'], why: 'The half-space is where you want the ball in the end. First someone has to stretch them.' },
            { at: [78, 34], r: 6, ok: 0, play: ['b>o6 o6:65.5,33.5 | Now everyone is in the middle.'], why: 'They are strongest there, and you have just made it more crowded.' }
          ], miss: { why: 'Think of the back line as elastic. It only stretches if someone pulls the end of it, out by the touchline.', show: true } } },
        { T: 'attack', tw: '10:87,63 7:80,47', O: 'oLow', ow: '4:89,58 3:92,41 8:83,56 7:80,38 9:70,38', ball: 10, q: 'Their full-back has come out to your winger. What does that open?',
          opts: [
            { t: 'The run between full-back and centre-back', ok: 2, play: ['b>7 7:89.5,49.5 o4:90,60 o3:93,42 | Into the gap.', 'b>9 9:92,34 o3:96,40 o4:93,55 | Low, across the goal.'], why: 'The full-back can guard the winger or the gap, and not both. The run made them pay for the choice.' },
            { t: 'An early high cross', ok: 0, play: ['B>o2 o2:93,33 9:89,35 | Two centre-backs, one striker.'], why: 'The gap was on the ground and near you. The cross goes past it to where they have more players.' },
            { t: 'Back to the right-back', ok: 1, play: ['b>4 o4:90,52 | They close up again.'], why: 'You can always start again. The gap was open for a second, though, and it will need making again.' }
          ] }
      ]
    },
    {
      id: 'positional-play', name: 'Positional play', dek: 'More players, a better position, or a better duel.', label: 'Debated', src: ['cvPos', 'thesisSpace', 'tgRelation'], read: 'positional-play',
      idea: ['Positional play is a way of keeping the pitch evenly covered, so the player on the ball always has choices. The aim is an advantage: an extra player, a player free between their lines, or your best dribbler against one defender.', 'Not every good coach agrees. Others let players gather round the ball and find each other, and say that fixed places take the invention out of the game.'],
      cost: 'It takes a lot of training, and players who wait in their place can be easy to mark. A freer style is harder to predict, but leaves gaps when the ball is lost.',
      real: ['[[m:guardiola|Pep Guardiola]] is the best-known teacher of it, following [[m:cruyff|Johan Cruyff]]. A recent Italian Pro thesis sets it against a freer style in which players move towards the ball and each other.'],
      task: 'Build two versions of one team: one patient and through the middle, one quick. Say which kind of advantage each is trying to make.',
      scenes: [
        { T: 'attack', tw: '7:70,57 10:80,63', O: 'oMid', ow: '9:55,24 10:55,44', ball: 5, q: 'Your midfielder is standing in the winger’s lane. Drag them to a better position.',
          place: { who: 7, spots: [
            { at: [73, 35], r: 5, ok: 2, play: ['b>7 o3:78,38 | Between their midfield and their defence.', 'b>10 10:86,60 | The defender came out, so the winger can go.'], why: 'One player there gives four defenders a problem. Should the midfield drop, or the defence step out?' },
            { at: [59, 45], r: 5, ok: 1, play: ['b>7 o7:64,43 | An extra passer, in front of the block.'], why: 'That is an advantage in numbers, and it helps you keep the ball. It does not get you past anyone.' },
            { at: [78, 57], r: 5, ok: 0, play: ['b>4 7:77,58 o4:80,55 o8:65,54 | Two of you, and one defender can watch both.'], why: 'You and the winger share one lane, so one opponent marks two. That is an advantage for them.' }
          ], miss: { why: 'Look for the place between their midfield line and their back line, where neither knows who should take you.', show: true } } },
        { T: 'attack', tw: '7:74,42 10:78,60', O: 'oMid', ow: '1:80,10 2:80,30 3:80,42 4:79,55 5:68,24 6:66,33 7:67,43 8:68,55 9:56,40', ball: 2, q: 'Your left winger is your best dribbler, alone against one defender. Where is the advantage?',
          opts: [
            { t: 'On the right, where you have the most players', ok: 0, play: ['b>3', 'b>4 o8:65,56 | They have the most players there too.'], why: 'Counting your own players is half the sum. They have matched you on that side.' },
            { t: 'On the left, with your winger one against one', ok: 2, play: ['B>8 8:83,6 o1:82,9 | Get it there quickly.', '8:93,10 o1:88,9.5 9:91,33 | And let them run at the defender.'], why: 'Equal numbers, but your best against one of theirs. The rest of the team’s job is to keep the others away.' },
            { t: 'In the middle, off the striker', ok: 1, play: ['b>5 o6:64,33.5 | Possible, but they are waiting for it.'], why: 'The centre is always the quickest way to goal, and good teams look there first. Here it is the most crowded.' }
          ] }
      ]
    },
    {
      id: 'switch', name: 'Overload and switch', dek: 'Bring them to one side and attack the other.', label: 'Principle', src: ['fifaPortugal', 'fifaLow', 'cvPos'], read: 'overload-to-isolate',
      idea: ['Put several players on one side and pass there. The block moves over to help. Then get the ball to the far side before the block can come back.', 'It is the speed of the switch that makes the chance, not the switch itself.'],
      cost: 'A slow or loose switch hangs in the air, and you have few players on the side where it is lost.',
      real: ['FIFA’s analysts showed Portugal doing this at the 2026 World Cup, drawing opponents to one side before moving the ball across. FIFA’s own session for breaking down a deep block asks for the same thing.', '[[m:luis-enrique|Luis Enrique]] and [[m:nagelsmann|Julian Nagelsmann]] both build overloads on purpose.'],
      task: 'Set the focus to your weaker side in the builder and put a quick winger on the other. See if the chances come from the far side.',
      scenes: [
        { T: 'attack', tw: '7:76,52 9:84,42 5:62,44 6:72,30', O: 'oMid', ow: '1:80,28 2:81,38 3:81,46 4:80,57 5:69,32 6:69,40 7:69,48 8:70,58 9:58,38 10:57,50', ball: 4, q: 'They have all come across to the ball. Where is the space?',
          opts: [
            { t: 'Here, with one more quick pass', ok: 0, play: ['b>o8 o8:67,55 | Too many of them.'], why: 'You wanted them here. Now that they have come, staying is playing their game.' },
            { t: 'On the far side, as fast as you can', ok: 2, play: ['b>3 3:52,48', 'B>8 8:80,8 o1:81,19 | The winger has a clear run.', '8:92,13 o1:90,17.5 9:91,34'], why: 'Two passes moved the ball further than eight players could run. Now it is one against one with room.' },
            { t: 'Back, and build again', ok: 1, play: ['b>3 3:50,48', 'b>2 o1:80,20 o5:67,24 | They slide back across in time.'], why: 'The right direction, at the wrong speed. By the time it gets there, so have they.' }
          ] },
        { T: 'attack', tw: '7:77,50 5:62,44 10:79,62', O: 'oMid', ow: '1:80,10 2:80,26 3:81,40 4:80,58 5:68,14 6:67,28 7:67,38 8:69,52', ball: 4, q: 'Same set-up, but they have not moved across. What now?',
          opts: [
            { t: 'Switch it anyway', ok: 0, play: ['b>3', 'B>8 o1:80.5,8 | The full-back never left.'], why: 'A switch works because they moved. They did not, so there is nothing on the other side.' },
            { t: 'Use the extra player here', ok: 2, play: ['b>10 o4:80.5,64.7 | You have three, they have two.', 'b>7 7:89,52 o3:86,44 | And you are behind them.'], why: 'If they refuse to come, you have more players on this side. The overload is the attack.' },
            { t: 'Pass around until they come', ok: 1, play: ['b>5', 'b>4 | Patient. Some teams will bite.'], why: 'A fair plan with time on the clock. But the advantage was already there to use.' }
          ] }
      ]
    },
    {
      id: 'rotations', name: 'Rotations and the false 9', dek: 'Move a defender, then use the space they left.', label: 'Choice', src: ['thesisSpace', 'uefaMan'], read: 'false-nine',
      idea: ['When a striker drops into midfield, the centre-back must choose. Follow, and there is a hole behind. Stay, and there is a free player in front.', 'So the drop is only half of a move. Someone else has to be ready to run into the hole.'],
      cost: 'If nobody runs, you have taken your striker away from goal for nothing.',
      real: ['Barcelona used rotations against Atalanta’s man-marking in the Champions League. A forward dropped, the centre-back followed, and a midfielder had the space.', '[[m:guardiola|Pep Guardiola]] is the coach most linked with the false 9. The idea of swapping places goes back to [[m:michels|Rinus Michels]] and total football.'],
      task: 'Give your striker a dropping role in the builder and a winger a role that runs in behind. Then change the winger to a wide one and compare.',
      scenes: [
        { T: 'attack', tw: '9:79,34', O: 'oMid', ow: '9:55,25 10:55,43', ball: 5, q: 'Two centre-backs, and your striker between them. Drag the striker to give them a problem.',
          place: { who: 9, spots: [
            { at: [72.5, 34], r: 4.5, ok: 2, play: ['b>9 | Free, because neither centre-back came.', '9:77,34 8:88,12 10:88,56 | Now they have to come, and two are running.'], why: 'You are behind the midfield and in front of the defence. Whatever they do next, something opens.' },
            { at: [80, 34], r: 4, ok: 1, play: ['b>4 o3:80,37.5 | You hold two of them there, and that helps too.'], why: 'A striker who pins the centre-backs makes room for others. Many coaches prefer it. It just does not move them.' },
            { at: [78, 58], r: 6, ok: 0, play: ['b>4 o4:78.5,55 | Two of you on one side, and the middle is empty.'], why: 'The centre-backs do not have to follow you out there, and now they have nobody to mark.' }
          ], miss: { why: 'The place that hurts them is just in front of the centre-backs and behind the midfielders.', show: true } } },
        { T: 'attack', tw: '9:80,33 8:78,14', O: 'oMid', ow: '1:79,18', ball: 5, lead: ['b>9 9:73,34 o2:76,32.5 | The striker drops, and this time the centre-back follows.', 'b>5 9:71,35 o2:74,34'], q: 'There is a hole where the centre-back was. Who should use it?',
          opts: [
            { t: 'The striker, turning back round', ok: 0, play: ['b>o2 9:73,37.5 o2:70,34.5 | The centre-back is still with them.'], why: 'The striker brought the defender out. If they go back, so does the defender.' },
            { t: 'The left winger, running inside', ok: 2, play: ['B>8 8:88,25 o1:84,21 | Diagonal, into the space.', '8:95,30 o1:90,25'], why: 'One player empties the space and another fills it. That is a rotation.' },
            { t: 'Nobody, keep the ball', ok: 1, play: ['b>4 o2:79,30 | The centre-back drops back in.'], why: 'You still have it, so nothing is broken. But you did the hard part and stopped before the reward.' }
          ] }
      ]
    },
    {
      id: 'final-ball', name: 'The final ball', dek: 'Through ball, cut-back, cross or shot.', label: 'Principle', src: ['asaPasses', 'optaCross', 'fifaLow'],
      idea: ['Look at where the defenders are facing and where the space is. Space behind them asks for a through ball. Defenders running towards their own goal ask for a cut-back. A cross needs a good target and room to hit it.', 'The low, short options tend to make better shots. They are also the harder ones to get into position for.'],
      cost: 'Waiting for the perfect pass can mean no shot at all. A cross is a lower chance, but you can make one far more often.',
      real: ['In five leagues, shots from through balls and cut-backs were scored over 25% of the time, while crosses needed many attempts for each shot. Yet early in the 2026 World Cup, a third of goals came within five seconds of a cross.', 'Both are true. How well you do it, and who is in the box, decide which matters more to you.'],
      task: 'Play the same match three times in the builder with “Cross”, “Cut-back” and “Through ball”. Say which one suits your front three, and why.',
      scenes: [
        { T: 'attack', tw: '10:98,54 7:85,43 9:94,33 6:84,26', O: 'oLow', ow: '0:102,37 4:95,51 3:97,40 2:97,33 1:95,26 8:91,54 7:89,36 6:87,30', ball: 10, q: 'You are at the byline and their defenders are running back to goal. What is the last pass?',
          opts: [
            { t: 'High to the far post', ok: 0, play: ['B>o1 o1:96,27 o2:98,33 9:95,30.5 | Over the striker, onto a defender’s head.'], why: 'They are all facing that way, and they outnumber you in front of goal.' },
            { t: 'Pulled back along the ground, behind the defenders', ok: 2, play: ['b>7 7:90,46 o4:96,46 o8:92,57 | Behind the defenders who ran back.', 's>104.5,33 | First time, and facing the goal.'], why: 'They ran towards the goal, so the space is behind them. The shot comes from the middle with the ball rolling towards you.' },
            { t: 'Shoot', ok: 0, play: ['s>103.6,40 | There is no angle.'], why: 'You got into the best place on the pitch to pass from. It is one of the worst to shoot from.' }
          ] },
        { T: 'mid', tw: '9:63,36 7:55,45 8:62,8 10:60,62 5:44,34', O: 'oHigh', ow: '9:44,26 10:42,42 7:55,39 6:52,28', ball: 7, q: 'Now their line is near halfway and nobody is pressing you. What is the last pass?',
          opts: [
            { t: 'Behind them, for the striker to run on to', ok: 2, play: ['b>9 9:77,42 o3:71,42.5 | The pass goes past the line, not to feet.', '9:88,39 o3:82,40 | One against the goalkeeper.'], why: 'A high line with no pressure on the ball is the clearest sign there is. The space is behind, so use it.' },
            { t: 'Out to the winger for a cross', ok: 1, play: ['b>10 o4:63,59 | Forty metres from goal, there is nobody to cross to.'], why: 'You still have the ball. But they get time to drop, and the space behind them disappears.' },
            { t: 'A shot from here', ok: 0, play: ['s>86,37 | The goalkeeper has it.'], why: 'Unless the goalkeeper is a long way out, this gives the ball back.' }
          ] }
      ]
    },
    {
      id: 'low-block', name: 'Break a low block', dek: 'Everything so far, against ten players in the box.', label: 'Principle', src: ['fifaLow', 'fifaVerde', 'thesisSpace'], read: 'low-block',
      idea: ['There is no space behind a deep block, and little inside it. So you have to move it: side to side, quickly, until one defender is late or steps out.', 'FIFA’s session for this asks teams to switch play, use all five lanes, get behind on the outside and know when to take a defender on.'],
      cost: 'You will have most of your team in their half. One loose pass and they have the whole pitch to run into, so keep players back.',
      real: ['Cabo Verde spent 27.3 minutes a match in a low block at the 2026 World Cup, against an average of 7.4, and FIFA’s analysts praised how well it worked. It is a real plan, and it can beat better teams.', '[[m:simeone|Diego Simeone]] and [[m:mourinho|José Mourinho]] have won titles with it as one of their tools.'],
      task: 'Choose a manager who defends deep in the builder and try to beat them. Change only one instruction at a time.',
      scenes: [
        { T: 'attack', tw: '9:89,34 6:77,23 7:77,45 5:64,34 1:69,11', O: 'oLow', ball: 5, q: 'Ten of them behind the ball, no gaps. What is the next pass?',
          opts: [
            { t: 'Through the middle to the striker', ok: 0, play: ['b>o6 o6:77,34 | There is no gap to use.'], why: 'This is what the block is for. It wants the pass inside.' },
            { t: 'A cross from deep', ok: 1, play: ['b>4', 'B>o3 o3:92,37 9:90.5,33 | The centre-backs can see it all the way.'], why: 'You will win one now and then. From this far out the defenders face the ball, which is how they like it.' },
            { t: 'To the side, then quickly to the other', ok: 2, play: ['b>4 4:68,55 | They shift.', 'b>5', 'b>1 1:73,10 o5:79,14 | They shift back, a step late.', 'b>8 8:87,6 | One of yours has a run at them.'], why: 'The pass itself hurts nobody. The running does. Keep asking the question until somebody is late.' }
          ] },
        { T: 'attack', tw: '9:90,36 6:78,22 7:77,44 5:66,34 10:85,63 1:70,11', O: 'oLow', ball: 5, lead: ['b>7 7:76,45 o7:78,42.5 o3:88,43 | A centre-back steps out to the ball.'], q: 'One of them has left the line. What do you do with it?',
          opts: [
            { t: 'Keep moving it, be patient', ok: 1, play: ['b>4 4:64,57 5:64,32 o9:69,30 o7:81,41 o3:92,40 | The centre-back drops back.'], why: 'Patience was right until now. This is the moment you were being patient for.' },
            { t: 'Shoot, before they close', ok: 0, play: ['s>78,42.5 | The nearest defender is on you.'], why: 'You are about 30 metres out with a player in front of you. Someone else is much better placed.' },
            { t: 'Wide first, then into the hole', ok: 2, play: ['b>10 10:86,62 o8:84,54 o4:91,57 | The full-back goes out too.', 'b>9 9:94,45 o4:88,58 o2:95,35 | Now the hole is big enough to run into.'], why: 'You cannot go through the defender in front of you, but you can go round. The winger’s pass comes from the side, where the hole is open.' }
          ] }
      ]
    }
  ],
  test: [
    { T: 'attack', tw: '10:80,48', O: 'oLow', ow: '4:91,47 8:80,53', ball: 4, q: 'Their block is narrow. What should your right winger do first?',
      opts: [
        { t: 'Come inside for the ball', ok: 0, why: 'There are already four of them in there. You make their job easier.' },
        { t: 'Go out to the touchline', ok: 2, why: 'Stretch them first. The gap inside only opens when somebody pulls the full-back out.' },
        { t: 'Stand on the goalkeeper', ok: 0, why: 'You would probably be offside, and the block stays as narrow as it was.' }
      ] },
    { T: 'attack', tw: '7:76,52 9:79,43 5:62,44 6:72,32', O: 'oMid', ow: '1:80,28 2:81,38 3:81,47 4:80,57 5:69,30 6:69,38 7:69,48 8:70,58 9:58,38 10:57,50', ball: 4, q: 'They have followed you to this side. What is the best next move?',
      opts: [
        { t: 'Slowly back and across', ok: 1, why: 'The right side of the pitch, but they will be there when the ball is.' },
        { t: 'Quickly to the far winger', ok: 2, play: ['b>3 3:52,48', 'B>8 8:80,8 o1:82,18'], why: 'Eight of them have moved, and they cannot all run back in two passes.' },
        { t: 'Another player into the crowd', ok: 0, why: 'They have come to win it here. Do not help them.' }
      ] },
    { T: 'mid', tw: '9:62,33 6:54,24 8:60,6 5:44,34', O: 'oHigh', ow: '6:54,31 5:56,12 9:42,28', ball: 6, q: 'A high line, and no pressure on your midfielder. What is on?',
      opts: [
        { t: 'A ball in behind', ok: 2, play: ['b>9 9:75,33 o2:71,27'], why: 'Time on the ball and space behind the line. You will not get a clearer picture.' },
        { t: 'A square pass to keep it', ok: 1, why: 'Safe, and it lets them get organised. Save it for when the pass behind is not there.' },
        { t: 'A long shot', ok: 0, why: 'You are half the pitch away.' }
      ] },
    { T: 'attack', tw: '8:98,14 6:85,25 9:94,34 7:84,42', O: 'oLow', ow: '0:102,31 1:95,17 2:97,28 3:97,35 4:95,42 5:91,13 6:89,32 7:87,38', ball: 8, q: 'You reach the byline and the defenders are all running back. Which pass?',
      opts: [
        { t: 'The cut-back', ok: 2, play: ['b>6 6:90,21 o1:97,20 o5:93,10', 's>104.5,35'], why: 'The space is behind the defenders, and the shot is central and facing goal.' },
        { t: 'The high cross', ok: 0, why: 'It goes to where they all are.' },
        { t: 'Turn back and start again', ok: 1, why: 'Not lost, but you will have to work hard to get here again.' }
      ] },
    { T: 'attack', tw: '9:80,34 7:74,45', O: 'oMid', ball: 5, lead: ['9:73,35 o3:76.5,37 | The striker drops and a centre-back goes too.'], q: 'What has to happen next for this to be worth it?',
      opts: [
        { t: 'The striker should turn and dribble', ok: 0, why: 'The defender came with them. The useful space is the one behind.' },
        { t: 'Somebody runs into the space the defender left', ok: 2, play: ['B>10 10:89,53 o4:85,51'], why: 'The drop moves a defender. The run is what makes it a chance.' },
        { t: 'The striker should drop even deeper', ok: 1, why: 'It might drag the defender further, so it is not foolish. It still needs somebody to run.' }
      ] }
  ]
};
