export default {
  n: 4, name: 'Defend', dek: 'Where to stand, when to go, and what each choice gives away.',
  testDek: 'Five frozen situations. Place the defence, or tell it what to do.',
  lessons: [
    {
      id: 'blocks', name: 'Blocks', dek: 'How high to stand, and how close together.', label: 'Principle', src: ['faMid', 'fifaBlocks', 'fifaVerde'], read: 'low-block',
      idea: ['A block is the team’s shape without the ball. It can sit high, in the middle or deep. Whichever you choose, the distances inside it must stay small, or they will play through you.', 'The height is a choice about space. High leaves room behind you. Deep leaves room in front.'],
      cost: 'The deeper you are, the further you are from their goal when you win it. The higher you are, the more one pass can hurt.',
      real: ['The FA describes a mid-block as defending the middle of the pitch to stop the other side playing through you. It can protect a lead, save energy or draw them forward.', 'At the 2026 World Cup Cabo Verde sat in a low block for 27.3 minutes a match. The average was 7.4.'],
      task: 'Set the block line to “High”, then “Edge of the box” in the builder. Compare where the opponent’s chances come from.',
      scenes: [
        { T: 'block', tw: '7:49,42 9:54,29 10:55,42', O: 'o_mid', ow: '9:32,34 6:44,46 7:44,21', ball: 'o5', q: 'One midfielder has jumped out of the line, and there is a gap behind. Drag them to close it.',
          place: { who: 7, spots: [
            { at: [39, 40], r: 4.5, ok: 2, play: ['b>o2 | No way in, so they go back.', '9:60,31 10:58,40 | And you can all step up together.'], why: 'Back in line, the gap between the lines is gone. They have to go round you or start again.' },
            { at: [30, 38], r: 5, ok: 1, play: ['b>o6 8:41,50 | They have it in front of you, with time.'], why: 'You closed the space behind and opened one in front. It is safer than the hole, but the line of four is still broken.' },
            { at: [51, 35], r: 5, ok: 0, play: ['7:55,35 b>o6 | You chase the ball and it goes past you.', 'b>o9 o9:33.5,38 2:29,30 | Straight into the gap.'], why: 'One player pressing alone does not win the ball. It just makes the hole bigger.' }
          ], miss: { why: 'Find the other midfielders. Their line is about a third of the way up the pitch and one place in it is empty.', show: true } } },
        { T: 'press', tw: '1:52,14 2:49,27 3:49,41 4:52,55', O: 'o_mid', ow: '8:49,59 9:46.5,34 10:49,10 5:66,34 6:56,46 7:56,23 2:76,43 3:80,22', ball: 'o5', q: 'You lead by one with ten minutes left. Their forwards are very quick and your legs are tired. What now?',
          opts: [
            { t: 'Stay high and press harder', ok: 0, play: ['b>31,32 o9:33,32.5 3:40,38 2:39,28 | One pass over a tired line.'], why: 'High needs fresh legs and pressure on the ball. You have neither, and their best weapon is the space behind you.' },
            { t: 'Drop into a deeper block together', ok: 2, play: ['b>o2 1:38,15 2:36,27 3:36,40 4:38,54 5:47,16 6:48,28 7:48,40 8:47,54 9:64,30 10:64,40 | Everyone goes, by the same amount.', 'b>o5 1:27,16 2:25,28 3:25,40 4:27,53 5:37,16 6:38,28 7:38,40 8:37,54 9:51,30 10:51,40 | Their speed has nowhere to go.'], why: 'You took away the space their forwards want. The important word is together: the gaps stayed the same size.' },
            { t: 'Drop only the back four', ok: 0, play: ['b>o7 1:39,15 2:36,27 3:36,40 4:39,54 | Safe behind, and now there is a hole in the middle.', 'o7:42,28 b>o7 | They walk into it.'], why: 'The line is safe and the team is not. A block that stretches is not a block.' }
          ] }
      ]
    },
    {
      id: 'back-line', name: 'The back line', dek: 'Look at the player on the ball before you step or drop.', label: 'Principle', src: ['faBehind', 'faOffside'], read: 'high-line',
      idea: ['England’s coaching advice gives two cues. If the player on the ball has time and a striker is running behind, drop. If the player is under pressure and the striker comes short, step up.', 'The line moves as one. A defender who goes alone gives everyone else’s runner a way in, because offside is judged against the second-last opponent, not against you.'],
      cost: 'Stepping up without pressure on the ball is a gamble. Dropping every time gives them the middle of the pitch for free.',
      real: ['[[m:flick|Hansi Flick]] holds a very high line and accepts the risk. [[m:simeone|Diego Simeone]] would rather have the penalty area behind him.'],
      task: 'Set the block line to “High” with “Step up”, then change the press height to “Do not press”. Look at how the chances against you change.',
      scenes: [
        { T: 'block', tw: '1:37,15 2:36,28 3:36,40 4:37,52 5:47,14 6:47,27 7:47,41 8:47,54 9:60,28 10:60,42', O: 'o_mid', ow: '5:56,34 9:38,33 6:43,48 7:43,20 8:41,60 10:41,9', ball: 'o5', q: 'Their midfielder has turned and nobody is close. The striker is ready to run. What does your line do?',
          opts: [
            { t: 'Step up for offside', ok: 0, play: ['b>27,33 o9:30,33 1:40,15 2:39.5,28 3:39.5,40 4:40,52 | The run is timed, and you are going the wrong way.'], why: 'The player on the ball can choose the moment. With time to look, they will beat a line that steps.' },
            { t: 'Drop, all four together', ok: 2, play: ['1:27,17 2:25,29 3:25,39 4:27,51 5:39,15 o9:29,34 | You go as the runner goes.', 'b>o7 6:39,24 | So the pass goes short instead.'], why: 'Time on the ball and a run behind: that is the cue to drop. You gave up ground and kept the goal safe.' },
            { t: 'One centre-back follows, the rest hold', ok: 0, play: ['2:28,30 o9:30,33 b>o8 | Now the last player is ten metres behind the line.', 'b>30,48 o8:31.5,50 | And the winger is onside.'], why: 'Your deepest defender decides where offside is for everybody. One player dropping plays all the others onside.' }
          ] },
        { T: 'block', tw: '1:33,15 2:31,28 3:31,40 4:33,52 5:44,14 6:44,27 7:44,41 8:44,54 9:58,31 10:59,40', O: 'o_mid', ow: '5:57,35 9:36,34 2:69,42 3:69,26 6:49,47 7:49,20 8:38,61 10:38,7', ball: 'o5', lead: ['b>o2 9:65,33 10:67,45 | They have to go back, and your strikers go with it.'], q: 'The player on the ball has their back to you and a striker on them. What does your line do?',
          opts: [
            { t: 'Step up, all four together', ok: 2, play: ['1:42,15 2:40,28 3:40,40 4:42,52 5:52,15 6:52,28 7:52,41 8:52,54 | Ten metres won for nothing.', 'b>o0 10:72,41 o9:43,34.5 | Their striker is now stuck offside or has to come back.'], why: 'They cannot hit a long pass facing their own goal. That is the free moment to move up and squeeze the pitch.' },
            { t: 'Stay where you are', ok: 1, play: ['b>o3 9:67,28 | They get out of it, and nothing has changed.'], why: 'Safe enough. But your strikers did the running and the team did not use it.' },
            { t: 'Drop, in case', ok: 0, play: ['1:26,16 2:24,28 3:24,40 4:26,52 b>o5 | A big space in the middle, and they have it.'], why: 'There was no danger behind you. Dropping now pulls the team apart.' }
          ] }
      ]
    },
    {
      id: 'triggers', name: 'Triggers and traps', dek: 'Pick the moment, then close the way out.', label: 'Principle', src: ['cvPress', 'uefaPress', 'faMid'], read: 'pressing-traps',
      idea: ['A press starts on a signal everyone knows: a pass to the full-back, a back pass, a bad touch, a player facing their own goal. Without one, players go at different times and it falls apart.', 'A trap goes one step further. You leave a pass open on purpose, then close the ways out when it is played.'],
      cost: 'If one player misses the signal, the press has a hole in it, and the rest of the team is already high.',
      real: ['[[m:klopp|Jürgen Klopp]] and [[m:iraola|Andoni Iraola]] want the press often and high. [[m:emery|Unai Emery]] is more selective.', 'When UEFA’s analysts watched Atalanta press Barcelona, the signal was the ball reaching a full-back.'],
      task: 'Try all three press triggers in the builder against the same opponent. Count which one wins the ball highest.',
      scenes: [
        { T: 'press', tw: '9:76,29 10:77,43', O: 'o_build', ow: '1:81,59 2:87,43', ball: 'o2', q: 'Their centre-back has the ball and looks calm. Your team is set. When do you go?',
          opts: [
            { t: 'Now', ok: 0, play: ['10:83,41 b>o5 | One goes, the others do not.', 'b>o6 7:62,44.5 6:66,33 | Two passes and they are out.'], why: 'The player is facing forward with every pass open. Nothing has gone wrong for them yet.' },
            { t: 'When the pass goes to the full-back', ok: 2, play: ['b>o1 8:75,59 10:82,46 | The line is on one side and you are on the other.', '8:78.6,59 7:71,52 6:71,38 9:85,37 | Every short pass is covered.'], why: 'Near the touchline they have half the options. The ball is moving, so you can move while it travels.' },
            { t: 'Never, stay in the block', ok: 1, play: ['b>o3 9:78,27 | They pass it around at the back.'], why: 'That is a real choice, and many teams make it. But this team is already high, and high without pressing is the worst of both.' }
          ] },
        { T: 'press', tw: '8:77,58 10:79,31 9:84,39 7:69,50 6:62,28 4:55,58 1:48,15 3:46,43', O: 'o_build', ow: '1:81,60 2:89,43 8:58,62 6:64,47 9:41,31', ball: 'o1', q: 'Full-back on the ball, winger closing. One pass inside is still open. Drag the striker to shut the trap.',
          place: { who: 10, spots: [
            { at: [77, 42], r: 4.5, ok: 2, play: ['b>o8 4:56,61 | Down the line is all that is left.', 'b>4 o8:59,64 | And your full-back was waiting for it.'], why: 'You stand in the lane to their midfielder. The only pass left is the one you wanted.' },
            { at: [72.5, 35], r: 3.5, ok: 1, play: ['b>o5 o5:75.5,36.5 10:73.3,36.8 | They can receive, but not turn.'], why: 'Marking the player is better than leaving them. Blocking the pass is better still, because the ball never arrives.' },
            { at: [84, 55], r: 4.5, ok: 0, play: ['b>o5 7:72,42 | Two on the ball, and the door is open.', 'b>o7 6:63,26 | And they are away on the other side.'], why: 'Everyone wants to win the ball. Somebody has to close the way out.' }
          ], miss: { why: 'Draw a line from the full-back to their holding midfielder. Stand on it.', show: true } } }
      ]
    },
    {
      id: 'marking', name: 'Mark a player or a space', dek: 'Zonal, man to man, and what each one gives away.', label: 'Debated', src: ['uefaMan', 'uefaMan2', 'uefaPress'], read: 'man-oriented-pressing',
      idea: ['In a zone, you guard a place and take whoever enters it. Man to man, you take one opponent and go where they go.', 'Zones keep the shape but give players between them time. Man to man takes the time away, but the opponent decides where you end up. Most teams mix the two.'],
      cost: 'Man to man, one lost duel opens the pitch. In zones, everyone can be in the right place and nobody near the ball.',
      real: ['[[m:gasperini|Gian Piero Gasperini]]’s Atalanta marked Barcelona man to man all over the pitch in the Champions League. In the first half only 8% of Barcelona’s passes were in the attacking third.', 'Barcelona answered by swapping places, which pulled a centre-back away and opened the middle. After half-time that share rose to 20%.'],
      task: 'Switch the block between “Zonal” and “Man to man” in the builder, against a team with a striker who drops. See which one they enjoy.',
      scenes: [
        { T: 'block', tw: '2:27,30 3:27,41', O: 'o_mid', ow: '9:32,34 5:57,34 7:35,19 6:46,47 10:39,6', ball: 'o5', lead: ['o9:42,34 o7:34,20 | Their striker drops towards the ball. A midfielder is ready to run.'], q: 'Your centre-back could follow the striker. Should they?',
          opts: [
            { t: 'Follow, stay tight', ok: 0, play: ['2:39,33.5 b>o6 | The centre-back leaves the line.', 'b>24,28 o7:26,27 | And the runner goes into the hole.'], why: 'There was a second runner. When the first player moves you, the second one uses it.' },
            { t: 'Hold, and pass the striker on to midfield', ok: 2, play: ['b>o9 6:39,31 7:40,37.5 | A midfielder is there already.', 'b>o5 9:52,31 | Back it goes.'], why: 'The striker entered someone else’s zone. You talk, you hand them over, and the line stays whole.' },
            { t: 'Go halfway', ok: 0, play: ['2:33.5,32 b>o9 | Too far to challenge, too far to cover.', 'o9:38.5,37 o7:31,24 | Both of them are free.'], why: 'The worst answer is in between. You mark nobody and guard nothing.' }
          ] },
        { T: 'block', tw: '2:27,30 3:27,41 6:41,21 7:42,46', O: 'o_mid', ow: '9:32,34 5:57,34 7:46,20 6:47,47 10:37,7 8:36,60', ball: 'o5', lead: ['o9:41,34 | The striker drops again. This time nobody is running behind.'], q: 'Your midfielders are busy with their own players. Now what?',
          opts: [
            { t: 'Follow, stay tight', ok: 2, play: ['2:38.6,33.6 b>o9 3:27,37 | There as the ball arrives, with cover behind.', 'b>o5 2:38,33.6 | No turn, so it goes back.'], why: 'No runner, no hand-over available, and a team-mate covering. Going with them costs you nothing here.' },
            { t: 'Hold the line', ok: 1, play: ['b>o9 | They have it between your lines.', 'o9:36,35 2:29,32 | And they can turn and run at you.'], why: 'The line is safe, but you have given their striker the best place on the pitch and the time to use it.' },
            { t: 'Send a midfielder across', ok: 0, play: ['7:42,38 b>o6 | The midfielder leaves a player to do it.', 'o6:38,48 8:36,52 | And that one is free instead.'], why: 'You moved the problem to somewhere else. The centre-back was the one with nothing to do.' }
          ] }
      ]
    },
    {
      id: 'back-five', name: 'Back four or back five', dek: 'Cover in the box, or an extra player ahead of it.', label: 'Choice', src: ['fifaThree', 'fifaRest'], read: 'back-three',
      idea: ['A back four has to share the width of the pitch. When five attackers spread across it, someone is free. A back five gives each of them an opponent.', 'It also means one centre-back can step out to the ball with two others behind. That is the part people forget.'],
      cost: 'The fifth defender comes from somewhere. In midfield or up front you are now one short, and it is harder to get out.',
      real: ['[[m:conte|Antonio Conte]], [[m:inzaghi|Simone Inzaghi]] and [[m:glasner|Oliver Glasner]] are among the managers here who defend with five and attack with the wide two pushed on.', 'At the 2026 World Cup FIFA’s analysts linked the back three with both building up and guarding against counters.'],
      task: 'Play the same opponent in the builder with a 4-3-3 and then a 3-5-2. Say what the extra defender gave you and what it cost.',
      scenes: [
        { T: 'low', tw: '5:26,17', O: 'o_attack', ow: '10:17,5 7:19,22.5 9:16,34 6:20,45 8:17,63 5:45,34 4:42,14 1:42,55 2:54,42 3:54,26', ball: 'o5', q: 'Five attackers against your four defenders. Your winger on the left can help. Drag them.',
          place: { who: 5, spots: [
            { at: [16, 11], r: 5, ok: 2, play: ['B>o10 5:16,8 | You meet the winger as the ball arrives.', '1:15,20 b>o4 | And nobody else had to move.'], why: 'Now it is five against five. The full-back can stay inside with the player in the half-space.' },
            { at: [26, 17], r: 5, ok: 1, play: ['B>o10 1:15,9 | The full-back has to go out.', 'b>o7 o7:16,16.5 2:12.5,24 5:23,13 | Which opens the gap inside.'], why: 'In midfield you help against the pass inside. But the back four still has to choose which attacker to leave.' },
            { at: [36, 12], r: 6, ok: 0, play: ['B>o10 1:15,9 | You are close to their full-back, who is not the danger.'], why: 'Ready to counter, but the ball is not yours yet. Your full-back is left with two.' }
          ], miss: { why: 'One attacker is free, out by the touchline on your left. Someone has to be able to reach them.', show: true } } },
        { T: 'five', tw: '1:20,12 2:18,23 3:17,34 4:18,45 5:20,56 6:30,18 7:32,24 8:32,46', O: 'o_mid', ow: '9:24,37 6:34,34 5:52,34 7:38,16 8:34,58 10:36,8 2:62,42 3:62,26 4:52,12 1:52,57', ball: 'o5', q: 'You have five at the back and they have only one striker. A midfielder is free in front of you. Who takes them?',
          opts: [
            { t: 'Nobody, keep the five', ok: 0, play: ['b>o6 | All the time they need.', 'o6:30,32 | They walk at you.', 's>1,31 | And a clear shot.'], why: 'Three centre-backs are guarding one striker. That is two spare players in the wrong place.' },
            { t: 'The middle centre-back steps out', ok: 1, play: ['3:30,34.5 b>o6 | The player is met.', 'b>o9 o9:21,30 2:18,26 4:18,41 | But the striker was that centre-back’s job.'], why: 'The idea is right. It is safer if the one who goes is not the one marking the striker.' },
            { t: 'An outside centre-back steps out, the others close in', ok: 2, play: ['4:31,37 3:17,35 5:19,50 b>o6 | You get there as the ball does.', 'b>o5 | And two are still with the striker.'], why: 'That is what the extra defender is for. One can leave and there is still cover.' }
          ] }
      ]
    }
  ],
  test: [
    { T: 'block', tw: '6:50,24 9:55,39 10:62,45', O: 'o_mid', ow: '9:32,34 7:43,22 6:46,47', ball: 'o5', q: 'There is a gap in your midfield line. Drag the midfielder to where they should be.',
      place: { who: 6, spots: [
        { at: [39, 28], r: 4.5, ok: 2, play: ['b>o2'], why: 'The line is whole again and the pass inside has gone.' },
        { at: [30, 24], r: 5, ok: 1, play: ['b>o6'], why: 'You protect the back line, but leave space in front of it and a gap beside you.' },
        { at: [51, 34], r: 5, ok: 0, play: ['b>o7'], why: 'Going to the ball alone leaves the same hole, only bigger.' }
      ], miss: { why: 'Their place is in line with the other three midfielders.', show: true } } },
    { T: 'block', tw: '1:37,15 2:36,28 3:36,40 4:37,52 5:47,14 6:47,27 7:47,41 8:47,54 9:60,28 10:62,41', O: 'o_mid', ow: '5:56,33 9:38,35 6:43,47 7:43,20 8:41,60 10:41,9', ball: 'o5', q: 'Time on the ball for them, and a striker about to run. What is the call?',
      opts: [
        { t: 'Step', ok: 0, why: 'With time to look, they will pass over or through a line that steps.' },
        { t: 'Drop together', ok: 2, play: ['1:27,17 2:25,29 3:25,40 4:27,51 o9:29,36'], why: 'No pressure on the ball and a run behind. Protect the space first.' },
        { t: 'Hold and hope', ok: 1, why: 'Holding is sometimes fine, if the line is quick and the goalkeeper sweeps. Here every sign says the pass is coming.' }
      ] },
    { T: 'press', O: 'o_build', ow: '3:86,25', ball: 'o0', lead: ['b>o3 9:80,28 | A loose pass, and the centre-back has to turn towards their own goal.'], q: 'What does your team do?',
      opts: [
        { t: 'Go, all together', ok: 2, play: ['9:84.3,26 5:72,12 6:69,24 10:82,36'], why: 'Facing their own goal with a poor touch: two signals at once. It has to be everybody.' },
        { t: 'The nearest striker goes, the rest wait', ok: 0, why: 'One player pressing alone is easy to pass round. The others have to close the ways out.' },
        { t: 'Drop off', ok: 1, why: 'Nothing bad happens. You will not get a better moment, though.' }
      ] },
    { T: 'block', tw: '2:27,30 3:27,41', O: 'o_mid', ow: '9:32,34 7:35,20 6:46,47 10:39,6', ball: 'o5', lead: ['o9:42,35 o7:33,21'], q: 'The striker drops and a midfielder is about to run past. What should the centre-back do?',
      opts: [
        { t: 'Hand the striker over to midfield', ok: 2, play: ['b>o9 6:39,32 7:39.5,37.5'], why: 'The run is the danger. Stay, and let the midfielders take the player who came to them.' },
        { t: 'Follow the striker', ok: 0, why: 'That is what the runner is waiting for.' },
        { t: 'Step up for offside', ok: 0, why: 'There is no pressure on the ball. The runner can time it.' }
      ] },
    { T: 'low', O: 'o_attack', ow: '10:17,5 7:19,22 9:16,34 6:20,45 8:17,63 5:36,34 4:42,14 1:42,55 2:52,42 3:52,26', ball: 'o5', q: 'They attack with five across. What does changing to a back five cost you?',
      opts: [
        { t: 'A player further up the pitch', ok: 2, why: 'The extra defender came from somewhere. You are safer in the box and it is harder to get out.' },
        { t: 'Nothing, more defenders is always safer', ok: 0, why: 'If you cannot get out, the ball keeps coming back. More attacks against you is not safer.' },
        { t: 'You can no longer press', ok: 1, why: 'It makes some presses harder, but teams with five at the back do press high, by pushing the wide players on.' }
      ] }
  ]
};
