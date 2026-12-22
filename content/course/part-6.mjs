export default {
  n: 6, name: 'Plan a match', dek: 'Read an opponent, choose a plan, and change it when it fails.',
  testDek: 'Five decisions from one match, from the first report to the review.',
  lessons: [
    {
      id: 'read-opponent', name: 'Read the opponent', dek: 'What they do, how often, and how you know.', label: 'Principle', src: ['uefaA', 'uefaPro', 'fifaEfi'],
      idea: ['Go through the moments one by one: how they build, how they create, how they defend, what they do when the ball changes hands, and their set plays. For each, write what you saw and how often.', 'Then cut it down. Players cannot use twenty points. Three strengths to stop and three weaknesses to use is plenty.'],
      cost: 'Too much about them and you forget about yourselves. One match is also thin evidence: they may have done it only because of who they played.',
      real: ['Analysing opponents and matches is part of the real UEFA courses. Candidates have to build match plans around their own way of playing and the opponent.', 'Every manager page here is laid out phase by phase, so you can practise on them. Try [[m:emery|Unai Emery]] or [[m:tuchel|Thomas Tuchel]].'],
      task: 'Pick a manager here. Write three strengths and three weaknesses, with the phase where you saw each one.',
      scenes: [
        { T: 'block', O: 'o_attack', ow: '9:30,35 4:36,8 10:29,14', ball: 'o7', lead: ['b>o4 | This is the fourth time in ten minutes.', 'b>o10 o10:24,8 | Same pass, same run.'], q: 'You are watching their last match. Which note is worth taking to your players?', text: 1,
          opts: [
            { t: '“They are dangerous on the right.”', ok: 1, why: 'True, but nobody can act on it. Dangerous how, and what starts it?' },
            { t: '“Their right-back overlaps when the 10 has it. Four times in ten minutes.”', ok: 2, why: 'It says who, when and how often. Your left side now knows what to look for.' },
            { t: '“They want it more than us.”', ok: 0, why: 'You cannot see that, measure it or defend against it. Write down what the players do.' }
          ] },
        { T: 'press', O: 'o_build', ow: '1:72,60 4:72,8', ball: 'o2', lead: ['b>o1 | Their full-backs push high in every build-up.', 'b>o2'], q: 'Their full-backs are high whenever they build. It has been true in all three matches you watched. What is the weakness?', text: 1,
          opts: [
            { t: 'The space behind the full-backs when they lose it', ok: 2, why: 'A habit plus its cost: that is a real weakness. And you have three matches as evidence.' },
            { t: 'Their full-backs are bad at defending', ok: 0, why: 'You have not seen that. You saw where they stand, which is a different thing.' },
            { t: 'They have only two at the back in build-up', ok: 1, why: 'That is right, and it is part of the same picture. Say where the space is and your attackers can use it.' }
          ] }
      ]
    },
    {
      id: 'game-model', name: 'Your game model', dek: 'Turn what you believe into rules for every moment.', label: 'Principle', src: ['analysts', 'faPlan', 'uefaA'],
      idea: ['A game model is how your team wants to play in each moment, written so that a player can use it. “We press” is a wish. “When the ball goes to their full-back, the winger goes and the striker blocks the pass inside” is a rule.', 'The rules have to fit each other. How you attack decides where you are when you lose the ball, so it decides how you can defend.'],
      cost: 'A model that is too strict breaks when a match does something new. One that is too loose is not a model.',
      real: ['Analysts working in Spanish professional football separate the two words: style is what people see from outside, and the game model is the coach’s own set of ideas behind it.', 'Compare [[m:guardiola|Pep Guardiola]] with [[m:simeone|Diego Simeone]] on the Head to head page. Both are clear about every moment, and they agree on very little.'],
      task: 'Set every instruction in the builder and write one line for each phase: “When…, we…”. If you cannot finish the line, the choice is not clear yet.',
      scenes: [
        { T: 'attack', tw: '1:78,10 4:78,58 8:84,20 10:84,48 9:88,34', O: 'oLow', ow: '9:54,24 10:54,44', ball: 5, q: 'Your model sends both full-backs up to attack. Which rule for losing the ball fits it best?',
          opts: [
            { t: '“We drop into our own half at once”', ok: 0, play: ['b>o7 o7:77,39', 'B>o10 1:64,13 4:64,54 | Your full-backs have forty metres to run.', 'o10:43,42 o9:43,27 | They will not make it.'], why: 'The two rules pull against each other. You cannot send players that far up and also be back in a moment.' },
            { t: '“We press at once, with two staying back”', ok: 2, play: ['b>o7 o7:77,39 | You are already around the ball.', '7:75.5,41 5:72,35 10:81,43 6:77,30 | So use it.'], why: 'Attacking with many players near the ball is what makes pressing possible. One rule feeds the other.' },
            { t: '“The full-backs decide for themselves”', ok: 1, play: ['b>o7 o7:77,39 1:66,14 4:77,54 | One goes, one stays.'], why: 'Players do have to judge. But if each reads it alone, the gaps are different every time.' }
          ] },
        { T: 'press', O: 'o_build', ow: '1:81,60', ball: 'o2', lead: ['b>o1'], q: 'Which of these is a rule your players could follow right now?', text: 1,
          opts: [
            { t: '“Be aggressive when they have it”', ok: 0, why: 'Everybody nods, and everybody does something different.' },
            { t: '“When their full-back gets it, the winger presses and the striker blocks the pass inside”', ok: 2, why: 'A signal, two players and two jobs. You can train it, and afterwards you can check whether it happened.' },
            { t: '“Press on the right side”', ok: 1, why: 'It has a place but no signal, and nobody knows whose job it is.' }
          ] }
      ]
    },
    {
      id: 'match-plan', name: 'The match plan', dek: 'Adapt to one opponent without becoming someone else.', label: 'Principle', src: ['uefaA', 'faPlan', 'uefaPro'],
      idea: ['Start with your game model. Then change as little as you can to fit this opponent. Two or three changes can be learned in a week. Ten cannot.', 'Each change should answer something you saw: they do this, so we do that. And decide now what you will do if you are behind, and if you are ahead.'],
      cost: 'Every change takes something from what your team does best. If the plan needs a different team, it is the wrong plan.',
      real: ['The FA describes the work as a cycle: plan, do, review. The plan comes from the last review.', '[[m:mourinho|José Mourinho]] and [[m:emery|Unai Emery]] change a lot between opponents. [[m:postecoglou|Ange Postecoglou]] changes very little. Both ways have won trophies.'],
      task: 'Take the opponent you studied in 6.1. Change no more than three instructions in the builder, and write the reason beside each one.',
      scenes: [
        { T: 'build', O: 'oPress3', ow: '8:22,24 9:20,34 10:22,45 5:29,10 7:29,58 6:34,33 1:57,8 2:66,33 3:59,45 4:57,60', ball: 0, q: 'You like to build short. This opponent presses man for man in every match. What is the plan?',
          opts: [
            { t: 'Play short, as always', ok: 0, play: ['b>3 o10:18.8,44.7 | They have practised for exactly this.', 'b>o10 3:16,42'], why: 'Believing in your way of playing does not mean ignoring what is in front of you.' },
            { t: 'Give it up and play long every time', ok: 1, play: ['B>9 9:56,34 o2:59,33.5 | It works at first, then they drop off.'], why: 'It answers the press. But it throws away what your team does best, and it is easy to read.' },
            { t: 'Start short to bring them on, then go over them', ok: 2, play: ['b>2 2:15,25 o8:19,26 | They come.', 'b>0 o9:12,32 | And they keep coming.', 'B>9 9:57,35 6:47,26 7:47,42 o2:59.5,34 | So the space is behind them.'], why: 'It is still your build-up, with one change. Their press is now the thing that opens the pitch.' }
          ] },
        { T: 'block', O: 'o_attack', ow: '9:30,35 4:36,8 10:29,14 7:33,24', ball: 'o7', q: 'Their right-back overlaps all the time and it is their main threat. Which change is the best use of your week?', text: 1,
          opts: [
            { t: 'Your left winger tracks the overlap, and attacks the space behind it when you win the ball', ok: 2, why: 'One change with two uses. It stops what they do best and hurts them for doing it.' },
            { t: 'Switch to a back five for this match', ok: 1, why: 'It would help, and teams do it. But it changes everybody’s job to solve a problem on one side.' },
            { t: 'Tell everyone to watch that side', ok: 0, why: 'If it is everyone’s job it is nobody’s. Name the player and the moment.' }
          ] }
      ]
    },
    {
      id: 'change-review', name: 'Change it and review it', dek: 'Fix the cause at half-time, and judge the plan honestly.', label: 'Principle', src: ['faPlan', 'uefaPro', 'uefaMan'],
      idea: ['When something goes wrong, look for the cause before you change anything. Is it the plan, or are you not doing the plan? The first needs a new idea, the second a reminder.', 'Afterwards, judge the decisions and not only the score. A good plan can lose and a bad one can win. Ask what you expected, what happened, and what you would keep.'],
      cost: 'Changing too early means never finding out if the plan worked. Too late, and the match has gone.',
      real: ['Atalanta’s man-marking held Barcelona to 8% of their passes in the attacking third before half-time. Barcelona changed their movements and it was 20% after it.', 'The change was small and aimed at the cause: they swapped places, so the markers had to follow.'],
      task: 'Play your plan from 6.3. At the end, write one thing to keep, one to change and one you still do not know.',
      scenes: [
        { T: 'build', O: 'oPress2', ow: '9:21.5,22 10:24,38 5:38,11 8:38,57', ball: 2, lead: ['b>5 o10:28.2,34.8 | Every pass into midfield is met.', 'b>2 o10:24,38'], q: 'Half-time. Your two centre-backs keep getting stuck against their two strikers. What do you change?',
          opts: [
            { t: 'Tell them to pass better', ok: 0, play: ['b>o10 o10:24,29.5 | The same pass, the same result.'], why: 'The passing is not the cause. It is two against two with the way out closed, and better passes do not change the numbers.' },
            { t: 'Drop a midfielder in to make it three', ok: 2, play: ['5:15,35 | Three against two.', 'b>5', 'b>3 3:24,47 | And you are through the first line.'], why: 'You found the cause, and one player fixes it. Everyone else’s job stays the same.' },
            { t: 'Bring on another striker', ok: 1, play: ['B>9 o2:64,33 | It gives you someone to aim at.'], why: 'If you now go long it might help. The ball is still getting stuck in the same place, though.' }
          ] },
        { T: 'attack', O: 'oLow', ball: 5, lead: ['b>4', 'b>10 o4:89,55'], q: 'You lost 1–0. You made the better chances, and they scored from a deflected shot. What goes in the review?', text: 1,
          opts: [
            { t: '“The plan failed. Change it.”', ok: 0, why: 'That judges the score. The plan made good chances and gave up few.' },
            { t: '“The plan made the chances we wanted. Keep it, and work on the finishing.”', ok: 2, why: 'It compares what you expected with what happened. One match is still thin evidence, so check again next week.' },
            { t: '“Unlucky. Nothing to learn.”', ok: 1, why: 'There was some luck in it. But every match shows you something, even when the result is unfair.' }
          ] }
      ]
    }
  ],
  test: [
    { T: 'block', O: 'o_attack', ow: '9:30,35 10:29,14', ball: 'o7', lead: ['b>o3', 'b>o7'], q: 'The report. You have watched one match and they scored twice from crosses. What do you write?', text: 1,
      opts: [
        { t: '“Two goals from crosses in one match. Check two more matches.”', ok: 2, why: 'It says what you saw and how sure you are. One match is a clue.' },
        { t: '“They always score from crosses.”', ok: 0, why: 'You have seen it twice in one match. That is not “always”.' },
        { t: '“Good at crosses.”', ok: 1, why: 'Probably true. But who crosses, from where, and how often?' }
      ] },
    { T: 'press', O: 'o_mid', ow: '9:44,34 8:48,60 10:48,8 5:66,34 6:55,46 7:55,24 2:76,45 3:81,22', ball: 'o5', q: 'The plan. Your team defends high. Their striker is the quickest player in the league. What is the smallest useful change?', text: 1,
      opts: [
        { t: 'Hold a high line only when there is pressure on the ball, and drop when there is not', ok: 2, why: 'You stay yourselves, with one clear rule about when. It answers exactly the thing that could hurt you.' },
        { t: 'Defend deep for the whole match', ok: 1, why: 'It takes away the space. It also takes away the way your team plays, so be sure it is worth it.' },
        { t: 'Change nothing, they should worry about us', ok: 0, why: 'You found their biggest strength and then did not use the information.' }
      ] },
    { T: 'build', tw: '5:15,34', O: 'oPress3', ow: '8:19.5,22 9:18.5,33.5 10:20,46', ball: 0, q: 'Twenty minutes in. You planned to build with three against two, but they are pressing with three. What now?',
      opts: [
        { t: 'Stay with the plan, it was good', ok: 0, why: 'It was good against two. The reason for it has gone.' },
        { t: 'Use what they left: more passes over the first line to the full-backs', ok: 2, play: ['B>4', '4:36,58'], why: 'They brought one more, so there is one fewer behind. The plan changes because the picture did.' },
        { t: 'Wait for half-time to fix it', ok: 1, why: 'Some things can wait. This one is in front of your own goal, so a word from the touchline now is better.' }
      ] },
    { T: 'attack', O: 'oLow', ball: 5, lead: ['b>4', 'b>5'], q: 'Half-time, 0–0. You have had the ball in front of their block for 45 minutes and made one chance. What do you say?', text: 1,
      opts: [
        { t: '“Move it from side to side faster, and hold the width. The gaps come when they run.”', ok: 2, why: 'It names the cause and gives two things to do. Everyone can picture it.' },
        { t: '“More effort.”', ok: 0, why: 'Effort is not what is missing. They leave the dressing room with nothing new to do.' },
        { t: '“Shoot more from distance.”', ok: 1, why: 'Against a packed box it can help, and it may draw someone out. It does not fix the slow passing that caused the problem.' }
      ] },
    { T: 'attack', O: 'oLow', ball: 5, lead: ['b>1', 'b>5'], q: 'You won 1–0 with a lucky goal, after giving away four clear chances. What is the honest review?', text: 1,
      opts: [
        { t: '“We won, so the plan works.”', ok: 0, why: 'The score says so and the chances do not. Play that match ten times and you lose most of them.' },
        { t: '“Good result, but look at how the four chances came about before the next one.”', ok: 2, why: 'You can enjoy a win and still learn from it. The four chances tell you more than the one goal.' },
        { t: '“Bad performance, start again.”', ok: 1, why: 'You are right to be worried. But find the cause first, because parts of it may have worked well.' }
      ] }
  ]
};
